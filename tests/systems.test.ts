import { parsePalaces, parseCsv, toCsv, parseMajorCsv, majorCsv, parsePaoCsv, paoCsv, paoScenes, sameItem } from '../src/engines/memory/systems';

describe('memory systems import/export', () => {
  it('palace JSON: validates shape, trims, keeps rooms in range, rejects junk', () => {
    const r = parsePalaces(JSON.stringify({ name: ' Flat ', loci: ['door', ' mat ', '', 'rack'], notes: ['red', 5], rooms: [{ name: 'Hall', start: 0 }, { name: 'X', start: 99 }] }));
    expect(r.ok && r.palaces[0]).toEqual({ name: 'Flat', loci: ['door', 'mat', 'rack'], notes: ['red', ''], rooms: [{ name: 'Hall', start: 0 }] });
    expect(parsePalaces('{oops').ok).toBe(false);
    expect(parsePalaces('{"name":1,"loci":[]}')).toEqual({ ok: false, error: 'shape' });
    expect(parsePalaces('{"name":"a","loci":[]}')).toEqual({ ok: false, error: 'empty' });
    expect(parsePalaces(JSON.stringify({ palaces: [{ name: 'a', loci: ['x'] }, { name: 'b', loci: ['y'] }] })).ok).toBe(true);
    expect(parsePalaces('"constructor"').ok).toBe(false);
  });
  it('CSV round-trips quotes, commas, newlines and Turkish semicolons', () => {
    const rows = [['a', 'b,c', 'd"e'], ['x\ny', 'ş', '']];
    expect(parseCsv(toCsv(rows))).toEqual(rows);
    expect(parseCsv('00;sis;\n01;tut;tat|tüt\n')).toEqual([['00', 'sis', ''], ['01', 'tut', 'tat|tüt']]);
  });
  it('Major CSV: 2- and 3-digit keys, alternatives, bad rows counted', () => {
    const r = parseMajorCsv('number,word,alternatives\n00,sis,\n314,matara,motor|metre\n7,x\nab,y\n');
    expect(r.two).toEqual({ '00': 'sis' }); expect(r.three).toEqual({ '314': 'matara' }); expect(r.alts['314']).toEqual(['motor', 'metre']); expect(r.bad).toBe(2);
    const back = parseMajorCsv(majorCsv(r.two, r.three, r.alts));
    expect(back.two).toEqual(r.two); expect(back.three).toEqual(r.three); expect(back.alts).toEqual(r.alts);
  });
  it('PAO CSV round-trip and scene building flags missing entries', () => {
    const pao = { '34': { p: 'Einstein', a: 'juggling', o: 'violin' }, '12': { p: 'Ada', a: 'typing', o: 'loom' } };
    expect(parsePaoCsv(paoCsv(pao)).pao).toEqual(pao);
    const s = paoScenes('341207', pao);
    expect(s[0]).toMatchObject({ p: 'Einstein', a: 'typing', o: '', missing: ['07·O'] });
  });
  it('recall comparison ignores case, accents, dotless i and spacing', () => {
    expect(sameItem('  Işık  ', 'isik')).toBe(true);
    expect(sameItem('Coat  rack', 'coat rack')).toBe(true);
    expect(sameItem('', '')).toBe(false);
  });
});
