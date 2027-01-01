/**
 * Arithmetic drills (Dec 2026): addition, subtraction, multiplication, integers (signed numbers), decimals and
 * division with remainder. Every question comes with a step-by-step written solution in LaTeX (column layout,
 * carries and borrows, partial products, long division, sign rules), computed from the numbers themselves, so the
 * explanation always matches the question. Level 1–5 sets the size of the numbers.
 */
import { tl } from './lang';
import type { Rng } from '../../core/rng';
import { crissCross, decTex, decText, expand, FRACTION_FACTS, ROOT_ENDINGS, sqrtSteps } from '../../core/numfacts';

type Ans = { kind: 'num'; value: number; tol: number; unit?: string; exact?: boolean } | { kind: 'choice'; choices: string[]; correct: number };
export interface ArithQ { prompt: string; answer: Ans; solution: string[]; rationale: string }

const exact = (v: number): Ans => ({ kind: 'num', value: v, tol: 1e-9, exact: true });
const decA = (v: number, dp: number): Ans => ({ kind: 'num', value: v, tol: 0.5 * 10 ** -(dp + 2), exact: true });
/** thousands written with a thin space inside math ({,} would read as a decimal comma in Turkish) */
const g = (n: number): string => { const s = String(Math.abs(n)); const r = s.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,'); return n < 0 ? `-${r}` : r; };
const neg = (n: number): string => (n < 0 ? `(${g(n)})` : g(n));
const PLACE_EN = ['ones', 'tens', 'hundreds', 'thousands', 'ten-thousands', 'hundred-thousands', 'millions'];
const PLACE_TR = ['birler', 'onlar', 'yüzler', 'binler', 'on binler', 'yüz binler', 'milyonlar'];
const place = (i: number) => tl(PLACE_EN[i] ?? `10^${i}`, PLACE_TR[i] ?? `10^${i}`);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const digitsOf = (n: number) => String(n).split('').reverse().map(Number);
const sizeFor = (level: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, lo + Math.floor((Math.max(1, Math.min(5, level)) - 1) / 2) + (level >= 5 ? 1 : 0)));

/** column layout as a right-aligned array, e.g. 4567 over +1234, a rule, then the result */
function column(rows: string[], op: string, result: string): string {
  const body = rows.map((r, i) => (i === rows.length - 1 ? `${op}\\;${r}` : r)).join(' \\\\ ');
  return `$$\\begin{array}{r} ${body} \\\\ \\hline ${result} \\end{array}$$`;
}

// ───────── addition ─────────
export function addQ(rng: Rng, level: number): ArithQ {
  const three = level >= 3 && rng.bool(0.3);
  const d = sizeFor(level, 2, 5);
  const nums = Array.from({ length: three ? 3 : 2 }, () => rng.digits(rng.int(Math.max(2, d - 1), d)));
  const sum = nums.reduce((a, b) => a + b, 0);
  const cols = Math.max(...nums.map((n) => String(n).length));
  const steps: string[] = [column(nums.map(g), '+', g(sum))];
  let carry = 0;
  for (let i = 0; i < cols; i++) {
    const ds = nums.map((n) => digitsOf(n)[i] ?? 0).filter((_, k) => String(nums[k]).length > i);
    const tot = ds.reduce((a, b) => a + b, 0) + carry;
    const expr = `${ds.join(' + ')}${carry ? ` + ${carry}` : ''} = ${tot}`;
    const nc = Math.floor(tot / 10);
    const last = i === cols - 1;
    steps.push(last
      ? tl(`${cap(place(i))}: $${expr}$ → write **${tot}** (the last column keeps the whole number).`, `${cap(place(i))}: $${expr}$ → **${tot}** yaz (son sütunda sayının tamamı yazılır).`)
      : nc
        ? tl(`${cap(place(i))}: $${expr}$ → write **${tot % 10}**, carry **${nc}** to the ${place(i + 1)}.`, `${cap(place(i))}: $${expr}$ → **${tot % 10}** yaz, **${nc}** elde (${place(i + 1)} sütununa).`)
        : tl(`${cap(place(i))}: $${expr}$ → write **${tot}**, nothing to carry.`, `${cap(place(i))}: $${expr}$ → **${tot}** yaz, elde yok.`));
    carry = nc;
  }
  const r = nums.map((n) => Math.round(n / 10 ** (String(n).length - 1)) * 10 ** (String(n).length - 1));
  steps.push(tl(`Check by estimating: $${r.map(g).join(' + ')} = ${g(r.reduce((a, b) => a + b, 0))}$ — close to $${g(sum)}$.`, `Tahminle kontrol: $${r.map(g).join(' + ')} = ${g(r.reduce((a, b) => a + b, 0))}$ — $${g(sum)}$ ile yakın.`));
  return {
    prompt: tl(`Add: $${nums.map(g).join(' + ')} = \\,?$`, `Topla: $${nums.map(g).join(' + ')} = \\,?$`),
    answer: exact(sum), solution: steps,
    rationale: tl('Line the numbers up by place value and add column by column from the right. A column total of 10 or more writes its last digit and carries the tens to the next column.', 'Sayıları basamaklarına göre alt alta yaz ve sağdan başlayarak sütun sütun topla. Sütun toplamı 10 ya da fazlaysa son rakamı yaz, onlar basamağını bir sonraki sütuna elde olarak taşı.'),
  };
}

