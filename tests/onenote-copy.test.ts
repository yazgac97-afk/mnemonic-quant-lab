// @vitest-environment jsdom
// Copy for OneNote (27 Dec 2026, Marginalia method): equations go as clean Presentation MathML inside a plain
// HTML fragment with inline Office styles — no KaTeX layers, no <semantics>/<annotation>, no <html> wrapper.
import { describe, it, expect } from 'vitest';
import { toOfficeHTML, texToMathML } from '../src/ui/components/clipNote';

const md = '## Odds to probability\nOdds $a:b$ against give\n$$P=\\frac{b}{a+b}$$\n- **Die:** $5:1$ → $P=\\frac{1}{6}\\approx [[calc: 1/6]]$\n\n| a | b |\n|---|---|\n| 1 | 2 |';

describe('OneNote copy', () => {
  it('clean MathML for one formula', () => {
    const m = texToMathML('\\frac{1}{6}', true);
    expect(m.startsWith('<math xmlns="http://www.w3.org/1998/Math/MathML" display="block">')).toBe(true);
    expect(m).toContain('<mfrac>');
    expect(m).not.toMatch(/semantics|annotation/);
  });
  it('whole answer: fragment with headings, list, table and native equations', () => {
    const h = toOfficeHTML('Oran olasılığa nasıl çevrilir?', md);
    expect(h).not.toMatch(/<html|<body|class=|katex|semantics|annotation|%%MATH|\[\[calc|\$/);
    expect((h.match(/<math /g) ?? []).length).toBe(4);
    expect(h).toContain('display="block"');
    expect(h).toMatch(/<h2[^>]*font-size:14pt/); // title (h1 → h2, one step smaller)
    expect(h).toContain('<li');
    expect(h).toMatch(/<table border="1"/);
    expect(h).toContain('0.1667'); // calc tag replaced by its value inside the formula
    expect(h).toContain('lang="tr-TR"');
  });
});
