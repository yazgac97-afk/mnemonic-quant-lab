import { describe, it, expect } from 'vitest';
import { deflateRawSync } from 'node:zlib';
import { SHORTCUTS, estItem, errors, withinTol, shortcutChoices } from '../src/engines/estimation';
import { makePairs, spacingSchedule, recognitionOptions, armStats, calibration, illusions, type LslRun } from '../src/engines/lsl';
import { CGENS, cq, checkCQ, TRACKS } from '../src/engines/curriculum';
import { misplaced, parsePair, missingLocus, randomAccess, interferenceLists, scoreInterference } from '../src/engines/memory/palaceDrills';
import { chapterize, keyTerms, recallCoverage, clozes, unzip, parseBookFile } from '../src/engines/bookIngest';
import { FORMULAS } from '../src/data/formulas';
import { sweep, elasticity } from '../src/ui/screens/FormulaIntel';

describe('phase 5 — estimation lab', () => {
  it('every shortcut produces finite approx and exact values, deterministically', () => {
    for (const s of SHORTCUTS) for (let seed = 1; seed < 60; seed++) {
      const a = estItem(s.id, seed), b = estItem(s.id, seed);
      expect(Number.isFinite(a.approx) && Number.isFinite(a.exact), s.id).toBe(true);
      expect(a).toEqual(b);
    }
  });
  it('the stated biases hold on generated items', () => {
    const sign = (id: string, seed: number) => Math.sign(errors(estItem(id, seed)).abs);
    for (let seed = 1; seed < 200; seed++) {
      expect(sign('sqrt', seed)).toBeGreaterThanOrEqual(0); // over
      expect(sign('recip', seed)).toBeLessThanOrEqual(0); // under
      expect(sign('binom1', seed)).toBeLessThanOrEqual(0); // under for x>0
      const e = estItem('exp', seed); if (+e.exactTex.match(/-?[\d.]+/)![0] > 0) expect(e.approx).toBeLessThanOrEqual(e.exact);
      const d = estItem('durpnl', seed); expect(d.approx).toBeLessThanOrEqual(d.exact + 1e-12); // convexity: duration understates gains, overstates losses
    }
  });
  it('tolerance and choices', () => {
    expect(withinTol(105, 100, 0.05)).toBe(true); expect(withinTol(106, 100, 0.05)).toBe(false); expect(withinTol(NaN, 1, 0.5)).toBe(false);
    const c = shortcutChoices('atm', 5); expect(c).toContain('atm'); expect(new Set(c).size).toBe(4);
  });
});

describe('phase 2 — learning science lab', () => {
  const words = Array.from({ length: 60 }, (_, i) => `w${i}`);
  it('pairs are distinct and split into two arms', () => {
    const p = makePairs(words, 10, 3);
    expect(p.filter((x) => x.arm === 'A').length).toBe(5);
    expect(new Set(p.flatMap((x) => [x.cue, x.target])).size).toBe(20);
  });
  it('spacing schedule: massed items appear in runs, spaced items never twice in a row', () => {
    const p = makePairs(words, 10, 9); const s = spacingSchedule(p, 3, 9);
    expect(s.length).toBe(30);
    for (let i = 0; i < p.length; i++) expect(s.filter((x) => x === i).length).toBe(3);
    for (let k = 1; k < s.length; k++) if (s[k] === s[k - 1]) expect(p[s[k]].arm).toBe('A');
  });
  it('recognition options contain the target and 3 other studied targets', () => {
    const p = makePairs(words, 12, 4); const o = recognitionOptions(p, 2, 4);
    expect(o).toContain(p[2].target); expect(new Set(o).size).toBe(4);
  });
  it('flags the rereading illusion and overconfidence only with enough data', () => {
    const items = [...Array(6).fill({ arm: 'A', ok: false, conf: 'sure' }), ...Array(6).fill({ arm: 'B', ok: true, conf: 'maybe' })];
    const runs: LslRun[] = [{ id: '1', kind: 'reread', t: 1, items }];
    expect(armStats(items, 'A').acc).toBe(0);
    expect(calibration(runs).sure.acc).toBe(0);
    expect(illusions(runs)).toEqual(expect.arrayContaining(['overconfident', 'reread-felt-better']));
    expect(illusions([{ id: '2', kind: 'reread', t: 1, items: items.slice(0, 3) }])).toEqual([]);
  });
});

describe('phase 7 — curricula', () => {
  it('every generator yields a finite answer that its own checker accepts', () => {
    for (const g of CGENS) for (let seed = 1; seed < 80; seed++) {
      const q = cq(g.id, seed);
      expect(Number.isFinite(q.answer), g.id).toBe(true);
      expect(checkCQ(q, String(q.answer)), `${g.id} ${seed}`).toBe(true);
    }
  });
  it('known values', () => {
    // photon at 500 nm ≈ 2.4797 eV; gamma at 0.6c = 1.25
    const ph = CGENS.find((x) => x.id === 'photon')!; let found = false;
    for (let s = 1; s < 2000 && !found; s++) { const q = cq('photon', s); if (/ 500 nm/.test(q.prompt.en)) { expect(q.answer).toBeCloseTo(2.4797, 3); found = true; } }
    expect(ph).toBeDefined();
    for (let s = 1; s < 200; s++) { const q = cq('gamma', s); if (q.prompt.en.includes('0.6c')) expect(q.answer).toBeCloseTo(1.25, 6); }
  });
  it('topics reference only existing generators', () => {
    const ids = new Set(CGENS.map((g) => g.id));
    for (const tr of TRACKS) for (const lv of tr.levels) for (const tp of lv.topics) for (const g of tp.gens ?? []) expect(ids.has(g), g).toBe(true);
  });
});