// ───────── subtraction ─────────
export function subQ(rng: Rng, level: number): ArithQ {
  const d = sizeFor(level, 2, 5);
  let a = rng.digits(d), b = rng.digits(rng.int(Math.max(2, d - 1), d));
  if (b > a) [a, b] = [b, a];
  if (a === b) a += rng.int(11, 99);
  const diff = a - b;
  const steps: string[] = [column([g(a), g(b)], '-', g(diff))];
  const top = digitsOf(a), bot = digitsOf(b);
  let borrow = 0;
  for (let i = 0; i < top.length; i++) {
    const t = top[i] - borrow, s = bot[i] ?? 0;
    if (i >= bot.length && borrow === 0) { if (i < top.length - 1 || t > 0) steps.push(tl(`${cap(place(i))}: nothing to subtract → bring down **${t}**.`, `${cap(place(i))}: çıkarılacak bir şey yok → **${t}** aşağı iner.`)); continue; }
    if (t < s) {
      steps.push(tl(`${cap(place(i))}: $${t} < ${s}$, so borrow 1 from the ${place(i + 1)}: $${t + 10} - ${s} = ${t + 10 - s}$.`, `${cap(place(i))}: $${t} < ${s}$, bu yüzden ${place(i + 1)} basamağından 1 ödünç al: $${t + 10} - ${s} = ${t + 10 - s}$.`));
      borrow = 1;
    } else if (i >= bot.length) {
      steps.push(tl(`${cap(place(i))}: it lent 1, so $${top[i]} - 1 = ${t}$; nothing below → **${t}**.`, `${cap(place(i))}: 1 ödünç verdi, yani $${top[i]} - 1 = ${t}$; altında rakam yok → **${t}**.`));
      borrow = 0;
    } else {
      steps.push(tl(`${cap(place(i))}: $${borrow ? `${top[i]} - 1 = ${t},\\ ` : ''}${t} - ${s} = ${t - s}$.`, `${cap(place(i))}: $${borrow ? `${top[i]} - 1 = ${t},\\ ` : ''}${t} - ${s} = ${t - s}$.`));
      borrow = 0;
    }
  }
  steps.push(tl(`Check by adding back: $${g(diff)} + ${g(b)} = ${g(a)}$ ✓`, `Geri toplayarak kontrol: $${g(diff)} + ${g(b)} = ${g(a)}$ ✓`));
  return {
    prompt: tl(`Subtract: $${g(a)} - ${g(b)} = \\,?$`, `Çıkar: $${g(a)} - ${g(b)} = \\,?$`),
    answer: exact(diff), solution: steps,
    rationale: tl('Work from the right. When the top digit is smaller, borrow 1 from the next column: it is worth 10 here. Always check by adding the answer to the number you subtracted.', 'Sağdan başla. Üstteki rakam küçükse bir soldaki sütundan 1 ödünç al: burada 10 eder. Cevabı her zaman çıkardığın sayıyla toplayarak kontrol et.'),
  };
}

