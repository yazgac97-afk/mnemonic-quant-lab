/**
 * "What you must know" sheet (28 Dec 2026): tricks, mental formulas, formulas, worked examples, common mistakes —
 * fixed content with every number computed by the engine. Save to the notebook or copy for OneNote (real equations).
 */
import { useEffect, useMemo, useRef } from 'react';
import { Layers, Check } from 'lucide-react';
import { setState, useAppState } from '../../core/store';
import { fitMath } from './fitMath';
import { Printer } from 'lucide-react';
import { L, Lf, useLang, useT } from '../../i18n';
import { Markdown } from './Markdown';
import { NoteActions } from './NoteActions';
import { sheetById, engineExamples } from '../../data/sheets';
import { fill } from '../../data/sheets/fill';
import { localTex } from '../../data/sheets/texlang';
import type { Sheet, SheetExample } from '../../data/sheets/types';

const SEC = {
  tricks: L('Tricks', 'Trickler'),
  mental: L('Mental formulas', 'Zihinden formüller'),
  formulas: L('Formulas to know', 'Bilinmesi gereken formüller'),
  examples: L('Worked examples', 'Çözümlü örnekler'),
  mistakes: L('Common mistakes', 'Sık yapılan hatalar'),
};

/**
 * Flash cards from a sheet (31 Dec 2026): every mental formula, formula and worked example becomes a memory card
 * in the reader's language (My cards; they come back in Today with spaced repetition). Ids are stable, so adding
 * twice adds nothing new.
 */
export function sheetCards(sh: Sheet, lang: 'en' | 'tr', title: string, extra: SheetExample[] = []) {
  const tl = (x: { en: string; tr: string }) => fill(x[lang]);
  const id = (k: string) => `uc-sheet-${sh.id}-${k}-${lang}`;
  return [
    ...sh.mental.map((f, i) => ({ id: id(`m${i}`), front: `${tl(f.what)}\n\n_${lang === 'tr' ? 'Zihinden formülü söyle.' : 'Say the mental formula.'}_`, back: `$${fill(localTex(f.tex, lang))}$` })),
    ...sh.formulas.map((f, i) => ({ id: id(`f${i}`), front: `${tl(f.what)}\n\n_${lang === 'tr' ? 'Formülü yaz.' : 'Write the formula.'}_`, back: `$$${fill(localTex(f.tex, lang))}$$` })),
    ...[...sh.examples, ...extra.slice(0, 2)].map((e, i) => ({ id: id(`e${i}`), front: tl(e.q), back: `${e.steps.map((st, k) => `${k + 1}. ${tl(st)}`).join('\n')}\n\n**${lang === 'tr' ? 'Cevap' : 'Answer'}:** ${tl(e.answer)}` })),
  ].map((c) => ({ ...c, lesson: title }));
}

/** the whole sheet as Markdown (screen, notebook, OneNote) */
export function sheetMarkdown(sh: Sheet, lang: 'en' | 'tr', title: string, extra: SheetExample[] = []): string {
  const tl = (x: { en: string; tr: string }) => fill(x[lang]);
  const out: string[] = [`# ${title}`];
  out.push(`## ${SEC.tricks[lang]}`, ...sh.tricks.map((x) => `- ${tl(x)}`));
  out.push(`## ${SEC.mental[lang]}`, ...sh.mental.map((f) => `- $${fill(localTex(f.tex, lang))}$ — ${tl(f.what)}`));
  out.push(`## ${SEC.formulas[lang]}`, ...sh.formulas.flatMap((f) => [`$$${fill(localTex(f.tex, lang))}$$`, tl(f.what), '']));
  out.push(`## ${SEC.examples[lang]}`);
  [...sh.examples, ...extra].forEach((e, i) => {
    out.push(`**${i + 1}. ${tl(e.q)}**`, '', ...e.steps.map((s, k) => `${k + 1}. ${tl(s)}`), '', `**${lang === 'tr' ? 'Cevap' : 'Answer'}:** ${tl(e.answer)}`, '');
  });
  out.push(`## ${SEC.mistakes[lang]}`, ...sh.mistakes.map((x) => `- ${tl(x)}`));
  return out.join('\n');
}