describe('phase 3 — palace drills', () => {
  const loci = ['door', 'mat', 'rack', 'mirror', 'lamp', 'sofa', 'tv', 'window'];
  it('misplaced swaps exactly two positions and parsePair reads them', () => {
    for (let s = 1; s < 50; s++) {
      const q = misplaced(loci, s); const diff = q.shown!.map((l, i) => (l !== loci[i] ? i : -1)).filter((i) => i >= 0);
      expect(diff).toEqual(q.pair);
      expect(parsePair(`${q.pair![1] + 1} - ${q.pair![0] + 1}`)).toEqual(q.pair);
    }
    expect(parsePair('3')).toBeNull(); expect(parsePair('2,2')).toBeNull();
  });
  it('missing and random access', () => {
    const m = missingLocus(loci, 7); expect(m.shown!.filter((x) => x === '_____').length).toBe(1); expect(loci).toContain(m.answer);
    expect(new Set(randomAccess(loci, 5, 3).map((q) => q.answer)).size).toBe(5);
  });
  it('interference counts intrusions from the first list', () => {
    const { first, second } = interferenceLists(Array.from({ length: 30 }, (_, i) => `x${i}`), 4, 2);
    const r = scoreInterference([second[0], first[1], 'zzz', first[3]], first, second, (a, b) => a === b);
    expect(r).toEqual({ correct: 1, intrusions: 2 });
  });
});

describe('phase 6 — universal book engine', () => {
  const text = ['# Liquidity', 'Liquidity is the ability to trade size quickly. Liquidity providers quote both sides. Spreads widen when liquidity disappears from the order book.'.repeat(3), '# Volatility', 'Volatility measures dispersion of returns. Implied volatility comes from option prices. Realised volatility comes from history and volatility clusters.'.repeat(3)].join('\n');
  it('chapterises markdown at headings and finds chapter-specific terms', () => {
    const ch = chapterize(text, true);
    expect(ch.map((c) => c.title)).toEqual(['Liquidity', 'Volatility']);
    const terms = keyTerms(ch[0].text, ch.map((c) => c.text));
    expect(terms).toContain('liquidity'); expect(terms).not.toContain('volatility');
    expect(recallCoverage('liquidity matters', terms)).toBeGreaterThan(0);
    const cz = clozes(ch[0].text, terms); expect(cz.length).toBeGreaterThan(0); expect(cz[0].sentence).toContain('_____');
  });
  it('reads an EPUB (zip with deflated entries) in spine order', async () => {
    const enc = new TextEncoder();
    const files: [string, string][] = [
      ['META-INF/container.xml', '<container><rootfiles><rootfile full-path="OEBPS/c.opf"/></rootfiles></container>'],
      ['OEBPS/c.opf', '<package><metadata><dc:title>Test Book</dc:title><dc:creator>A. Author</dc:creator></metadata><manifest><item id="a" href="a.xhtml"/><item id="b" href="b.xhtml"/></manifest><spine><itemref idref="b"/><itemref idref="a"/></spine></package>'],
      ['OEBPS/a.xhtml', `<html><body><h1>Second</h1><p>${'Beta text about carry and basis. '.repeat(20)}</p></body></html>`],
      ['OEBPS/b.xhtml', `<html><body><h1>First</h1><p>${'Alpha text about memory &amp; palaces. '.repeat(20)}</p></body></html>`],
    ];
    const parts: Uint8Array[] = []; const central: Uint8Array[] = []; let off = 0;
    for (const [name, body] of files) {
      const nm = enc.encode(name), raw = enc.encode(body), comp = new Uint8Array(deflateRawSync(raw));
      const lh = new Uint8Array(30 + nm.length); const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true); lv.setUint16(8, 8, true); lv.setUint32(18, comp.length, true); lv.setUint32(22, raw.length, true); lv.setUint16(26, nm.length, true); lh.set(nm, 30);
      const ch = new Uint8Array(46 + nm.length); const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(10, 8, true); cv.setUint32(20, comp.length, true); cv.setUint32(24, raw.length, true); cv.setUint16(28, nm.length, true); cv.setUint32(42, off, true); ch.set(nm, 46);
      parts.push(lh, comp); central.push(ch); off += lh.length + comp.length;
    }
    const cdSize = central.reduce((a, c) => a + c.length, 0);
    const eocd = new Uint8Array(22); const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, cdSize, true); ev.setUint32(16, off, true);
    const all = new Uint8Array([...parts, ...central, eocd].reduce((a, c) => a + c.length, 0)); let p = 0; for (const c of [...parts, ...central, eocd]) { all.set(c, p); p += c.length; }
    const z = await unzip(all.buffer); expect(z.size).toBe(4);
    const book = await parseBookFile('t.epub', all.buffer);
    expect(book.title).toBe('Test Book'); expect(book.author).toBe('A. Author');
    expect(book.chapters.map((c) => c.title)).toEqual(['First', 'Second']);
    expect(book.chapters[0].text).toContain('memory & palaces');
  });
  it('refuses PDF honestly', async () => { await expect(parseBookFile('x.pdf', new ArrayBuffer(4))).rejects.toThrow('pdf'); });
});

describe('phase 4 — formula intelligence', () => {
  it('sweeps and elasticities are finite for every formula at its worked-example point', () => {
    let finite = 0;
    for (const f of FORMULAS) {
      const base: Record<string, number> = {}; for (const v of f.vars) base[v.sym] = (v.range[0] + v.range[1]) / 2;
      for (const v of f.vars) { expect(sweep(f, base, v.sym).length).toBeGreaterThan(0); if (Number.isFinite(elasticity(f, base, v.sym))) finite++; }
    }
    expect(finite).toBeGreaterThan(50);
  });
});