// ───────── multiplication ─────────
export function mulQ(rng: Rng, level: number): ArithQ {
  const L = Math.max(1, Math.min(5, level));
  const mode = rng.int(0, 9);
  // tricks now and then: ×5, ×11, ×25, near 100
  if (mode === 0 && L >= 2) {
    const a = rng.int(12, L >= 4 ? 999 : 98) * 2 + rng.int(0, 1), r = a * 5;
    return { prompt: tl(`Multiply: $${g(a)} \\times 5 = \\,?$`, `Çarp: $${g(a)} \\times 5 = \\,?$`), answer: exact(r),
      solution: [tl('Trick: $\\times 5$ is the same as $\\times 10$, then halve.', 'Kısa yol: $\\times 5$, $\\times 10$ yapıp yarıya bölmekle aynıdır.'), `$${g(a)} \\times 10 = ${g(a * 10)}$`, `$${g(a * 10)} \\div 2 = ${g(r)}$`],
      rationale: tl('$5 = 10 \\div 2$, so multiplying by 5 means adding a zero and halving.', '$5 = 10 \\div 2$; yani 5 ile çarpmak, sona sıfır ekleyip yarıya bölmektir.') };
  }
  if (mode === 1 && L >= 2) {
    const a = rng.int(12, 98), r = a * 11, s = Math.floor(a / 10) + (a % 10);
    return { prompt: tl(`Multiply: $${a} \\times 11 = \\,?$`, `Çarp: $${a} \\times 11 = \\,?$`), answer: exact(r),
      solution: [tl(`Trick for a two-digit number × 11: add its digits, $${Math.floor(a / 10)} + ${a % 10} = ${s}$, and put the sum in the middle${s >= 10 ? ' (carry the 1 to the front digit)' : ''}.`, `İki basamaklı sayı × 11 kısa yolu: rakamlarını topla, $${Math.floor(a / 10)} + ${a % 10} = ${s}$, toplamı ortaya yaz${s >= 10 ? ' (1 eldeyi baştaki rakama ekle)' : ''}.`), `$${a} \\times 11 = ${a} \\times 10 + ${a} = ${g(a * 10)} + ${a} = ${g(r)}$`],
      rationale: tl('$\\times 11 = \\times 10 + \\times 1$; the middle digit is where the two copies overlap.', '$\\times 11 = \\times 10 + \\times 1$; ortadaki rakam iki kopyanın üst üste geldiği yerdir.') };
  }
  if (mode === 2 && L >= 3) {
    const a = rng.int(91, 99), b = rng.int(91, 99), da = 100 - a, db = 100 - b, r = a * b;
    return { prompt: tl(`Multiply: $${a} \\times ${b} = \\,?$`, `Çarp: $${a} \\times ${b} = \\,?$`), answer: exact(r),
      solution: [tl(`Both are close to 100: $${a} = 100 - ${da}$, $${b} = 100 - ${db}$.`, `İkisi de 100’e yakın: $${a} = 100 - ${da}$, $${b} = 100 - ${db}$.`), tl(`First part: $${a} - ${db} = ${a - db}$ (hundreds).`, `İlk kısım: $${a} - ${db} = ${a - db}$ (yüzler).`), tl(`Last part: $${da} \\times ${db} = ${da * db}$ (written with two digits: ${String(da * db).padStart(2, '0')}).`, `Son kısım: $${da} \\times ${db} = ${da * db}$ (iki basamakla yazılır: ${String(da * db).padStart(2, '0')}).`), `$${a} \\times ${b} = ${a - db} \\times 100 + ${da * db} = ${g(r)}$`],
      rationale: tl('$(100-x)(100-y) = 100(100-x-y) + xy$.', '$(100-x)(100-y) = 100(100-x-y) + xy$.') };
  }
  // general: split the second number into place values (distributive law) + the column layout
  const da = L <= 1 ? 2 : L <= 3 ? rng.int(2, 3) : 3, db = L <= 1 ? 1 : L <= 2 ? rng.int(1, 2) : L <= 4 ? 2 : rng.int(2, 3);
  const a = rng.digits(da), b = rng.digits(db), r = a * b;
  const parts = digitsOf(b).map((d, i) => ({ d, v: d * 10 ** i })).filter((p) => p.d).reverse();
  const steps: string[] = [];
  if (parts.length === 1) { // one-digit (or round) multiplier: split the first number instead
    const ap = digitsOf(a).map((d, i) => d * 10 ** i).filter(Boolean).reverse();
    steps.push(tl(`Split $${g(a)}$ into its place values: $${g(a)} = ${ap.map(g).join(' + ')}$.`, `$${g(a)}$ sayısını basamaklarına ayır: $${g(a)} = ${ap.map(g).join(' + ')}$.`));
    steps.push(`$${ap.map((x) => `${g(x)} \\times ${g(b)}`).join(' + ')} = ${ap.map((x) => g(x * b)).join(' + ')}$`);
    steps.push(tl(`Add: $${ap.map((x) => g(x * b)).join(' + ')} = ${g(r)}$`, `Topla: $${ap.map((x) => g(x * b)).join(' + ')} = ${g(r)}$`));
    return { prompt: tl(`Multiply: $${g(a)} \\times ${g(b)} = \\,?$`, `Çarp: $${g(a)} \\times ${g(b)} = \\,?$`), answer: exact(r), solution: steps,
      rationale: tl('Distributive law: multiply each place value of the bigger number by the small one, then add.', 'Dağılma özelliği: büyük sayının her basamak değerini küçük sayıyla çarp, sonra topla.') };
  }
  steps.push(tl(`Split $${g(b)}$ into its place values: $${g(b)} = ${parts.map((p) => g(p.v)).join(' + ')}$.`, `$${g(b)}$ sayısını basamaklarına ayır: $${g(b)} = ${parts.map((p) => g(p.v)).join(' + ')}$.`));
  for (const p of parts) steps.push(`$${g(a)} \\times ${g(p.v)} = ${g(a * p.v)}$`);
  steps.push(tl(`Add the partial products: $${parts.map((p) => g(a * p.v)).join(' + ')} = ${g(r)}$`, `Kısmi çarpımları topla: $${parts.map((p) => g(a * p.v)).join(' + ')} = ${g(r)}$`));
  if (parts.length > 1) steps.push(`$$\\begin{array}{r} ${g(a)} \\\\ \\times\\; ${g(b)} \\\\ \\hline ${[...parts].reverse().map((p) => g(a * p.v)).join(' \\\\ ')} \\\\ \\hline ${g(r)} \\end{array}$$`);
  return {
    prompt: tl(`Multiply: $${g(a)} \\times ${g(b)} = \\,?$`, `Çarp: $${g(a)} \\times ${g(b)} = \\,?$`),
    answer: exact(r), solution: steps,
    rationale: tl('Distributive law: $a \\times (b + c) = a \\times b + a \\times c$. Multiply by each place value of the second number, then add the partial products.', 'Dağılma özelliği: $a \\times (b + c) = a \\times b + a \\times c$. İkinci sayının her basamak değeriyle ayrı ayrı çarp, sonra kısmi çarpımları topla.'),
  };
}

