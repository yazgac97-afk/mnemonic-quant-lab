/**
 * AI client. One way to reach Claude (Dec 2026): the user's own Anthropic API key, typed into this device
 * only — no server, no localhost, so it works the same in the APK, the Windows app and the browser.
 * The key lives in a separate localStorage entry: it is never part of the app state, so it is never
 * exported, backed up or synced, and it is sent only to https://api.anthropic.com. "Test key" makes one
 * tiny request; a key that answered is marked as verified (trusted) for this device until it is changed.
 *
 * Numerical safety: the model is instructed to express every computed number as a
 * [[calc: <expression>]] tag. The client evaluates each tag with the deterministic
 * expression engine and renders the engine's value — the LLM's arithmetic is never
 * trusted. Generated exercises must include an evaluable expression; the stored answer
 * is the engine's result.
 */
import { readKey, writeKey } from './secureKey';
import { evaluate, ExprError } from '../core/expr';
import { isNativeApp } from '../platform';
import { systemPrompt } from './prompts';
import { getState } from '../core/store';
import { median } from '../core/stats';
import { tier } from '../core/adaptive';

export type AiMode = 'tutor' | 'socratic' | 'examiner' | 'memory' | 'mentalmath' | 'interviewer' | 'formula' | 'planner' | 'exercise' | 'extract' | 'copilot';
export interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

// ---- the user's own API key, on this device only --------------------------------------------
const KEY_ITEM = 'mql.ai.deviceKey';
const MODEL_ITEM = 'mql.ai.model';
export const DEFAULT_MODEL = 'claude-sonnet-5-5';
// kept in the platform's secure store (Android Keystore / Windows safeStorage); see ./secureKey
void KEY_ITEM;
export function deviceKey(): string { return readKey(); }
export function setDeviceKey(k: string): void { writeKey(k); try { localStorage.removeItem(VERIFIED_ITEM); } catch { /* storage unavailable */ } notifyAi(); }
// ---- verification: a key that answered a test request is trusted on this device ----------------
const VERIFIED_ITEM = 'mql.ai.verified';
/** The key fingerprint (last 6 chars) and time of the last successful test, if it matches the current key. */
export function keyVerified(): { at: number; model: string } | null {
  try { const v = JSON.parse(localStorage.getItem(VERIFIED_ITEM) ?? 'null') as { tail: string; at: number; model: string } | null; return v && v.tail === deviceKey().slice(-6) ? { at: v.at, model: v.model } : null; } catch { return null; }
}
/** One minimal request with the stored key; on success the key is marked as verified. */
export async function testDeviceKey(): Promise<{ ok: true; model: string } | { ok: false; error: string }> {
  if (!deviceKey()) return { ok: false, error: 'no key' };
  try {
    const { status, data } = await postMessages({ model: deviceModel(), max_tokens: 5, messages: [{ role: 'user', content: 'ping' }] });
    if (status >= 200 && status < 300) {
      try { localStorage.setItem(VERIFIED_ITEM, JSON.stringify({ tail: deviceKey().slice(-6), at: Date.now(), model: deviceModel() })); } catch { /* */ }
      notifyAi();
      return { ok: true, model: deviceModel() };
    }
    try { localStorage.removeItem(VERIFIED_ITEM); } catch { /* */ }
    notifyAi();
    return { ok: false, error: apiError(status, data) };
  } catch (e) { return { ok: false, error: networkError(e) }; }
}
export function deviceModel(): string { try { return localStorage.getItem(MODEL_ITEM) || DEFAULT_MODEL; } catch { return DEFAULT_MODEL; } }
export function setDeviceModel(m: string): void { try { if (m.trim() && m.trim() !== DEFAULT_MODEL) localStorage.setItem(MODEL_ITEM, m.trim()); else localStorage.removeItem(MODEL_ITEM); } catch { /* */ } notifyAi(); }
/** Masked for display: sk-ant-…abcd */
export const maskKey = (k: string) => (k.length > 12 ? `${k.slice(0, 7)}…${k.slice(-4)}` : '••••');
const aiListeners = new Set<() => void>();
export function onAiConfigChange(f: () => void): () => void { aiListeners.add(f); return () => aiListeners.delete(f); }
function notifyAi() { aiListeners.forEach((f) => f()); }
// the secure store finished loading the key at start
if (typeof window !== 'undefined') window.addEventListener('mql-ai-key', () => notifyAi());

