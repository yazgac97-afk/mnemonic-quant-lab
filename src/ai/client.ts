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

export async function askAI(mode: AiMode, messages: ChatMsg[], opts: { includeRecentSessions?: boolean; attachment?: { name: string; mediaType: string; base64: string }; images?: AiImage[]; page?: string; app?: string; knowledge?: string } = {}): Promise<string> {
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
  return tr ? `Anthropic API hatası ${status}: ${m}` : `Anthropic API error ${status}: ${m}`;
}
function networkError(e: unknown): string {
  const tr = getState().settings.lang === 'tr';
  const m = String((e as Error)?.message ?? e);
  return tr ? `api.anthropic.com'a ulaşılamadı (${m}). İnternet bağlantını kontrol et.` : `Could not reach api.anthropic.com (${m}). Check the internet connection.`;
}

async function askDirect(mode: AiMode, lang: string, messages: ChatMsg[], context: string, opts: { attachment?: { mediaType: string; base64: string }; images?: AiImage[]; page?: string; app?: string; knowledge?: string }): Promise<string> {
  const body = { model: deviceModel(), max_tokens: mode === 'extract' ? 8000 : 2500, system: systemPrompt(mode, lang, context, opts.page, opts.app, opts.knowledge), messages: buildMessages(messages, opts) };
  let res: { status: number; data: ApiData };
  try { res = await postMessages(body); } catch (e) { throw new Error(networkError(e)); }
  if (res.status < 200 || res.status >= 300) throw new Error(apiError(res.status, res.data));
  return (res.data.content ?? []).filter((b) => b.type === 'text').map((b) => b.text ?? '').join('\n');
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
