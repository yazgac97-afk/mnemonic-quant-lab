/**
 * Show maths as maths. Generated questions and answers are plain strings such as
 * "5/9 + 7/8", "25^(3/2)", "√3,025", "ln(133/125)" or "18472/54145 (≈ 0.3412)". MathText turns
 * the mathematical runs inside such a string into typeset math (fractions, powers, roots), leaves
 * ordinary words alone, and passes strings that already contain $…$ LaTeX straight to the renderer.
 */
import { MdInline } from './components/Markdown';

// a run of "maths characters": digits, operators, brackets, powers, roots, ln/e^
const RUN = /(?:ln|e(?=\^)|[-−](?=[0-9(√])|[0-9√(])(?:[0-9.,\s+\-−×÷·*=≈≥≤<>()^√/]|ln|e(?=\^))*[0-9)]/g;

const num = (s: string) => s.replace(/(\d),(?=\d{3}\b)/g, '$1{,}');

/** Convert one maths run to LaTeX (only called when it has a fraction, power or root). */
function toTex(run: string, big = false): string {
  let s = run.trim();
  // roots: √(x) and √123
  s = s.replace(/√\(([^()]+)\)/g, '\\sqrt{$1}').replace(/√([0-9.,]+)/g, '\\sqrt{$1}');
  // powers: x^(y) and x^y
  s = s.replace(/\^\(([^()]+)\)/g, '^{$1}').replace(/\^(-?[0-9.]+)/g, '^{$1}');
  // fractions between numbers or bracketed groups: a/b, (a)/(b)
  for (let i = 0; i < 3; i++) {
    s = s.replace(/(\([^()]+\)|[0-9][0-9.,]*)\s*\/\s*(\([^()]+\)|[0-9][0-9.,]*)/g, (_, a: string, b: string) => `\\${big ? 'dfrac' : 'frac'}{${a.replace(/^\((.*)\)$/, '$1')}}{${b.replace(/^\((.*)\)$/, '$1')}}`);
  }
  s = s.replace(/\bln\(/g, '\\ln(').replace(/×/g, '\\times ').replace(/÷/g, '\\div ').replace(/·/g, '\\cdot ').replace(/−/g, '-').replace(/≈/g, '\\approx ').replace(/≥/g, '\\ge ').replace(/≤/g, '\\le ');
  return num(s);
}

/** Plain string → string with $…$ around the maths runs (unchanged when there is nothing to typeset). */
export function autoMath(text: string, big = false): string {
  if (!text || text.includes('$')) return text;
  return text.replace(RUN, (run) => {
    const lead = run.match(/^\s*/)![0];
    const trail = run.match(/\s*$/)![0];
    const core = run.trim();
    // only typeset real maths: a fraction between numbers, a power, a root or ln
    if (!/\d\s*\/\s*[\d(]|\)\s*\/|\^|√|\bln\(/.test(core)) return run;
    return `${lead}$${toTex(core, big)}$${trail}`;
  });
}

/** Render text with its maths typeset (inline; use for prompts, answers, choices, labels). */
/** `big`: a question prompt — fractions at full size. */
export function MathText({ text, big = false }: { text: string; big?: boolean }) {
  if (!text) return null;
  const s = text.includes('$') ? text : autoMath(text, big);
  return s.includes('$') ? <MdInline text={s} /> : <>{text}</>;
}