// ───────── integers (signed numbers) ─────────
export function intQ(rng: Rng, level: number): ArithQ {
  const L = Math.max(1, Math.min(5, level));
  const big = L <= 2 ? 20 : L <= 4 ? 99 : 999;
  const nz = () => rng.int(2, big) * (rng.bool() ? 1 : -1);
  const mode = rng.int(0, L >= 3 ? 5 : 3);
  if (mode === 0 || mode === 1) { // add / subtract signed numbers
    const a = nz(), b = nz(), sub = mode === 1, r = sub ? a - b : a + b;
    const opS = sub ? '-' : '+';
    const steps: string[] = [];
    if (sub) steps.push(tl(`Subtracting is adding the opposite: $${neg(a)} - ${neg(b)} = ${neg(a)} + ${neg(-b)}$.`, `Çıkarmak, tersini eklemektir: $${neg(a)} - ${neg(b)} = ${neg(a)} + ${neg(-b)}$.`));
    const x = a, y = sub ? -b : b;
    if (Math.sign(x) === Math.sign(y)) steps.push(tl(`Same signs: add the sizes and keep the sign: $${Math.abs(x)} + ${Math.abs(y)} = ${Math.abs(x) + Math.abs(y)}$ → $${g(r)}$.`, `İşaretler aynı: büyüklükleri topla, işareti koru: $${Math.abs(x)} + ${Math.abs(y)} = ${Math.abs(x) + Math.abs(y)}$ → $${g(r)}$.`));
    else steps.push(tl(`Different signs: subtract the smaller size from the larger, $${Math.max(Math.abs(x), Math.abs(y))} - ${Math.min(Math.abs(x), Math.abs(y))} = ${Math.abs(r)}$, and take the sign of the larger one (${Math.abs(x) >= Math.abs(y) ? neg(x) : neg(y)}) → $${g(r)}$.`, `İşaretler farklı: büyük büyüklükten küçüğü çıkar, $${Math.max(Math.abs(x), Math.abs(y))} - ${Math.min(Math.abs(x), Math.abs(y))} = ${Math.abs(r)}$, büyük olanın işaretini al (${Math.abs(x) >= Math.abs(y) ? neg(x) : neg(y)}) → $${g(r)}$.`));
    steps.push(tl(`On the number line: start at $${g(x)}$ and move ${Math.abs(y)} steps ${y > 0 ? 'right' : 'left'} → $${g(r)}$.`, `Sayı doğrusunda: $${g(x)}$’ten başla, ${Math.abs(y)} adım ${y > 0 ? 'sağa' : 'sola'} git → $${g(r)}$.`));
    return { prompt: tl(`Calculate: $${neg(a)} ${opS} ${neg(b)} = \\,?$`, `Hesapla: $${neg(a)} ${opS} ${neg(b)} = \\,?$`), answer: exact(r), solution: steps,
      rationale: tl('Minus a negative is plus: $a - (-b) = a + b$. With different signs the result takes the sign of the number further from zero.', 'Negatifi çıkarmak eklemektir: $a - (-b) = a + b$. İşaretler farklıysa sonuç, sıfıra daha uzak olan sayının işaretini alır.') };
  }
  if (mode === 2 || mode === 3) { // multiply / divide
    const s = Math.min(big, L <= 2 ? 12 : L <= 4 ? 25 : 60);
    const p = rng.int(2, s) * (rng.bool() ? 1 : -1), q = rng.int(2, L <= 2 ? 12 : 15) * (rng.bool() ? 1 : -1);
    const div = mode === 3, a = div ? p * q : p, b = q, r = div ? p : p * q;
    const sign = Math.sign(a) * Math.sign(b) > 0;
    return { prompt: tl(`Calculate: $${neg(a)} ${div ? '\\div' : '\\times'} ${neg(b)} = \\,?$`, `Hesapla: $${neg(a)} ${div ? '\\div' : '\\times'} ${neg(b)} = \\,?$`), answer: exact(r),
      solution: [tl(`Sizes first: $${Math.abs(a)} ${div ? '\\div' : '\\times'} ${Math.abs(b)} = ${Math.abs(r)}$.`, `Önce büyüklükler: $${Math.abs(a)} ${div ? '\\div' : '\\times'} ${Math.abs(b)} = ${Math.abs(r)}$.`),
        tl(`Signs: ${sign ? 'same signs → **positive**' : 'different signs → **negative**'} ($${a < 0 ? '-' : '+'}$ and $${b < 0 ? '-' : '+'}$).`, `İşaretler: ${sign ? 'aynı işaret → **pozitif**' : 'farklı işaret → **negatif**'} ($${a < 0 ? '-' : '+'}$ ve $${b < 0 ? '-' : '+'}$).`),
        `$${neg(a)} ${div ? '\\div' : '\\times'} ${neg(b)} = ${g(r)}$`],
      rationale: tl('For × and ÷: same signs give a positive result, different signs a negative one. Count the minus signs: an even number of them → positive.', '× ve ÷ için: aynı işaretler pozitif, farklı işaretler negatif sonuç verir. Eksi işaretlerini say: çift sayıdaysa sonuç pozitif.') };
  }
  // order of operations with negatives
  const a = rng.int(2, 12) * (rng.bool() ? 1 : -1), b = rng.int(2, 9) * (rng.bool() ? 1 : -1), c = rng.int(2, 9) * (rng.bool() ? 1 : -1);
  if (mode === 4) {
    const bc = b * c, r = a - bc;
    return { prompt: tl(`Calculate: $${g(a)} - ${neg(b)} \\times ${neg(c)} = \\,?$`, `Hesapla: $${g(a)} - ${neg(b)} \\times ${neg(c)} = \\,?$`), answer: exact(r),
      solution: [tl(`Multiplication before subtraction: $${neg(b)} \\times ${neg(c)} = ${g(bc)}$.`, `Çarpma, çıkarmadan önce yapılır: $${neg(b)} \\times ${neg(c)} = ${g(bc)}$.`), `$${g(a)} - ${neg(bc)} = ${g(a)} ${bc < 0 ? `+ ${-bc}` : `- ${bc}`} = ${g(r)}$`],
      rationale: tl('Order of operations: brackets, then × and ÷, then + and −. Keep the sign of each product attached to it.', 'İşlem önceliği: parantez, sonra × ve ÷, en son + ve −. Her çarpımın işaretini onunla birlikte taşı.') };
  }
  const sq = b * b, r = a * sq;
  return { prompt: tl(`Calculate: $${neg(a)} \\times ${neg(b)}^2 = \\,?$`, `Hesapla: $${neg(a)} \\times ${neg(b)}^2 = \\,?$`), answer: exact(r),
    solution: [tl(`Power first: $${neg(b)}^2 = ${neg(b)} \\times ${neg(b)} = ${sq}$ (a square is never negative).`, `Önce üs: $${neg(b)}^2 = ${neg(b)} \\times ${neg(b)} = ${sq}$ (kare asla negatif olmaz).`), `$${neg(a)} \\times ${sq} = ${g(r)}$`],
    rationale: tl('$(-b)^2 = b^2$, but $-b^2 = -(b^2)$: the bracket decides whether the minus is squared.', '$(-b)^2 = b^2$, ama $-b^2 = -(b^2)$: eksinin karesinin alınıp alınmadığına parantez karar verir.') };
}