export function aiConfigured(): boolean {
  return deviceKey() !== '';
}

export interface AiImage { mediaType: string; base64: string }

/** Compact, non-sensitive performance summary sent as context (no secrets, no raw logs). */
export function performanceContext(): string {
  const s = getState();
  const recent = s.sessions.slice(-40);
  const byGame = new Map<string, { n: number; ok: number; ms: number[] }>();
  for (const sess of recent)
    for (const it of sess.items) {
      const k = `${sess.module}:${it.gen ?? sess.game}`;
      const g = byGame.get(k) ?? { n: 0, ok: 0, ms: [] };
      g.n++;
      if (it.correct) g.ok++;
      if (it.ms) g.ms.push(it.ms);
      byGame.set(k, g);
    }
  const lines = [...byGame.entries()]
    .sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n)
    .slice(0, 15)
    .map(([k, g]) => `${k}: ${g.ok}/${g.n} correct, median ${g.ms.length ? (median(g.ms) / 1000).toFixed(1) + 's' : 'n/a'}`);
  const levels = Object.entries(s.skills)
    .slice(0, 30)
    .map(([k, v]) => `${k}=L${tier(v.level)}`)
    .join(', ');
  const due = s.cards.filter((c) => c.mem.due <= Date.now()).length;
  const errors = recent.flatMap((x) => x.items).filter((i) => !i.correct && i.errorTag).map((i) => i.errorTag);
  const errCount = errors.reduce<Record<string, number>>((m, e) => ((m[e!] = (m[e!] ?? 0) + 1), m), {});
  return [
    `Sessions recorded: ${s.sessions.length}. SRS cards: ${s.cards.length} (${due} due).`,
    `Weakest recent areas (accuracy ascending):\n${lines.join('\n') || 'none yet'}`,
    `Adaptive levels: ${levels || 'none yet'}`,
    `Error pattern counts: ${JSON.stringify(errCount)}`,
    `Daily plan (minutes): ${s.settings.dailyPlan.map((b) => `${b.key}=${b.minutes}`).join(', ')}`,
  ].join('\n');
}

export interface AskOpts { includeRecentSessions?: boolean; attachment?: { name: string; mediaType: string; base64: string }; images?: AiImage[]; page?: string; app?: string; knowledge?: string;
  /** stream the answer: called with the whole text so far (an unfinished formula is held back until complete) */
  onDelta?: (textSoFar: string) => void;
  /** Stop button */
  signal?: AbortSignal;
  maxTokens?: number }
export async function askAI(mode: AiMode, messages: ChatMsg[], opts: AskOpts = {}): Promise<string> {
  if (!aiConfigured()) throw new Error(getState().settings.lang === 'tr' ? 'YZ kurulmadı: Ayarlar → YZ bölümüne Anthropic API anahtarını gir.' : 'AI not set up: add your Anthropic API key in Settings → AI.');
  const lang = getState().settings.lang;
  const context = opts.includeRecentSessions !== false ? performanceContext() : '';
  return askDirect(mode, lang, messages, context, opts);
}

/** Build Anthropic message content: images (and a PDF/text attachment) go into the last user turn. */
export function buildMessages(messages: ChatMsg[], opts: { attachment?: { mediaType: string; base64: string }; images?: AiImage[] }): unknown[] {
  const msgs: { role: string; content: unknown }[] = messages.slice(-30).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 20000) }));
  const last = msgs[msgs.length - 1];
  const blocks: unknown[] = [];
  for (const im of opts.images ?? []) blocks.push({ type: 'image', source: { type: 'base64', media_type: im.mediaType, data: im.base64 } });
  const a = opts.attachment;
  if (a?.base64) blocks.push(a.mediaType === 'application/pdf' ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: a.base64 } } : { type: 'text', text: decodeB64(a.base64).slice(0, 200000) });
  if (last && blocks.length) last.content = [...blocks, { type: 'text', text: last.content as string }];
  return msgs;
}
const decodeB64 = (b: string) => { try { return new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0))); } catch { return ''; } };

