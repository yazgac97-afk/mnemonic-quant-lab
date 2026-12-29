/** Navigation and AI revision v2 (29 Dec 2026). */
import { describe, it, expect } from 'vitest';
import { localTex } from '../src/data/sheets/texlang';
import { SHEETS } from '../src/data/sheets';
import { withMaterial, PANEL_MODES, STYLES, NEEDS_PERFORMANCE } from '../src/ai/modes';
import { BET_TR, ROULETTE_BETS } from '../src/engines/gamble/math';

describe('Turkish words inside sheet formulas', () => {
  it('translates labels and keeps abbreviations', () => {
    expect(localTex('E[\\text{flips to HH}] = 6', 'tr')).toBe('E[\\text{YY’ye kadar atış}] = 6');
    expect(localTex('P(\\text{same birthday, }23)', 'tr')).toBe('P(\\text{aynı doğum günü, }23)');
    expect(localTex('\\text{ATM} + \\text{VWAP}', 'tr')).toBe('\\text{ATM} + \\text{VWAP}');
    expect(localTex('E[\\text{flips to HH}]', 'en')).toBe('E[\\text{flips to HH}]');
  });
  it('every sheet formula still has balanced braces after translation', () => {
    for (const sh of Object.values(SHEETS)) for (const f of [...sh.mental, ...sh.formulas]) {
      const t = localTex(f.tex, 'tr');
      expect(t.split('{').length).toBe(t.split('}').length);
    }
  });
});

describe('one AI panel', () => {
  it('lists the coach modes in the panel, the default assistant first', () => {
    expect(PANEL_MODES[0].id).toBe('copilot');
    expect(PANEL_MODES.map((m) => m.id)).toEqual(expect.arrayContaining(['tutor', 'socratic', 'examiner', 'memory', 'mentalmath', 'interviewer', 'formula', 'planner']));
    expect(STYLES.map((s) => s.id)).toEqual(['rules', 'shortcuts', 'memory', 'examples', 'intuition']);
    expect(NEEDS_PERFORMANCE.has('copilot')).toBe(false);
  });
  it('sends exercise material with the first question, in the tutor wording', () => {
    const m = withMaterial('“Split”', 'Question: x', 'Neden?');
    expect(m).toContain('Question: x');
    expect(m.endsWith('My question: Neden?')).toBe(true);
  });
});

describe('Turkish roulette bet names in questions', () => {
  it('every bet has a Turkish name', () => { for (const b of ROULETTE_BETS) expect(BET_TR[b.id]).toBeTruthy(); });
});