// ───────── decimals ─────────
const dfmt = (int: number, dp: number): string => { const ng = int < 0; let s = String(Math.abs(int)).padStart(dp + 1, '0'); if (dp) s = `${s.slice(0, -dp)}.${s.slice(-dp)}`; return (ng ? '-' : '') + s; };
const dval = (int: number, dp: number) => int / 10 ** dp;
export function decQ(rng: Rng, level: number): ArithQ {
  const L = Math.max(1, Math.min(5, level));
  const mode = rng.int(0, 3);
  if (mode === 0 || mode === 1) { // add / subtract: line up the points
    const pa = rng.int(1, L >= 3 ? 3 : 2), pb = rng.int(1, L >= 3 ? 3 : 2), dp = Math.max(pa, pb), top = L >= 4 ? 999 : 99;
    const mk = (p: number) => { let x = rng.int(10 ** p + 1, top * 10 ** p); if (x % 10 === 0) x += rng.int(1, 9); return x; };
    const sub = mode === 1;
    let a = mk(pa) * 10 ** (dp - pa), b = mk(pb) * 10 ** (dp - pb); // both scaled to dp places
    if (sub && b > a) [a, b] = [b, a];
    if (sub && a === b) a += 10 ** dp;
    const aS = dfmt(a, dp), bS = dfmt(b, dp), r = sub ? a - b : a + b, rS = dfmt(r, dp), rV = String(dval(r, dp));
    const showA = String(dval(a, dp)), showB = String(dval(b, dp));
    return { prompt: tl(`Calculate: $${showA} ${sub ? '-' : '+'} ${showB} = \\,?$`, `Hesapla: $${showA} ${sub ? '-' : '+'} ${showB} = \\,?$`), answer: decA(dval(r, dp), dp),
      solution: [tl(`Line up the decimal points; fill the empty places with zeros so both have ${dp} decimal place${dp > 1 ? 's' : ''}: $${aS}$ and $${bS}$.`, `Ondalık noktaları alt alta getir; boş basamakları sıfırla doldur, ikisinin de noktadan sonra ${dp} basamağı olsun: $${aS}$ ve $${bS}$.`),
        column([aS, bS], sub ? '-' : '+', rS),
        tl(`Work as with whole numbers ($${g(a)} ${sub ? '-' : '+'} ${g(b)} = ${g(r)}$) and put the point back ${dp} place${dp > 1 ? 's' : ''} from the right: $${rS}${rV !== rS ? ` = ${rV}` : ''}$.`, `Tam sayıymış gibi işlem yap ($${g(a)} ${sub ? '-' : '+'} ${g(b)} = ${g(r)}$) ve noktayı sağdan ${dp} basamak öteye geri koy: $${rS}${rV !== rS ? ` = ${rV}` : ''}$.`)],
      rationale: tl('Only digits of the same place value can be added or subtracted, so the decimal points must line up.', 'Yalnızca aynı basamak değerindeki rakamlar toplanıp çıkarılabilir; bu yüzden ondalık noktalar alt alta gelmelidir.') };
  }
  if (mode === 2) { // multiply: count decimal places
    const pa = rng.int(1, 2), pb = rng.int(L >= 3 ? 1 : 0, L >= 3 ? 2 : 1);
    const nz10 = (lo: number, hi: number) => { let x = rng.int(lo, hi); if (x % 10 === 0) x += 1; return x; };
    const A = nz10(11, L >= 4 ? 999 : 99), B = pb ? nz10(2, L >= 4 ? 99 : 19) : rng.int(2, L >= 4 ? 25 : 9);
    const prod = A * B, dp = pa + pb, a = String(dval(A, pa)), b = String(dval(B, pb)), pS = dfmt(prod, dp), pV = String(dval(prod, dp));
    return { prompt: tl(`Calculate: $${a} \\times ${b} = \\,?$`, `Hesapla: $${a} \\times ${b} = \\,?$`), answer: decA(dval(prod, dp), dp),
      solution: [tl(`Ignore the points and multiply whole numbers: $${A} \\times ${B} = ${g(prod)}$.`, `Noktaları yok say ve tam sayıları çarp: $${A} \\times ${B} = ${g(prod)}$.`),
        tl(`Count the decimal places: ${pa} in $${a}$${pb ? ` + ${pb} in $${b}$` : ''} = **${dp}**.`, `Ondalık basamakları say: $${a}$ sayısında ${pa}${pb ? ` + $${b}$ sayısında ${pb}` : ''} = **${dp}**.`),
        tl(`Put the point ${dp} place${dp > 1 ? 's' : ''} from the right: $${pS}${pV !== pS ? ` = ${pV}` : ''}$.`, `Noktayı sağdan ${dp} basamak öteye koy: $${pS}${pV !== pS ? ` = ${pV}` : ''}$.`)],
      rationale: tl('Each decimal place is a division by 10, so the places of the two factors add up in the product.', 'Her ondalık basamak 10’a bölmek demektir; bu yüzden çarpanların ondalık basamakları çarpımda toplanır.') };
  }
  // divide by a decimal: move both points
  const q = rng.int(2, L >= 4 ? 120 : 40), pb = rng.int(1, 2);
  let B = pb === 1 ? rng.int(2, 9) : rng.int(11, 99); if (B % 10 === 0) B += 1;
  const b = dval(B, pb), Aint = q * B, a = dval(Aint, pb);
  return { prompt: tl(`Calculate: $${a} \\div ${b} = \\,?$`, `Hesapla: $${a} \\div ${b} = \\,?$`), answer: exact(q),
    solution: [tl(`Make the divisor a whole number: move both decimal points ${pb} place${pb > 1 ? 's' : ''} to the right (multiply both by $${10 ** pb}$).`, `Böleni tam sayı yap: iki sayının da noktasını ${pb} basamak sağa kaydır (ikisini de $${10 ** pb}$ ile çarp).`),
      `$${a} \\div ${b} = ${g(Aint)} \\div ${B}$`, `$${g(Aint)} \\div ${B} = ${g(q)}$`,
      tl(`Check: $${b} \\times ${q} = ${a}$ ✓`, `Kontrol: $${b} \\times ${q} = ${a}$ ✓`)],
    rationale: tl('Multiplying the dividend and the divisor by the same number does not change the quotient: $\\frac{a}{b} = \\frac{10a}{10b}$.', 'Bölüneni ve böleni aynı sayıyla çarpmak bölümü değiştirmez: $\\frac{a}{b} = \\frac{10a}{10b}$.') };
}

