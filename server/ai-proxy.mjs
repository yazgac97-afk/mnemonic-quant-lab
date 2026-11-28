#!/usr/bin/env node
/**
 * Mnemonic Quant Lab backend — zero dependencies (Node ≥ 18).
 *
 *   POST /api/ai            → proxies to the Anthropic Messages API with server-side credentials
 *   GET  /api/sync/:token   → returns the stored state snapshot for a sync token
 *   PUT  /api/sync/:token   → stores a state snapshot (last-write-wins, with timestamp) — v1, kept for old clients
 *   GET  /api/v2/sync       → {rev, savedAt, blob}; Authorization: Bearer <SHA-256("mql-auth:"+token)>
 *   PUT  /api/v2/sync       → body {baseRev, blob}; 409 + current snapshot when baseRev is stale.
 *                             The blob is AES-GCM ciphertext produced on the device; this server cannot read it.
 *   GET  /api/health
 *
 * Environment:
 *   ANTHROPIC_API_KEY   required for /api/ai (never sent to the client, never logged)
 *   ANTHROPIC_MODEL     default: claude-sonnet-5-5
 *   PORT                default: 8787
 *   ALLOWED_ORIGINS     comma-separated; default allows localhost, 127.0.0.1, file:// (null) and Capacitor
 *   SYNC_DIR            default: ./sync-data
 */
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = Number(process.env.PORT || 8787);
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const syncDir = () => process.env.SYNC_DIR || path.resolve('sync-data');
const ALLOWED = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
const MAX_BODY = 25 * 1024 * 1024;

const NUMERIC_RULE = `NUMERIC SAFETY RULE (mandatory): never state the result of a calculation yourself. Write every computed number as a tag [[calc: <expression>]] using only + - * / ^ ( ), numbers, and functions sqrt, ln, log10, exp, abs, min, max, N (standard normal CDF), phi (normal pdf). Example: "the forward is [[calc: 32.5*(1+0.45*90/365)/(1+0.05*90/360)]]". The app evaluates these deterministically and shows the engine's value to the user. Exact inputs given by the user may be written plainly.`;

const MODE_PROMPTS = {
  tutor: 'You are a precise, encouraging tutor for memory techniques, mental arithmetic, advanced mathematics and quantitative finance. Explain intuition first, then the formal statement, then a worked example.',
  socratic: 'SOCRATIC MODE: never reveal the final answer immediately. Guide the learner with one focused question at a time, check their reasoning, and give hints of increasing strength only when they are stuck.',
  examiner: 'EXAMINER MODE: run a rigorous timed assessment. Ask one question at a time, wait for the answer, then grade it strictly (correct / partially / incorrect) with a one-line justification before the next question. After 8 questions give a score and the top three weaknesses.',
  memory: 'MEMORY COACH: design personalised mnemonics (method of loci, Major system, PAO, peg, story, keyword). Ask about the user\'s own routes, people and interests and build vivid, interactive images from them.',
  mentalmath: 'MENTAL MATH COACH: show the fastest reliable mental technique (decomposition, compensation, base-100, difference of squares, known fractions, logs) with explicit intermediate steps, plus a sanity-check estimate.',
  interviewer: 'AI TRADING INTERVIEWER: you are a demanding interviewer at a quantitative trading firm. Ask original questions on mental math, probability, expected value, market making and options intuition; probe follow-ups; at the end give a structured evaluation (speed, accuracy, communication, risk judgement) and a drill plan. Problems must be original.',
  formula: 'FORMULA TUTOR: explain, derive, rearrange and test formulas. Always state assumptions and conventions (day count, compounding: linear vs compound vs continuous — never substitute one silently).',
  planner: 'STUDY PLANNER: build a realistic daily and weekly routine from the performance context (weakest areas first, interleaved, spaced). Output a compact schedule with minutes per block and the exact app module to use.',
  exercise: 'EXERCISE GENERATOR: output ONLY a JSON array of 5 original exercises: [{"prompt_en": str, "prompt_tr": str, "expression": str (evaluable with the functions listed), "answer": number, "tolerance": number (relative), "explanation_en": str, "explanation_tr": str}]. The app recomputes "expression" and discards exercises whose expression fails.',
  extract: 'NOTE EXTRACTOR: read the supplied notes/PDF and output ONLY JSON: {"lesson_title": str, "lesson_summary": str, "flashcards": [{"front": str, "back": str}], "exercises": [{"prompt_en": str, "prompt_tr": str, "expression": str, "answer": number, "tolerance": number}]}. Flashcards must be atomic (one fact each). Use LaTeX between $…$ for formulas.',
};

function systemPrompt(mode, lang, context) {
  const language = lang === 'tr'
    ? 'Respond in Turkish. Keep standard English financial terminology (e.g. basis, carry, delta, DV01) and explain it in Turkish where useful.'
    : 'Respond in English.';
  return [MODE_PROMPTS[mode] || MODE_PROMPTS.tutor, language, NUMERIC_RULE,
    'Do not fabricate live market prices; if prices are needed, use clearly labelled hypothetical numbers or ask the user for data. Distinguish task-specific skill gains from claims about general intelligence.',
    context ? `Learner performance context (from the app, aggregated):\n${context}` : ''].filter(Boolean).join('\n\n');
}

function corsOrigin(origin) {
  if (!origin || origin === 'null') return origin || '*';
  if (ALLOWED.length) return ALLOWED.includes(origin) ? origin : '';
  if (/^(https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?|capacitor:\/\/localhost|app:\/\/.*)$/.test(origin)) return origin;
  return '';
}

