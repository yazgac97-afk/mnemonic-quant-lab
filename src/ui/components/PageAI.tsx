/**
 * AI on every Synapse module page (1 Jan 2027), like the lesson buttons in Alea: explain this page, show it with an
 * example, quiz me, find a memory hook. The page's own visible text (without the menu, the module strip and these
 * buttons) goes to the assistant panel as material, at most 6000 characters; nothing is sent until a button is
 * pressed, and only through the assistant panel (the user's own Anthropic key, api.anthropic.com).
 */
import { L, useT } from '../../i18n';
import { askAssistant } from './aiBus';
import type { AiMode } from '../../ai/client';

/** the visible text of the current page, without navigation, buttons, inputs and the AI panel */
export function pageText(max = 6000): string {
  const root = document.querySelector('.content');
  if (!root) return '';
  const c = root.cloneNode(true) as HTMLElement;
  c.querySelectorAll('.mstrip, .mfoot, .page-ai, button, input, textarea, select, script, style, svg, .katex-html, [aria-hidden="true"]').forEach((e) => e.remove());
  const text = (c.innerText || c.textContent || '').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim();
  return text.slice(0, max);
}

const ACTIONS: { id: string; label: L; ask: L; mode?: AiMode }[] = [
  { id: 'explain', label: L('Explain this page', 'Bu sayfayı sade anlat'), ask: L('Explain what this page teaches in plain words: the key idea first, then why it works, then one short worked example.', 'Bu sayfanın öğrettiğini sade dille anlat: önce ana fikir, sonra neden işe yaradığı, sonra kısa bir çözümlü örnek.'), mode: 'tutor' },
  { id: 'example', label: L('Show an example', 'Bir örnekle göster'), ask: L('Give me one fresh, concrete example of this page’s method, solved step by step.', 'Bu sayfadaki yöntem için yeni ve somut bir örnek ver, adım adım çöz.'), mode: 'tutor' },
  { id: 'quiz', label: L('Quiz me (3 questions)', 'Beni sına (3 soru)'), ask: L('Quiz me on this page: ask 3 short questions one at a time, wait for my answer, then say if it is right and why.', 'Bu sayfadan beni sına: 3 kısa soruyu tek tek sor, cevabımı bekle, sonra doğru mu ve neden söyle.'), mode: 'socratic' },
  { id: 'memory', label: L('Find a memory hook', 'Hafıza tekniği bul'), ask: L('Give me a vivid image, story or memory-palace placement to remember the main point of this page.', 'Bu sayfanın ana noktasını hatırlamak için canlı bir imge, hikâye ya da hafıza sarayı yerleşimi ver.'), mode: 'memory' },
];

export function PageAI({ title }: { title: string }) {
  const t = useT();
  const ask = (a: (typeof ACTIONS)[number]) => {
    const body = pageText();
    askAssistant({ prompt: t(a.ask), context: `Page: ${title}\n\n${body}`, contextLabel: title, mode: a.mode, send: true });
  };
  return (
    <div className="page-ai" role="group" aria-label={t(L('Ask the AI about this page', 'Bu sayfayı YZ’ye sor'))}>
      {ACTIONS.map((a) => <button key={a.id} className="btn sm bk-ai" onClick={() => ask(a)}>✦ {t(a.label)}</button>)}
    </div>
  );
}