// ───────── division with remainder ─────────
export function divremQ(rng: Rng, level: number): ArithQ {
  const L = Math.max(1, Math.min(5, level));
  const b = L <= 2 ? rng.int(3, 9) : L <= 4 ? rng.pick([rng.int(3, 9), rng.int(11, 25)]) : rng.int(12, 48);
  const q = rng.int(L <= 1 ? 4 : 11, L <= 2 ? 99 : L <= 4 ? 999 : 2500), r = rng.int(1, b - 1), a = b * q + r;
  // long division steps
  const steps: string[] = [];
  const ds = String(a).split('').map(Number);
  let cur = 0, started = false;
  for (let i = 0; i < ds.length; i++) {
    cur = cur * 10 + ds[i];
    if (!started && cur < b && i < ds.length - 1) continue;
    if (!started && i > 0) steps.push(tl(`The first ${i === 1 ? 'digit is' : `${i} digits are`} less than $${b}$, so start with the first ${i + 1} digits: $${cur}$.`, `İlk ${i === 1 ? 'rakam' : `${i} rakam`} $${b}$’den küçük; bu yüzden ilk ${i + 1} rakamla başla: $${cur}$.`));
    started = true;
    const k = Math.floor(cur / b), rest = cur - k * b;
    steps.push(tl(`How many times does $${b}$ go into $${cur}$? **${k}** times: $${b} \\times ${k} = ${b * k}$, $${cur} - ${b * k} = ${rest}$.${i < ds.length - 1 ? ` Bring down the next digit (${ds[i + 1]}) → $${rest * 10 + ds[i + 1]}$.` : ''}`,
      `$${cur}$ içinde $${b}$ kaç kez var? **${k}** kez: $${b} \\times ${k} = ${b * k}$, $${cur} - ${b * k} = ${rest}$.${i < ds.length - 1 ? ` Sıradaki rakamı (${ds[i + 1]}) indir → $${rest * 10 + ds[i + 1]}$.` : ''}`));
    cur = rest;
  }
  steps.push(tl(`Quotient **${g(q)}**, remainder **${r}** (the remainder is less than $${b}$ ✓).`, `Bölüm **${g(q)}**, kalan **${r}** (kalan $${b}$’den küçük ✓).`));
  steps.push(tl(`Check: $${b} \\times ${g(q)} + ${r} = ${g(b * q)} + ${r} = ${g(a)}$ ✓`, `Kontrol: $${b} \\times ${g(q)} + ${r} = ${g(b * q)} + ${r} = ${g(a)}$ ✓`));
  const rationale = tl('Division with remainder: $a = b \\times q + r$ with $0 \\le r < b$. In long division, each step asks how many whole times the divisor fits, writes that digit, and carries what is left to the next digit.', 'Kalanlı bölme: $a = b \\times q + r$ ve $0 \\le r < b$. Uzun bölmede her adımda bölenin kaç tam kez sığdığı sorulur, o rakam yazılır, artan kısım bir sonraki rakama taşınır.');
  const mode = rng.int(0, 2);
  if (mode === 0) {
    return { prompt: tl(`Divide with remainder: $${g(a)} \\div ${b}$. What is the **remainder**?`, `Kalanlı böl: $${g(a)} \\div ${b}$. **Kalan** kaçtır?`), answer: exact(r), solution: steps, rationale };
  }
  if (mode === 1) {
    return { prompt: tl(`Divide with remainder: $${g(a)} \\div ${b}$. What is the **quotient** (the whole-number part)?`, `Kalanlı böl: $${g(a)} \\div ${b}$. **Bölüm** (tam kısım) kaçtır?`), answer: exact(q), solution: steps, rationale };
  }
  const fmt = (x: number, y: number) => tl(`${g(x).replace(/\\,/g, ' ')} remainder ${y}`, `${g(x).replace(/\\,/g, ' ')} kalan ${y}`);
  const correct = fmt(q, r);
  const pool = [fmt(q, (r + 1) % b || b - 1), fmt(q + 1, r), fmt(q - 1, r), fmt(q, Math.max(0, r - 1)), fmt(q + 1, Math.max(0, r - b + 1) || 1)].filter((x) => x !== correct);
  const others = rng.shuffle([...new Set(pool)]).slice(0, 3);
  const list = rng.shuffle([correct, ...others]);
  return { prompt: tl(`Divide with remainder: $${g(a)} \\div ${b} = \\,?$`, `Kalanlı böl: $${g(a)} \\div ${b} = \\,?$`), answer: { kind: 'choice', choices: list, correct: list.indexOf(correct) }, solution: steps, rationale };
}

