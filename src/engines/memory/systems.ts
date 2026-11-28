/**
 * Memory systems data handling: palace/Major/PAO import & export. Parsing is JSON.parse or a small
 * RFC-4180 CSV reader with explicit shape checks — never eval, never code execution.
 */
export interface PalaceData { name: string; loci: string[]; notes?: string[]; rooms?: { name: string; start: number }[] }

export const norm = (s: string) => s.trim().toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/\s+/g, ' ');
export const sameItem = (a: string, b: string) => !!norm(a) && norm(a) === norm(b);

const isStr = (x: unknown): x is string => typeof x === 'string';
const MAX_LOCI = 500;

/** Validate an imported palace (object or array of objects). Returns cleaned palaces or an error code. */
export function parsePalaces(text: string): { ok: true; palaces: PalaceData[] } | { ok: false; error: 'json' | 'shape' | 'empty' | 'size' } {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return { ok: false, error: 'json' }; }
  const arr = Array.isArray(raw) ? raw : raw && typeof raw === 'object' && Array.isArray((raw as { palaces?: unknown }).palaces) ? (raw as { palaces: unknown[] }).palaces : [raw];
  const out: PalaceData[] = [];
  for (const p of arr) {
    if (!p || typeof p !== 'object') return { ok: false, error: 'shape' };
    const o = p as Record<string, unknown>;
    if (!isStr(o.name) || !Array.isArray(o.loci) || !o.loci.every(isStr)) return { ok: false, error: 'shape' };
    const loci = (o.loci as string[]).map((x) => x.trim()).filter(Boolean);
    if (loci.length > MAX_LOCI) return { ok: false, error: 'size' };
    if (loci.length < 1) return { ok: false, error: 'empty' };
    const notes = Array.isArray(o.notes) ? (o.notes as unknown[]).slice(0, loci.length).map((x) => (isStr(x) ? x : '')) : undefined;
    const rooms = Array.isArray(o.rooms)
      ? (o.rooms as unknown[]).filter((r): r is { name: string; start: number } => !!r && typeof r === 'object' && isStr((r as { name?: unknown }).name) && Number.isInteger((r as { start?: unknown }).start))
        .filter((r) => r.start >= 0 && r.start < loci.length).sort((a, b) => a.start - b.start)
      : undefined;
    out.push({ name: o.name.trim().slice(0, 120) || 'Palace', loci, ...(notes ? { notes } : {}), ...(rooms?.length ? { rooms } : {}) });
  }
  return out.length ? { ok: true, palaces: out } : { ok: false, error: 'empty' };
}

// ------------------------------------------------------------------ CSV
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', q = false;
  const s = text.replace(/^﻿/, '');
  const sep = (s.split('\n')[0].match(/;/g)?.length ?? 0) > (s.split('\n')[0].match(/,/g)?.length ?? 0) ? ';' : ',';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ''));
}
const esc = (v: string) => (/[",;\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
export const toCsv = (rows: string[][]) => rows.map((r) => r.map(esc).join(',')).join('\n') + '\n';

/** Major CSV: number,word[,alt1|alt2…]. Numbers must be 2 or 3 digits. Header row optional. */
export function parseMajorCsv(text: string) {
  const two: Record<string, string> = {}, three: Record<string, string> = {}, alts: Record<string, string[]> = {};
  let bad = 0;
  for (const r of parseCsv(text)) {
    const k = (r[0] ?? '').trim(), w = (r[1] ?? '').trim();
    if (/^number$|^sayı$/i.test(k)) continue;
    if (!/^\d{2,3}$/.test(k) || !w) { bad++; continue; }
    (k.length === 2 ? two : three)[k] = w;
    const a = (r[2] ?? '').split('|').map((x) => x.trim()).filter(Boolean);
    if (a.length) alts[k] = a;
  }
  return { two, three, alts, bad };
}
export function majorCsv(two: Record<string, string>, three: Record<string, string>, alts: Record<string, string[]>) {
  const keys = [...Object.keys(two).sort(), ...Object.keys(three).sort()];
  return toCsv([['number', 'word', 'alternatives'], ...keys.map((k) => [k, (k.length === 2 ? two : three)[k] ?? '', (alts[k] ?? []).join('|')])]);
}

/** PAO CSV: number,person,action,object (00–99). */
export function parsePaoCsv(text: string) {
  const out: Record<string, { p: string; a: string; o: string }> = {};
  let bad = 0;
  for (const r of parseCsv(text)) {
    const k = (r[0] ?? '').trim();
    if (/^number$|^sayı$/i.test(k)) continue;
    if (!/^\d{2}$/.test(k)) { bad++; continue; }
    out[k] = { p: (r[1] ?? '').trim(), a: (r[2] ?? '').trim(), o: (r[3] ?? '').trim() };
  }
  return { pao: out, bad };
}
export const paoCsv = (pao: Record<string, { p: string; a: string; o: string }>) =>
  toCsv([['number', 'person', 'action', 'object'], ...Object.keys(pao).sort().map((k) => [k, pao[k].p, pao[k].a, pao[k].o])]);

/** Split a digit string into PAO scenes of 6 digits (P of first pair, A of second, O of third). */
export function paoScenes(digits: string, pao: Record<string, { p: string; a: string; o: string }>) {
  const d = digits.replace(/\D/g, '');
  const scenes: { digits: string; p: string; a: string; o: string; missing: string[] }[] = [];
  for (let i = 0; i < d.length; i += 6) {
    const c = d.slice(i, i + 6), pr = c.match(/.{1,2}/g) ?? [];
    const get = (k: string | undefined, f: 'p' | 'a' | 'o') => (k && k.length === 2 ? pao[k]?.[f] ?? '' : '');
    const s = { digits: c, p: get(pr[0], 'p'), a: get(pr[1], 'a'), o: get(pr[2], 'o'), missing: [] as string[] };
    if (pr[0]?.length === 2 && !s.p) s.missing.push(`${pr[0]}·P`);
    if (pr[1]?.length === 2 && !s.a) s.missing.push(`${pr[1]}·A`);
    if (pr[2]?.length === 2 && !s.o) s.missing.push(`${pr[2]}·O`);
    scenes.push(s);
  }
  return scenes;
}