type ApiData = { content?: { type: string; text?: string }[]; error?: { message?: string } };
/** POST /v1/messages straight to Anthropic: native HTTP in the APK (no WebView CORS), fetch elsewhere. */
async function postMessages(body: unknown): Promise<{ status: number; data: ApiData }> {
  const headers = { 'x-api-key': deviceKey(), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' };
  if (isNativeApp()) {
    const { CapacitorHttp } = await import('@capacitor/core');
    const r = await CapacitorHttp.post({ url: 'https://api.anthropic.com/v1/messages', headers, data: body, connectTimeout: 20000, readTimeout: 120000 });
    return { status: r.status, data: typeof r.data === 'string' ? JSON.parse(r.data || '{}') : r.data };
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { ...headers, 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify(body) });
  return { status: r.status, data: await r.json().catch(() => ({})) };
}
function apiError(status: number, data: ApiData): string {
  const tr = getState().settings.lang === 'tr';
  const m = data?.error?.message || `HTTP ${status}`;
  if (status === 401) return tr ? `Anahtar reddedildi (401). Ayarlar → YZ'den kontrol et. ${m}` : `The API key was rejected (401). Check it in Settings → AI. ${m}`;
  if (status === 404) return tr ? `Model bulunamadı (404): "${deviceModel()}". Ayarlar → YZ'de model adını kontrol et. ${m}` : `Model not found (404): "${deviceModel()}". Check the model name in Settings → AI. ${m}`;
  if (status === 429) return tr ? `Hız ya da kota sınırı (429). Biraz sonra tekrar dene. ${m}` : `Rate or quota limit (429). Try again shortly. ${m}`;
  if (status === 529 || status >= 500) return tr ? `Anthropic şu an yoğun ya da geçici bir sorun var (${status}). Birkaç saniye sonra tekrar dene. ${m}` : `Anthropic is busy or has a temporary problem (${status}). Try again in a few seconds. ${m}`;
  return tr ? `Anthropic API hatası ${status}: ${m}` : `Anthropic API error ${status}: ${m}`;
}
function networkError(e: unknown): string {
  const tr = getState().settings.lang === 'tr';
  const m = String((e as Error)?.message ?? e);
  return tr ? `api.anthropic.com'a ulaşılamadı (${m}). İnternet bağlantını kontrol et.` : `Could not reach api.anthropic.com (${m}). Check the internet connection.`;
}

/**
 * Same behaviour as Marginalia's client (Dec 2026): answers stream in as they are written; a busy or overloaded
 * service (429 / 5xx / 529) is retried with a short wait; an answer cut off at the length limit is continued;
 * Stop aborts the request. Streaming uses fetch everywhere (APK WebView, Windows app, browser); if the APK's
 * WebView cannot reach the API with fetch, the native HTTP request is used instead (whole answer at once).
 */
async function askDirect(mode: AiMode, lang: string, messages: ChatMsg[], context: string, opts: AskOpts): Promise<string> {
  const body = { model: deviceModel(), max_tokens: opts.maxTokens ?? (mode === 'extract' ? 8000 : mode === 'copilot' || mode === 'tutor' ? 4096 : 2500), system: systemPrompt(mode, lang, context, opts.page, opts.app, opts.knowledge), messages: buildMessages(messages, opts) as { role: string; content: unknown }[] };
  let text = '', stop: string | null = null;
  for (let part = 0; part < 3; part++) {
    const base = text;
    const b = part === 0 ? body : { ...body, messages: [...body.messages, { role: 'assistant', content: base.replace(/\s+$/, '') }, { role: 'user', content: 'Continue exactly where you stopped, with no repetition and no preamble. Keep the same format.' }] };
    const r = await withRetry(() => sendOnce(b, opts.onDelta ? (t) => opts.onDelta!(holdOpenMath(base + t)) : undefined, opts.signal), opts.signal);
    text = base + r.text; stop = r.stop;
    if (stop !== 'max_tokens' || opts.signal?.aborted) break;
  }
  opts.onDelta?.(text);
  return text;
}

class ApiError extends Error { constructor(public status: number, msg: string) { super(msg); } }
const RETRY = [429, 500, 502, 503, 504, 529];
async function withRetry<T>(fn: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try { return await fn(); } catch (e) {
      const st = e instanceof ApiError ? e.status : 0;
      if (attempt < 2 && RETRY.includes(st) && !signal?.aborted) { await new Promise((r) => setTimeout(r, 2000 * (attempt + 1))); continue; }
      throw e;
    }
  }
}

