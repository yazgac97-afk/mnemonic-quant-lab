/**
 * Fraction ↔ decimal: properties and tricks to memorise the table (1 Jan 2027). Every decimal shown here is
 * computed by long division (core/numfacts), so the text cannot drift from the numbers. EN + TR; formulas in LaTeX.
 */
import { decTex } from '../core/numfacts';

export interface FracTrick { title: { en: string; tr: string }; body: { en: string; tr: string } }
const x = (n: number, d: number) => `$\\tfrac{${n}}{${d}} = ${decTex(n, d)}$`;

export const FRACTION_TRICKS: FracTrick[] = [
  {
    title: { en: 'Which fractions end', tr: 'Hangi kesirler biter' },
    body: {
      en: `In lowest terms, n/d has a finite decimal exactly when d has no prime factor other than 2 and 5: ${x(3, 8)}, ${x(7, 20)}, ${x(1, 40)}. Any other prime (3, 7, 11, 13…) makes it repeat.`,
      tr: `En sade hâlde n/d, payda yalnızca 2 ve 5 çarpanlarından oluşuyorsa tam olarak biter: ${x(3, 8)}, ${x(7, 20)}, ${x(1, 40)}. Başka bir asal (3, 7, 11, 13…) varsa devreder.`,
    },
  },
  {
    title: { en: 'Eighths: count in 0.125', tr: 'Sekizde birler: 0.125’er say' },
    body: {
      en: `$\\tfrac{n}{8} = n \\times 0.125$: 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875. Sixteenths are half of that: ${x(1, 16)}, ${x(3, 16)}.`,
      tr: `$\\tfrac{n}{8} = n \\times 0.125$: 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875. On altıda birler bunun yarısı: ${x(1, 16)}, ${x(3, 16)}.`,
    },
  },
  {
    title: { en: 'Ninths repeat the numerator', tr: 'Dokuzda birler payı tekrarlar' },
    body: {
      en: `$\\tfrac{n}{9} = 0.\\overline{n}$ for n = 1…8: ${x(4, 9)}, ${x(7, 9)}. Likewise $\\tfrac{ab}{99} = 0.\\overline{ab}$, e.g. $\\tfrac{27}{99} = ${decTex(27, 99)}$.`,
      tr: `n = 1…8 için $\\tfrac{n}{9} = 0.\\overline{n}$: ${x(4, 9)}, ${x(7, 9)}. Aynı şekilde $\\tfrac{ab}{99} = 0.\\overline{ab}$, örneğin $\\tfrac{27}{99} = ${decTex(27, 99)}$.`,
    },
  },
  {
    title: { en: 'Elevenths: 9 × the numerator, repeating', tr: 'On birde birler: payın 9 katı, devreden' },
    body: {
      en: `$\\tfrac{n}{11} = \\tfrac{9n}{99}$, so the cycle is the two digits of 9n: ${x(1, 11)}, ${x(3, 11)} (9 × 3 = 27), ${x(7, 11)} (9 × 7 = 63).`,
      tr: `$\\tfrac{n}{11} = \\tfrac{9n}{99}$; devreden kısım 9n’nin iki rakamıdır: ${x(1, 11)}, ${x(3, 11)} (9 × 3 = 27), ${x(7, 11)} (9 × 7 = 63).`,
    },
  },
  {
    title: { en: 'Sevenths: one cycle, six starting points', tr: 'Yedide birler: tek döngü, altı başlangıç' },
    body: {
      en: `Every n/7 uses the digits 142857 in the same circular order; only the start changes. The first digit is the first digit of n × 14 (14, 28, 42, 56, 70, 84): ${x(1, 7)}, ${x(2, 7)}, ${x(3, 7)}, ${x(4, 7)}, ${x(5, 7)}, ${x(6, 7)}.`,
      tr: `Bütün n/7 kesirleri 142857 rakamlarını aynı dairesel sırayla kullanır; yalnızca başlangıç değişir. İlk rakam, n × 14’ün ilk rakamıdır (14, 28, 42, 56, 70, 84): ${x(1, 7)}, ${x(2, 7)}, ${x(3, 7)}, ${x(4, 7)}, ${x(5, 7)}, ${x(6, 7)}.`,
    },
  },
  {
    title: { en: 'Thirds, sixths, twelfths: build from 1/3', tr: 'Üçte, altıda, on ikide birler: 1/3’ten kur' },
    body: {
      en: `${x(1, 3)}, ${x(2, 3)}. Halve for sixths: ${x(1, 6)}, ${x(5, 6)}. Halve again for twelfths: ${x(1, 12)}, ${x(5, 12)}, ${x(7, 12)}, ${x(11, 12)}.`,
      tr: `${x(1, 3)}, ${x(2, 3)}. Yarıya böl, altıda birler: ${x(1, 6)}, ${x(5, 6)}. Bir kez daha yarıya böl, on ikide birler: ${x(1, 12)}, ${x(5, 12)}, ${x(7, 12)}, ${x(11, 12)}.`,
    },
  },
  {
    title: { en: 'Thirteenths: two cycles', tr: 'On üçte birler: iki döngü' },
    body: {
      en: `${x(1, 13)} and ${x(2, 13)}. Every other n/13 is one of these two cycles started at another digit, e.g. ${x(3, 13)}, ${x(4, 13)}.`,
      tr: `${x(1, 13)} ve ${x(2, 13)}. Diğer bütün n/13 kesirleri bu iki döngüden biridir, yalnızca başka bir rakamdan başlar: ${x(3, 13)}, ${x(4, 13)}.`,
    },
  },
  {
    title: { en: 'Complements and percent', tr: 'Tümleyen ve yüzde' },
    body: {
      en: `$\\tfrac{d-n}{d} = 1 - \\tfrac{n}{d}$: ${x(7, 8)} because 1 − 0.125; ${x(8, 9)} because 1 − 0.111…. Percent is the decimal × 100: 3/8 = 37.5%.`,
      tr: `$\\tfrac{d-n}{d} = 1 - \\tfrac{n}{d}$: ${x(7, 8)} çünkü 1 − 0.125; ${x(8, 9)} çünkü 1 − 0.111…. Yüzde, ondalığın 100 katıdır: 3/8 = %37.5.`,
    },
  },
  {
    title: { en: 'Reciprocals worth knowing', tr: 'Bilinmesi gereken ters değerler' },
    body: {
      en: `${x(1, 14)} (half of 1/7), ${x(1, 15)}, ${x(1, 17)}, ${x(1, 18)} (half of 1/9), ${x(1, 19)}, ${x(1, 25)}, ${x(1, 80)}.`,
      tr: `${x(1, 14)} (1/7’nin yarısı), ${x(1, 15)}, ${x(1, 17)}, ${x(1, 18)} (1/9’un yarısı), ${x(1, 19)}, ${x(1, 25)}, ${x(1, 80)}.`,
    },
  },
];
