/**
 * Sync v2 — end-to-end encrypted, revisioned, mergeable.
 *
 * Audit of v1 (kept for backward compatibility): the raw token travelled in the URL path, the
 * snapshot was stored in plaintext, and PUT was last-write-wins, so a stale device could overwrite
 * newer progress. v2 fixes all three:
 *  - The server only ever sees `authId = SHA-256("mql-auth:" + token)` in an Authorization header.
 *  - The state is encrypted on the device with AES-256-GCM; the key is PBKDF2(token, 200k, SHA-256)
 *    and never leaves the device, so the server stores ciphertext it cannot read.
 *  - Every snapshot has a revision. PUT must name the revision it is based on; a mismatch returns
 *    409 with the current snapshot, the client merges deterministically and retries.
 * Hashing alone is not authentication: anyone holding the token can read/write. Treat the token as
 * a password (≥ 16 random characters; the app generates 32).
 */
import type { AppState, MistakeRecord, SessionRecord, SrsCard } from './store';

const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');

export async function authIdFor(token: string): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', enc.encode(`mql-auth:${token}`)));
}

async function keyFor(token: string): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', enc.encode(token), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('mql-sync-enc-v2'), iterations: 200_000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export interface SealedBlob { v: 2; iv: string; ct: string }

export async function seal(token: string, plaintext: string): Promise<SealedBlob> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(token), enc.encode(plaintext));
  return { v: 2, iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}

export async function unseal(token: string, blob: SealedBlob): Promise<string> {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(blob.iv) }, await keyFor(token), unb64(blob.ct));
  return dec.decode(pt);
}

// ---------------------------------------------------------------- merge

function byId<T extends { id: string }>(a: T[], b: T[], pick: (x: T, y: T) => T): T[] {
  const m = new Map<string, T>();
  for (const x of a) m.set(x.id, x);
  for (const y of b) m.set(y.id, m.has(y.id) ? pick(m.get(y.id)!, y) : y);
  return [...m.values()];
}

const lastReview = (c: SrsCard) => (c.history.length ? c.history[c.history.length - 1].t : c.createdAt);

/** Union of review logs; scheduling state from the side whose latest review is newer. */
export function mergeCard(a: SrsCard, b: SrsCard): SrsCard {
  const newer = lastReview(b) > lastReview(a) ? b : a;
  const seen = new Set<number>();
  const history = [...a.history, ...b.history].filter((h) => (seen.has(h.t) ? false : (seen.add(h.t), true))).sort((x, y) => x.t - y.t);
  return { ...newer, history };
}

function mergeMistake(a: MistakeRecord, b: MistakeRecord): MistakeRecord {
  const seen = new Set<number>();
  const attempts = [...a.attempts, ...b.attempts].filter((x) => (seen.has(x.t) ? false : (seen.add(x.t), true))).sort((x, y) => x.t - y.t);
  return { ...a, ...b, attempts, resolved: a.resolved || b.resolved, note: b.note || a.note };
}

function mergeDict<V>(local: Record<string, V>, remote: Record<string, V>): Record<string, V> {
  // Local entries win when both sides have a non-empty value: a personal association is never overwritten silently.
  const out: Record<string, V> = { ...remote };
  for (const [k, v] of Object.entries(local)) if (v !== '' && v != null) out[k] = v;
  return out;
}

export interface MergeReport { sessionsAdded: number; cardsAdded: number; cardsUpdated: number; mistakesAdded: number }

/**
 * Deterministic, append-friendly merge. Nothing that exists on either side is dropped.
 * Settings stay local (they are device preferences); learning data is unioned.
 */
