import { genOQ, TRADER_QTYPES, checkOQ } from '../src/engines/optstruct/questions';
import { test, expect } from 'vitest';
test('trader q', () => { for (const t of TRADER_QTYPES) for (let i = 0; i < 200; i++) { const q = genOQ(t, i * 7 + 1, 3) as any; expect(Number.isFinite(q.answer.value ?? q.answer.correct)).toBe(true); expect(checkOQ(q, q.answer.kind === 'num' ? q.answer.value : q.answer.correct)).toBe(true); if (i === 0) console.log(t, q.prompt, q.solution.join(' | ')); } });