export function SheetView({ sheetId, title }: { sheetId: string; title: string }) {
  const t = useT();
  const lang = useLang();
  const sh = sheetById(sheetId);
  const extra = useMemo(() => engineExamples(sheetId, lang), [sheetId, lang]);
  const md = useMemo(() => (sh ? sheetMarkdown(sh, lang, title, extra) : ''), [sh, lang, title, extra]);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const f = () => fitMath(box.current); const id = requestAnimationFrame(f); window.addEventListener('resize', f); return () => { cancelAnimationFrame(id); window.removeEventListener('resize', f); }; }, [md]);
  if (!sh) return <div className="panel muted">{t(L('This module has no sheet yet.', 'Bu modülün henüz kartı yok.'))}</div>;
  const tl = (x: { en: string; tr: string }) => fill(x[lang]);
  return (
    <div className="sheet" ref={box}>
      <div className="sheet-acts no-print">
        <NoteActions text={md} question={title} source="sheet" />
        <ToCards sh={sh} title={title} extra={extra} />
        <button className="cp-act" onClick={() => window.print()}><Printer size={13} />{t(L('Print', 'Yazdır'))}</button>
      </div>
      <section className="sheet-sec">
        <h2>{t(SEC.tricks)}</h2>
        <ul>{sh.tricks.map((x, i) => <li key={i}><Markdown text={tl(x)} /></li>)}</ul>
      </section>
      <section className="sheet-sec">
        <h2>{t(SEC.mental)}</h2>
        <div className="sheet-mental">{sh.mental.map((f, i) => (
          <div key={i} className="sheet-m"><Markdown text={`$${fill(localTex(f.tex, lang))}$`} /><span className="small muted"><Markdown text={tl(f.what)} /></span></div>
        ))}</div>
      </section>
      <section className="sheet-sec">
        <h2>{t(SEC.formulas)}</h2>
        {sh.formulas.map((f, i) => (
          <div key={i} className="sheet-f"><Markdown text={`$$${fill(localTex(f.tex, lang))}$$`} /><div className="small"><Markdown text={tl(f.what)} /></div></div>
        ))}
      </section>
      <section className="sheet-sec">
        <h2>{t(SEC.examples)}</h2>
        {[...sh.examples, ...extra].map((e, i) => (
          <div key={i} className="sheet-ex">
            <div className="sheet-q"><b>{i + 1}.</b> <Markdown text={tl(e.q)} /></div>
            <ol>{e.steps.map((s, k) => <li key={k}><Markdown text={tl(s)} /></li>)}</ol>
            <div className="sheet-a"><b>{t(L('Answer', 'Cevap'))}:</b> <Markdown text={tl(e.answer)} /></div>
            {i >= sh.examples.length && <div className="tiny muted">{t(L('Generated by the drill engine — numbers and steps are exact.', 'Alıştırma motorunun ürettiği örnek — sayılar ve adımlar kesindir.'))}</div>}
          </div>
        ))}
      </section>
      <section className="sheet-sec">
        <h2>{t(SEC.mistakes)}</h2>
        <ul>{sh.mistakes.map((x, i) => <li key={i}><Markdown text={tl(x)} /></li>)}</ul>
      </section>
    </div>
  );
}

/** "Add to my cards" for a sheet: formulas, mental formulas and examples become spaced-repetition cards */
function ToCards({ sh, title, extra }: { sh: Sheet; title: string; extra: SheetExample[] }) {
  const t = useT();
  const lang = useLang();
  const cards = useMemo(() => sheetCards(sh, lang, title, extra), [sh, lang, title, extra]);
  const have = useAppState((s) => (s.userCards ?? []).filter((c) => c.id.startsWith(`uc-sheet-${sh.id}-`) && c.id.endsWith(`-${lang}`)).length);
  const all = have >= cards.length;
  const add = () => setState((s) => {
    const now = Date.now();
    const known = new Set((s.userCards ?? []).map((c) => c.id));
    s.userCards = [...(s.userCards ?? []), ...cards.filter((c) => !known.has(c.id)).map((c) => ({ ...c, createdAt: now, source: 'user' as const }))];
  }, { durable: true });
  return (
    <button className={`cp-act${all ? ' on' : ''}`} onClick={add} disabled={all} title={t(L('Formulas and examples become memory cards; they come back in Today with spaced repetition.', 'Formüller ve örnekler hafıza kartı olur; Bugün sayfasında aralıklı tekrarla geri gelir.'))}>
      {all ? <Check size={13} /> : <Layers size={13} />}
      {all ? t(Lf('{0} cards in My cards', 'Kartlarım’da {0} kart', cards.length)) : t(Lf('Add to my cards ({0})', 'Kartlarıma ekle ({0})', cards.length - have))}
    </button>
  );
}