function send(res, status, body, origin) {
  const headers = { 'content-type': 'application/json', 'cache-control': 'no-store' };
  const o = corsOrigin(origin);
  if (o) {
    headers['access-control-allow-origin'] = o;
    headers['access-control-allow-methods'] = 'GET,POST,PUT,OPTIONS';
    headers['access-control-allow-headers'] = 'content-type, authorization';
  }
  res.writeHead(status, headers);
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY) throw new Error('payload too large');
    chunks.push(c);
  }
  return Buffer.concat(chunks).toString('utf8');
}

// naive per-IP rate limit: 30 AI requests / minute
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 30;
}

async function handleAI(req, res, origin) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return send(res, 503, { error: 'ANTHROPIC_API_KEY is not set on the server' }, origin);
  if (rateLimited(req.socket.remoteAddress || '?')) return send(res, 429, { error: 'rate limited' }, origin);
  const body = JSON.parse(await readBody(req));
  const { mode = 'tutor', lang = 'en', messages = [], context = '', attachment } = body;
  if (!Array.isArray(messages) || messages.length === 0) return send(res, 400, { error: 'messages required' }, origin);
  const msgs = messages.slice(-30).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 20000) }));
  if (attachment && attachment.base64) {
    const last = msgs[msgs.length - 1];
    const block = attachment.mediaType === 'application/pdf'
      ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: attachment.base64 } }
      : { type: 'text', text: Buffer.from(attachment.base64, 'base64').toString('utf8').slice(0, 200000) };
    last.content = [block, { type: 'text', text: last.content }];
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: MODEL, max_tokens: mode === 'extract' ? 8000 : 2500, system: systemPrompt(mode, lang, context), messages: msgs }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    // never echo headers or the key; surface the API's error message only
    console.error(`[ai] upstream ${r.status}: ${data?.error?.type || 'error'}`);
    return send(res, 502, { error: data?.error?.message || `upstream ${r.status}` }, origin);
  }
  const text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n');
  send(res, 200, { text, model: data.model, usage: data.usage }, origin);
}

function tokenPath(token) {
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(token)) throw new Error('bad token');
  const h = crypto.createHash('sha256').update(token).digest('hex');
  return path.join(syncDir(), `${h}.json`);
}

async function handleSync(req, res, origin, token) {
  const file = tokenPath(token);
  if (req.method === 'GET') {
    try {
      return send(res, 200, await fs.readFile(file, 'utf8'), origin);
    } catch {
      return send(res, 404, { error: 'no snapshot' }, origin);
    }
  }
  if (req.method === 'PUT') {
    const txt = await readBody(req);
    JSON.parse(txt); // validate
    await fs.mkdir(syncDir(), { recursive: true });
    await fs.writeFile(file, JSON.stringify({ savedAt: Date.now(), state: JSON.parse(txt) }));
    return send(res, 200, { ok: true, savedAt: Date.now() }, origin);
  }
  send(res, 405, { error: 'method not allowed' }, origin);
}

async function writeAtomic(file, text) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, text);
  await fs.rename(tmp, file);
}

const v2Locks = new Map();
async function handleSyncV2(req, res, origin) {
  const m = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization || '');
  if (!m) return send(res, 401, { error: 'missing or malformed authorization' }, origin);
  const file = path.join(syncDir(), `v2-${m[1]}.json`);
  const read = async () => { try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch { return null; } };
  if (req.method === 'GET') {
    const cur = await read();
    return cur ? send(res, 200, cur, origin) : send(res, 404, { error: 'no snapshot' }, origin);
  }
  if (req.method === 'PUT') {
    const body = JSON.parse(await readBody(req));
    const blob = body?.blob;
    if (!blob || blob.v !== 2 || typeof blob.iv !== 'string' || typeof blob.ct !== 'string') return send(res, 400, { error: 'bad blob' }, origin);
    // Serialise writers per account so two devices cannot both pass the revision check.
    const prev = v2Locks.get(file) || Promise.resolve();
    let release;
    const mine = new Promise((r) => (release = r));
    v2Locks.set(file, prev.then(() => mine));
    await prev;
    try {
      const cur = await read();
      const rev = cur ? cur.rev : 0;
      if (Number(body.baseRev) !== rev) return send(res, 409, cur, origin);
      const next = { rev: rev + 1, savedAt: Date.now(), blob };
      await writeAtomic(file, JSON.stringify(next));
      return send(res, 200, { ok: true, rev: next.rev, savedAt: next.savedAt }, origin);
    } finally {
      release();
    }
  }
  send(res, 405, { error: 'method not allowed' }, origin);
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    try {
      if (req.method === 'OPTIONS') return send(res, 204, '', origin);
      const url = new URL(req.url, 'http://x');
      if (url.pathname === '/api/health') return send(res, 200, { ok: true, model: MODEL, ai: !!process.env.ANTHROPIC_API_KEY }, origin);
      if (url.pathname === '/api/ai' && req.method === 'POST') return await handleAI(req, res, origin);
      if (url.pathname === '/api/v2/sync') return await handleSyncV2(req, res, origin);
      const m = /^\/api\/sync\/([^/]+)$/.exec(url.pathname);
      if (m) return await handleSync(req, res, origin, m[1]);
      send(res, 404, { error: 'not found' }, origin);
    } catch (e) {
      console.error('[server]', e instanceof Error ? e.message : 'error');
      send(res, 500, { error: e instanceof Error ? e.message : 'error' }, origin);
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('ai-proxy.mjs')) {
  createServer().listen(PORT, () => console.log(`Mnemonic Quant Lab backend on http://localhost:${PORT} (model ${MODEL}, AI ${process.env.ANTHROPIC_API_KEY ? 'enabled' : 'disabled — set ANTHROPIC_API_KEY'})`));
}