// ───────── 1 Jan 2027: 3-digit × 3-digit, square roots, the fraction table ─────────

const three = (rng: Rng) => { let v; do v = rng.int(101, 999); while (v % 10 === 0); return v; };
export function mul3Q(rng: Rng): ArithQ {
  const a = three(rng), b = three(rng), r = a * b;
  const parts = [Math.floor(b / 100) * 100, Math.floor((b % 100) / 10) * 10, b % 10].filter(Boolean);
  const cc = crissCross(a, b);
  const steps = [
    tl(`Split $${g(b)} = ${parts.map(g).join(' + ')}$ and multiply each part:`, `$${g(b)} = ${parts.map(g).join(' + ')}$ diye böl ve her parçayla çarp:`),
    ...parts.map((p) => `$${g(a)} \\times ${g(p)} = ${g(a * p)}$`),
    tl(`Add: $${parts.map((p) => g(a * p)).join(' + ')} = ${g(r)}$`, `Topla: $${parts.map((p) => g(a * p)).join(' + ')} = ${g(r)}$`),
    tl('Faster once practised — criss-cross, from the right:', 'Alıştıkça daha hızlı — çapraz çarpım, sağdan:'),
    ...cc.steps.map((st) => {
      const ex = `${st.terms.map(([x, y]) => `${x}\\cdot${y}`).join(' + ')}${st.carryIn ? ` + ${st.carryIn}` : ''} = ${st.tot}`;
      return tl(`Column ${st.i + 1}: $${ex}$ → write **${st.write}**${st.carryOut ? `, carry ${st.carryOut}` : ''}`, `${st.i + 1}. sütun: $${ex}$ → **${st.write}** yaz${st.carryOut ? `, ${st.carryOut} elde` : ''}`);
    }),
  ];
  return {
    prompt: tl(`Multiply: $${g(a)} \\times ${g(b)} = \\,?$`, `Çarp: $${g(a)} \\times ${g(b)} = \\,?$`), answer: exact(r), solution: steps,
    rationale: tl('Criss-cross: column 1 is ones × ones, column 2 the two crosses tens×ones, column 3 the three products whose places add to hundreds, and so on; carry as in addition.', 'Çapraz çarpım: 1. sütun birler × birler, 2. sütun onlar×birler çaprazları, 3. sütun basamakları toplamı yüzlere denk gelen üç çarpım, böyle devam; toplamadaki gibi elde taşı.'),
  };
}

