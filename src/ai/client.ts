/**
 * AI client. Two ways to reach Claude:
 *  1. the user's own backend (server/ai-proxy.mjs or the Electron main process), which holds the
 *     Anthropic key server-side — preferred when a backend URL is set;
 *  2. the user's own Anthropic API key, typed into this device only (no server needed, so the AI works
 *     on the phone too). That key lives in a separate localStorage entry: it is never part of the app
 *     state, so it is never exported, backed up or synced, and it is sent only to api.anthropic.com.
 *
 * Numerical safety: the model is instructed to express every computed number as a
 * [[calc: <expression>]] tag. The client evaluates each tag with the deterministic
 * expression engine and renders the engine's value — the LLM's arithmetic is never
 * trusted. Generated exercises must include an evaluable expression; the stored answer
 * is the engine's result.
 */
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

export function aiEndpoint(): string {
  const e = getState().settings.aiEndpoint.trim();
  if (!e) return '';
  return e === 'same-origin' ? '' : e.replace(/\/$/, '');
}
// ---- the user's own API key, on this device only --------------------------------------------
const KEY_ITEM = 'mql.ai.deviceKey';
const MODEL_ITEM = 'mql.ai.model';
export const DEFAULT_MODEL = 'claude-sonnet-5-5';
export function deviceKey(): string { try { return localStorage.getItem(KEY_ITEM) ?? ''; } catch { return ''; } }
export function setDeviceKey(k: string): void { try { if (k.trim()) localStorage.setItem(KEY_ITEM, k.trim()); else localStorage.removeItem(KEY_ITEM); } catch { /* storage unavailable */ } notifyAi(); }
export function deviceModel(): string { try { return localStorage.getItem(MODEL_ITEM) || DEFAULT_MODEL; } catch { return DEFAULT_MODEL; } }
export function setDeviceModel(m: string): void { try { if (m.trim() && m.trim() !== DEFAULT_MODEL) localStorage.setItem(MODEL_ITEM, m.trim()); else localStorage.removeItem(MODEL_ITEM); } catch { /* */ } notifyAi(); }
/** Masked for display: sk-ant-…abcd */
export const maskKey = (k: string) => (k.length > 12 ? `${k.slice(0, 7)}…${k.slice(-4)}` : '••••');
const aiListeners = new Set<() => void>();
export function onAiConfigChange(f: () => void): () => void { aiListeners.add(f); return () => aiListeners.delete(f); }
function notifyAi() { aiListeners.forEach((f) => f()); }

export function aiConfigured(): boolean {
  return getState().settings.aiEndpoint.trim() !== '' || deviceKey() !== '';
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
  if (!aiConfigured()) throw new Error('AI not set up (Settings → AI: add your Anthropic API key or a backend URL).');
  const lang = getState().settings.lang;
  const context = opts.includeRecentSessions !== false ? performanceContext() : '';
  if (!getState().settings.aiEndpoint.trim()) return askDirect(mode, lang, messages, context, opts);
  const res = await fetch(`${aiEndpoint()}/api/ai`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ mode, lang, messages, context, attachment: opts.attachment, images: opts.images, page: opts.page, app: opts.app, knowledge: opts.knowledge }),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`AI backend error ${res.status}: ${txt.slice(0, 300)}`);
  }
  const data = (await res.json()) as { text: string };
  return data.text;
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

async function askDirect(mode: AiMode, lang: string, messages: ChatMsg[], context: string, opts: { attachment?: { mediaType: string; base64: string }; images?: AiImage[]; page?: string; app?: string; knowledge?: string }): Promise<string> {
  const body = { model: deviceModel(), max_tokens: mode === 'extract' ? 8000 : 2500, system: systemPrompt(mode, lang, context, opts.page, opts.app, opts.knowledge), messages: buildMessages(messages, opts) };
  const headers = { 'x-api-key': deviceKey(), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' };
  let status: number;
  let data: { content?: { type: string; text?: string }[]; error?: { message?: string } };
  if (isNativeApp()) {
    // native HTTP: no browser CORS involved
    const { CapacitorHttp } = await import('@capacitor/core');
    const r = await CapacitorHttp.post({ url: 'https://api.anthropic.com/v1/messages', headers, data: body, connectTimeout: 20000, readTimeout: 120000 });
    status = r.status; data = typeof r.data === 'string' ? JSON.parse(r.data || '{}') : r.data;
  } else {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { ...headers, 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify(body) });
    status = r.status; data = await r.json().catch(() => ({}));
  }
  if (status < 200 || status >= 300) {
    const m = data?.error?.message || `HTTP ${status}`;
    throw new Error(status === 401 ? `The API key was rejected (401). Check it in Settings → AI. ${m}` : `Anthropic API error ${status}: ${m}`);
  }
  return (data.content ?? []).filter((b) => b.type === 'text').map((b) => b.text ?? '').join('\n');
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
