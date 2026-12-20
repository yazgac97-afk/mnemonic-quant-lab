import { describe, expect, it } from 'vitest';
import { accTr, datTr, diagnoseMul, parseMul, similarPair } from '../src/engines/math/diagnose';

describe('47 × 53 mistake flow (spec §3a)', () => {
  it('shows 2491 with the difference-of-squares sentence', () => {
    const d = diagnoseMul(47, 53, 2509)!;
    expect(d.product).toBe(2491);
    expect(d.m).toBe(50);
    expect(d.d).toBe(3);
    expect(d.sentence.tr).toBe("İki sayı 50'ye eşit uzaklıkta. 50² − 3² = 2,500 − 9 = 2,491.");
    expect(d.steps.length).toBe(4);
  });
  it('offers the add-instead-of-subtract hypothesis only when the number matches it', () => {
    expect(diagnoseMul(47, 53, 2509)!.hypothesis!.tr).toBe("9'u çıkarmak yerine eklemiş olabilirsin.");
    expect(diagnoseMul(47, 53, 2500)!.hypothesis).toBeUndefined();
    expect(diagnoseMul(47, 53, null)!.hypothesis).toBeUndefined();
  });
  it('similar question: 48 × 52 = 2496', () => {
    const [a, b] = similarPair(50, 3);
    expect([a, b]).toEqual([48, 52]);
    expect(a * b).toBe(2496);
  });
  it('only symmetric pairs around a multiple of ten', () => {
    expect(diagnoseMul(47, 52, null)).toBeNull();
    expect(diagnoseMul(43, 49, null)).toBeNull(); // middle 46
    expect(diagnoseMul(98, 102, null)!.m).toBe(100);
  });
  it('parses prompts', () => {
    expect(parseMul('47 × 53')).toEqual([47, 53]);
    expect(parseMul('$47 \\times 53$')).toEqual([47, 53]);
    expect(parseMul('47 + 53')).toBeNull();
  });
  it('Turkish suffixes', () => {
    expect([datTr(50), datTr(40), datTr(70), datTr(100), datTr(20), datTr(30)]).toEqual(["50'ye", "40'a", "70'e", "100'e", "20'ye", "30'a"]);
    expect([accTr(9), accTr(4), accTr(16), accTr(25), accTr(1), accTr(36)]).toEqual(["9'u", "4'ü", "16'yı", "25'i", "1'i", "36'yı"]);
  });
});

describe('similar question comes from the real generator', () => {
  it('47 × 53 → a diffSquares question 48 × 52 that checks 2496', async () => {
    const { similarQuestion } = await import('../src/ui/components/QuestionRunner');
    const { checkAnswer } = await import('../src/engines/math/check');
    const { buildQuestion } = await import('../src/engines/registry');
    const q = similarQuestion(diagnoseMul(47, 53, 2509)!, 3)!;
    expect(q.gen).toBe('diffSquares');
    expect(parseMul(q.prompt.en)).toEqual([48, 52]);
    expect(checkAnswer(q, '2496').ok).toBe(true);
    // rebuildable from (gen, seed, level) like every stored question
    expect(buildQuestion(q.gen, q.seed, q.level).prompt.en).toBe(q.prompt.en);
  });
});
