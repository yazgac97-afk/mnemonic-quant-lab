import { describe, expect, it } from 'vitest';
import { spokenToAnswer, toSpeech, reminderText, widgetLines } from '../src/ui/phone';

describe('voice', () => {
  it('turns spoken answers into answers the checkers accept', () => {
    expect(spokenToAnswer('37', 'tr')).toBe('37');
    expect(spokenToAnswer('yüzde 37,5', 'tr')).toBe('37.5%');
    expect(spokenToAnswer('3 bölü 8', 'tr')).toBe('3/8');
    expect(spokenToAnswer('three over eight', 'en')).toBe('3/8');
    expect(spokenToAnswer('sıfır virgül iki beş', 'tr')).toBe('0.25');
    expect(spokenToAnswer('eksi 12', 'tr')).toBe('-12');
    expect(spokenToAnswer('25 percent', 'en')).toBe('25%');
    expect(spokenToAnswer('yirmi beş', 'tr')).toBe('25');
  });
  it('reads maths as words', () => {
    expect(toSpeech('$\\frac{3}{8}$ yüzde kaçtır?', 'tr')).toBe('3 bölü 8 yüzde kaçtır?');
    expect(toSpeech('What is 12 × 15?', 'en')).toBe('What is 12 times 15?');
    expect(toSpeech('$\\binom{52}{5}$', 'en')).toBe('52 choose 5');
    expect(toSpeech('%4.5', 'tr')).toBe('yüzde 4 nokta 5');
  });
});

describe('reminder and widget text', () => {
  it('names what is waiting and the streak', () => {
    expect(reminderText({ cards: 12, retries: 3, streak: 5 }, 'tr').body).toBe('Seni bekleyen: 12 kart, 3 hata tekrarı. Seri: 5 gün — bozma!');
    expect(reminderText({ cards: 0, retries: 0, streak: 0 }, 'en').body).toBe('Today’s training is ready. Start a new streak today.');
    expect(widgetLines({ cards: 4, retries: 1, streak: 2 }, 'tr').line1).toBe('Bugün: 4 kart · 1 hata tekrarı');
  });
});