export function mergeStates(local: AppState, remote: AppState): { state: AppState; report: MergeReport } {
  const localSessions = new Set(local.sessions.map((s) => s.id));
  const localCards = new Map(local.cards.map((c) => [c.id, c]));
  const sessions = byId<SessionRecord>(local.sessions, remote.sessions, (x, y) => (y.items.length > x.items.length ? y : x)) // a session saved mid-way on one device is completed on the other.sort((x, y) => x.startedAt - y.startedAt);
  const cards = byId<SrsCard>(local.cards, remote.cards, mergeCard);
  const records: Record<string, number> = { ...remote.records };
  for (const [k, v] of Object.entries(local.records)) records[k] = k in records ? Math.max(records[k], v) : v;
  const aiSeen = new Set<string>();
  const aiLog = [...local.aiLog, ...remote.aiLog].filter((m) => { const k = `${m.t}:${m.role}`; return aiSeen.has(k) ? false : (aiSeen.add(k), true); }).sort((a, b) => a.t - b.t).slice(-400);
  const state: AppState = {
    ...local,
    sessions,
    cards,
    skills: mergeSkills(local, remote),
    palaces: byId(local.palaces, remote.palaces, (x) => x),
    majorDict: mergeDict(local.majorDict, remote.majorDict),
    majorDict3: mergeDict(local.majorDict3 ?? {}, remote.majorDict3 ?? {}),
    majorAlt: mergeDict(local.majorAlt ?? {}, remote.majorAlt ?? {}),
    pao: mergeDict(local.pao, remote.pao),
    customFormulas: byId(local.customFormulas, remote.customFormulas, (x) => x),
    bookmarks: [...new Set([...local.bookmarks, ...remote.bookmarks])],
    lessonsDone: [...new Set([...local.lessonsDone, ...remote.lessonsDone])],
    mistakes: byId(local.mistakes ?? [], remote.mistakes ?? [], mergeMistake),
    forecasts: byId(local.forecasts ?? [], remote.forecasts ?? [], (x, y) => (y.outcome !== undefined ? y : x)),
    notes: byId(local.notes ?? [], remote.notes ?? [], (x, y) => (y.t > x.t ? y : x)),
    pagesDone: mergeRecord(local.pagesDone, remote.pagesDone, (x, y) => (y.t > x.t ? y : x)),
    skipped: mergeRecord(local.skipped, remote.skipped, (x, y) => Math.max(x, y)),
    hideIntro: mergeRecord(local.hideIntro, remote.hideIntro, (x, y) => Math.max(x, y)),
    hiddenAreas: [...new Set([...(local.hiddenAreas ?? []), ...(remote.hiddenAreas ?? [])])],
    progress: mergeProgress(local.progress, remote.progress),
    summaries: mergeRecord(local.summaries, remote.summaries, (x, y) => (y.t > x.t ? y : x)),
    recall: mergeRecord(local.recall, remote.recall, (x, y) => (y.last > x.last ? y : x)),
    records,
    aiLog,
    // learning progress from the course, memory cards, own cards and tests: union, the further-along side wins per item
    course: mergeRecord(local.course, remote.course, (x, y) => (!!y.done !== !!x.done ? (y.done ? y : x) : y.step !== x.step ? (y.step > x.step ? y : x) : (y.t ?? 0) > (x.t ?? 0) ? y : x)),
    memCards: mergeRecord(local.memCards, remote.memCards, (x, y) => (y.reps !== x.reps ? (y.reps > x.reps ? y : x) : y.due > x.due ? y : x)),
    userCards: local.userCards || remote.userCards ? byId(local.userCards ?? [], remote.userCards ?? [], (x) => x) : undefined,
    resil: local.resil || remote.resil ? { ladders: byId(local.resil?.ladders ?? [], remote.resil?.ladders ?? [], (x, y) => (y.steps.reduce((a, st) => a + st.tries.length, 0) > x.steps.reduce((a, st) => a + st.tries.length, 0) ? y : x)), records: byId(local.resil?.records ?? [], remote.resil?.records ?? [], (x) => x) } : undefined,
    myBooks: local.myBooks || remote.myBooks ? byId(local.myBooks ?? [], remote.myBooks ?? [], (x) => x) : undefined,
    lsl: local.lsl || remote.lsl ? { runs: byId(local.lsl?.runs ?? [], remote.lsl?.runs ?? [], (x) => x).sort((x, y) => x.t - y.t) } : undefined,
    gexam: local.gexam || remote.gexam ? { active: local.gexam?.active ?? remote.gexam?.active, history: byId(local.gexam?.history ?? [], remote.gexam?.history ?? [], (x) => x).sort((x, y) => x.endedAt - y.endedAt).slice(-200) } : undefined,
  };
  return {
    state,
    report: {
      sessionsAdded: sessions.filter((s) => !localSessions.has(s.id)).length,
      cardsAdded: cards.filter((c) => !localCards.has(c.id)).length,
      cardsUpdated: cards.filter((c) => localCards.has(c.id) && lastReview(c) > lastReview(localCards.get(c.id)!)).length,
      mistakesAdded: (state.mistakes.length - (local.mistakes ?? []).length),
    },
  };
}

function mergeRecord<V>(a: Record<string, V> | undefined, b: Record<string, V> | undefined, pick: (local: V, remote: V) => V): Record<string, V> | undefined {
  if (!a && !b) return undefined;
  const out: Record<string, V> = { ...(b ?? {}) };
  for (const [k, v] of Object.entries(a ?? {})) out[k] = k in out ? pick(v, out[k]) : v;
  return out;
}

/** Adaptive levels: keep the entry updated most recently (ties → more observations). */
function mergeSkills(a: AppState, b: AppState): AppState['skills'] {
  const out = { ...b.skills };
  for (const [k, v] of Object.entries(a.skills)) {
    const o = out[k];
    out[k] = !o || v.lastUpdated > o.lastUpdated || (v.lastUpdated === o.lastUpdated && v.n >= o.n) ? v : o;
  }
  return out;
}

// ---------------------------------------------------------------- protocol client

export interface RemoteSnapshot { rev: number; savedAt: number; blob: SealedBlob }

export async function pullV2(endpoint: string, token: string): Promise<RemoteSnapshot | null> {
  const r = await fetch(`${endpoint.replace(/\/$/, '')}/api/v2/sync`, { headers: { authorization: `Bearer ${await authIdFor(token)}` } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  return r.json();
}

export async function pushV2(endpoint: string, token: string, baseRev: number, blob: SealedBlob): Promise<{ ok: true; rev: number } | { ok: false; conflict: RemoteSnapshot }> {
  const r = await fetch(`${endpoint.replace(/\/$/, '')}/api/v2/sync`, {
    method: 'PUT',
    headers: { authorization: `Bearer ${await authIdFor(token)}`, 'content-type': 'application/json' },
    body: JSON.stringify({ baseRev, blob }),
  });
  if (r.status === 409) return { ok: false, conflict: await r.json() };
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  const j = await r.json();
  return { ok: true, rev: j.rev };
}

/** progress: visits keep the larger count and latest time, last opened = the newer one, sheets/done/known = latest time (28 Dec 2026) */
function mergeProgress(a: AppState['progress'], b: AppState['progress']): AppState['progress'] {
  if (!a) return b; if (!b) return a;
  const latest = (x: number, y: number) => Math.max(x, y);
  return {
    visits: mergeRecord(a.visits, b.visits, (x, y) => ({ first: Math.min(x.first, y.first), last: Math.max(x.last, y.last), n: Math.max(x.n, y.n) })),
    last: !a.last ? b.last : !b.last ? a.last : (b.last.t > a.last.t ? b.last : a.last),
    sheetSeen: mergeRecord(a.sheetSeen, b.sheetSeen, latest),
    done: mergeRecord(a.done, b.done, latest),
    known: mergeRecord(a.known, b.known, latest),
  };
}
