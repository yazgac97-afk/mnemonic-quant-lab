// AI answers are tidied before rendering: calc tags become numbers, LaTeX delimiters are normalised,
// inline fractions are drawn full size.
import { describe, expect, it } from 'vitest';
import { formatAiText } from '../src/ai/format';
import { systemPrompt } from '../src/ai/prompts';

describe('formatAiText', () => {
  it('turns calc tags in running text into math numbers', () => {
    expect(formatAiText('which is [[calc: 1/(1+1)]].')).toBe('which is $0.5$.');
    expect(formatAiText('odds are [[calc: (1-0.2)/0.2]] to 1')).toBe('odds are $4$ to 1');
  });
  it('puts the bare number inside a formula', () => {
    expect(formatAiText('$P=\\frac{1}{6}\\approx [[calc: 1/6]]$')).toBe('$P=\\dfrac{1}{6}\\approx 0.1667$');
    expect(formatAiText('$$P=\\frac{2}{7+2}=[[calc: 2/9]]$$')).toBe('$$P=\\frac{2}{7+2}=0.2222$$');
  });
  it('keeps several tags and text in order', () => {
    expect(formatAiText('a [[calc: 2+2]] b $x=[[calc: 3*3]]$ c [[calc: 10/4]]')).toBe('a $4$ b $x=9$ c $2.5$');
  });
  it('shows a broken expression as code, never as a raw tag', () => {
    const r = formatAiText('bad [[calc: 2+*3]] end');
    expect(r).not.toContain('[[calc');
  });
  it('normalises \\( \\) and \\[ \\]', () => {
    expect(formatAiText('so \\(x^2\\) and \\[y=1\\]')).toBe('so $x^2$ and \n$$y=1$$\n');
  });
  it('draws display math inside a list line at display size', () => {
    expect(formatAiText('- horse: $$P=\\frac{2}{9}$$')).toBe('- horse: $\\displaystyle P=\\dfrac{2}{9}$');
  });
  it('enlarges inline fractions only', () => {
    expect(formatAiText('give $\\frac{1}{5+1}=\\frac{1}{6}$ ok')).toBe('give $\\dfrac{1}{5+1}=\\dfrac{1}{6}$ ok');
    expect(formatAiText('$$\\frac{a}{b}$$')).toBe('$$\\frac{a}{b}$$');
  });
  it('tutor and copilot prompts carry the formatting rule, JSON modes do not', () => {
    expect(systemPrompt('tutor', 'en')).toContain('ANSWER SHAPE (mandatory');
    expect(systemPrompt('copilot', 'tr')).toContain('ANSWER SHAPE (mandatory');
    expect(systemPrompt('exercise', 'en')).not.toContain('ANSWER SHAPE (mandatory');
  });
});