/** One request; streamed when onDelta is given. */
async function sendOnce(body: Record<string, unknown>, onDelta: ((t: string) => void) | undefined, signal?: AbortSignal): Promise<{ text: string; stop: string | null }> {
  const headers = { 'x-api-key': deviceKey(), 'anthropic-version': '2023-06-01', 'content-type': 'application/json', 'anthropic-dangerous-direct-browser-access': 'true' };
  let res: Response;
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal, headers, body: JSON.stringify({ ...body, stream: true }) });
  } catch (e) {
    if (signal?.aborted || (e as Error)?.name === 'AbortError') throw new Error(getState().settings.lang === 'tr' ? 'Durduruldu.' : 'Stopped.');
    if (isNativeApp()) { // WebView fetch blocked: native HTTP, no streaming
      let r: { status: number; data: ApiData };
      try { r = await postMessages(body); } catch (e2) { throw new Error(networkError(e2)); }
      if (r.status < 200 || r.status >= 300) throw new ApiError(r.status, apiError(r.status, r.data));
      const t = (r.data.content ?? []).filter((b) => b.type === 'text').map((b) => b.text ?? '').join('\n');
      onDelta?.(t);
      return { text: t, stop: (r.data as { stop_reason?: string }).stop_reason ?? null };
    }
    throw new Error(networkError(e));
  }
  if (!res.ok) { const data = (await res.json().catch(() => ({}))) as ApiData; throw new ApiError(res.status, apiError(res.status, data)); }
  if (!/event-stream/i.test(res.headers.get('content-type') ?? '') || !res.body) { // answered in one piece
    const data = (await res.json().catch(() => ({}))) as ApiData & { stop_reason?: string };
    const t = (data.content ?? []).filter((b) => b.type === 'text').map((b) => b.text ?? '').join('\n');
    onDelta?.(t);
    return { text: t, stop: data.stop_reason ?? null };
  }
  let text = '', stop: string | null = null;
  try {
    await readSSE(res, (data) => {
      let j: { type?: string; delta?: { type?: string; text?: string; stop_reason?: string }; error?: { message?: string; type?: string } };
      try { j = JSON.parse(data); } catch { return; }
      if (j.type === 'content_block_delta' && j.delta?.type === 'text_delta') { text += j.delta.text ?? ''; onDelta?.(text); }
      else if (j.type === 'message_delta' && j.delta?.stop_reason) stop = j.delta.stop_reason;
      else if (j.type === 'error') throw new ApiError(/overloaded/i.test(j.error?.type ?? '') ? 529 : 0, j.error?.message ?? 'stream error');
    });
  } catch (e) {
    if (signal?.aborted || (e as Error)?.name === 'AbortError') return { text, stop: 'stopped' };
    throw e;
  }
  return { text, stop };
}

async function readSSE(res: Response, onData: (data: string) => void): Promise<void> {
  const reader = res.body!.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.search(/\r?\n\r?\n/)) !== -1) {
      const chunk = buf.slice(0, i);
      buf = buf.slice(i).replace(/^\r?\n\r?\n/, '');
      let data = '';
      for (const line of chunk.split(/\r?\n/)) if (line.startsWith('data:')) data += line.slice(5).trim();
      if (data) onData(data);
    }
  }
}

/** While streaming, an unfinished $…$ or $$…$$ is held back so formulas don't flicker as raw LaTeX. */
export function holdOpenMath(t: string): string {
  const oc = t.lastIndexOf('[[');
  if (oc !== -1 && t.indexOf(']]', oc) === -1) t = t.slice(0, oc); // unfinished [[calc:…]] tag
  const dd = t.split('$$').length - 1;
  if (dd % 2 === 1) return t.slice(0, t.lastIndexOf('$$'));
  const single = (t.replace(/\$\$/g, '').match(/(?<!\\)\$/g) ?? []).length;
  if (single % 2 === 1) { const k = t.lastIndexOf('$'); return t.slice(0, k); }
  return t;
}