export function sqrtQ(rng: Rng, level: number): ArithQ {
  let x; do x = rng.int(level >= 4 ? 32 : 11, level >= 4 ? 316 : level >= 2 ? 199 : 99); while (x % 10 === 0);
  const N = x * x, st = sqrtSteps(N), big = N > st.midSq;
  const steps = [
    tl(`Cover the last two digits: **${g(st.head)}**. The largest square not above it is $${st.t}^2 = ${st.t * st.t}$ → the root starts with **${st.t}**.`, `Son iki rakamı kapat: **${g(st.head)}**. Bunu geçmeyen en büyük kare $${st.t}^2 = ${st.t * st.t}$ → kök **${st.t}** ile başlar.`),
    tl(`$${g(N)}$ ends in ${N % 10}, so the root ends in ${ROOT_ENDINGS[N % 10].join(' or ')}: candidates ${st.cands.join(', ')}.`, `$${g(N)}$ ${N % 10} ile bitiyor, kök ${ROOT_ENDINGS[N % 10].join(' veya ')} ile biter: adaylar ${st.cands.join(', ')}.`),
    st.cands.length > 1
      ? tl(`$${st.mid}^2 = ${g(st.midSq)}$; $${g(N)}$ is ${big ? 'bigger' : 'smaller'} → take the ${big ? 'larger' : 'smaller'} one: **${x}**.`, `$${st.mid}^2 = ${g(st.midSq)}$; $${g(N)}$ ${big ? 'daha büyük' : 'daha küçük'} → ${big ? 'büyük' : 'küçük'} adayı al: **${x}**.`)
      : tl(`Only one candidate: **${x}**.`, `Tek aday: **${x}**.`),
    tl(`Check: $${x}^2 = ${g(N)}$ ✓`, `Kontrol: $${x}^2 = ${g(N)}$ ✓`),
  ];
  return {
    prompt: tl(`Find the square root: $\\sqrt{${g(N)}} = \\,?$`, `Karekökü bul: $\\sqrt{${g(N)}} = \\,?$`), answer: exact(x), solution: steps,
    rationale: tl('A square’s last digit fixes the root’s last digit up to two choices (1↔1/9, 4↔2/8, 5↔5, 6↔4/6, 9↔3/7, 0↔0); the square of the number ending in 5 between them decides.', 'Bir karenin son rakamı kökün son rakamını iki seçeneğe indirir (1↔1/9, 4↔2/8, 5↔5, 6↔4/6, 9↔3/7, 0↔0); aradaki 5 ile biten sayının karesi hangisi olduğunu söyler.'),
  };
}

export function fracQ(rng: Rng): ArithQ {
  const { n, d } = rng.pick(FRACTION_FACTS);
  const e = expand(n, d);
  if (rng.bool(0.3)) {
    const opts = new Set<string>([`${n}/${d}`]);
    while (opts.size < 4) { const f = rng.pick(FRACTION_FACTS); opts.add(`${f.n}/${f.d}`); }
    const choices = [...opts].sort(() => rng.next() - 0.5);
    return {
      prompt: tl(`Which fraction is $${decTex(n, d)}$?`, `$${decTex(n, d)}$ hangi kesirdir?`),
      answer: { kind: 'choice', choices, correct: choices.indexOf(`${n}/${d}`) },
      solution: [`$${decTex(n, d)} = \\tfrac{${n}}{${d}}$`],
      rationale: tl('From the fraction table (Properties & tricks explains how to rebuild it).', 'Kesir tablosundan (Özellikler ve trickler nasıl yeniden kurulacağını anlatır).'),
    };
  }
  return {
    prompt: tl(`Write $\\tfrac{${n}}{${d}}$ as a decimal${e.rep ? ' (4 decimal places)' : ''}.`, `$\\tfrac{${n}}{${d}}$ kesrini ondalık yaz${e.rep ? ' (4 ondalık basamak)' : ''}.`),
    answer: e.rep ? { kind: 'num', value: +(n / d).toFixed(4), tol: 0.00006 } : exact(n / d),
    solution: [`$\\tfrac{${n}}{${d}} = ${decTex(n, d)}$ (${decText(n, d)})`, tl(`As a percent: ${+(100 * n / d).toFixed(2)}%`, `Yüzde olarak: %${+(100 * n / d).toFixed(2)}`)],
    rationale: e.rep ? tl('The denominator has a prime factor other than 2 and 5, so the decimal repeats.', 'Paydada 2 ve 5 dışında bir asal çarpan var, bu yüzden ondalık devreder.') : tl('The denominator is built only from 2s and 5s, so the decimal ends.', 'Payda yalnızca 2 ve 5’lerden oluşuyor, bu yüzden ondalık biter.'),
  };
}