export interface CalcSegment {
  kind: 'text' | 'calc';
  text: string;
  expr?: string;
  value?: number;
  claimed?: string;
  mismatch?: boolean;
  error?: string;
}

/** Replace [[calc: expr]] or [[calc: expr = claimed]] with engine-evaluated values. */
export function processCalcTags(text: string): CalcSegment[] {
  const out: CalcSegment[] = [];
  const re = /\[\[calc:\s*([^\]=]+?)(?:\s*=\s*([^\]]+?))?\s*\]\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) });
    const expr = m[1].trim();
    const claimed = m[2]?.trim();
    try {
      const value = evaluate(expr);
      const c = claimed != null ? parseFloat(claimed.replace(/[, ]/g, '')) : NaN;
      const mismatch = Number.isFinite(c) && Math.abs(c - value) > 1e-6 * Math.max(1, Math.abs(value)) && Math.abs(c - value) > 5e-4 * Math.abs(value);
      out.push({ kind: 'calc', text: formatEngine(value), expr, value, claimed, mismatch });
    } catch (e) {
      out.push({ kind: 'calc', text: `[${expr}]`, expr, error: e instanceof ExprError ? e.message : String(e) });
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}

export function formatEngine(v: number): string {
  if (!Number.isFinite(v)) return String(v);
  if (Number.isInteger(v) && Math.abs(v) < 1e15) return v.toString();
  const a = Math.abs(v);
  if (a !== 0 && (a < 1e-4 || a >= 1e12)) return v.toExponential(6);
  return (+v.toPrecision(10)).toString();
}

export interface VerifiedExercise {
  promptEn: string;
  promptTr: string;
  expression: string;
  answer: number; // engine-computed
  modelAnswer?: number;
  modelDisagreed: boolean;
  tolerance: number; // relative
  explanationEn?: string;
  explanationTr?: string;
}

/** Parse the JSON block the model returns for an exercise request and verify it deterministically. */
export function verifyExerciseJson(raw: string): VerifiedExercise[] {
  const jsonText = raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1) || raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('The AI did not return valid exercise JSON.');
  }
  const arr = (Array.isArray(parsed) ? parsed : [parsed]) as Record<string, unknown>[];
  const out: VerifiedExercise[] = [];
  for (const o of arr) {
    const expression = String(o.expression ?? '');
    if (!expression) continue;
    let answer: number;
    try {
      answer = evaluate(expression);
    } catch {
      continue; // unverifiable → rejected
    }
    if (!Number.isFinite(answer)) continue;
    const modelAnswer = o.answer != null ? Number(o.answer) : undefined;
    const tol = typeof o.tolerance === 'number' && o.tolerance > 0 ? o.tolerance : 0.001;
    out.push({
      promptEn: String(o.prompt_en ?? o.prompt ?? ''),
      promptTr: String(o.prompt_tr ?? o.prompt ?? ''),
      expression,
      answer,
      modelAnswer,
      modelDisagreed: modelAnswer != null && Number.isFinite(modelAnswer) && Math.abs(modelAnswer - answer) > tol * Math.max(1, Math.abs(answer)),
      tolerance: tol,
      explanationEn: o.explanation_en ? String(o.explanation_en) : undefined,
      explanationTr: o.explanation_tr ? String(o.explanation_tr) : undefined,
    });
  }
  return out;
}

export interface ExtractedPack {
  flashcards: { front: string; back: string }[];
  exercises: VerifiedExercise[];
  lessonTitle?: string;
  lessonSummary?: string;
}
export function parseExtraction(raw: string): ExtractedPack {
  const jsonText = raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1);
  const o = JSON.parse(jsonText) as { flashcards?: { front: string; back: string }[]; exercises?: unknown[]; lesson_title?: string; lesson_summary?: string };
  const cards = (o.flashcards ?? []).filter((c) => c && typeof c.front === 'string' && typeof c.back === 'string' && c.front.trim() && c.back.trim()).slice(0, 200);
  const exercises = o.exercises ? verifyExerciseJson(JSON.stringify(o.exercises)) : [];
  return { flashcards: cards, exercises, lessonTitle: o.lesson_title, lessonSummary: o.lesson_summary };
}
