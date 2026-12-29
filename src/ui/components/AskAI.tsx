/**
 * "Ask the AI about this question". Sends the question, the engine's worked solution and the rationale as
 * material, so the tutor explains *this* problem. Since 29 Dec 2026 the conversation happens in the assistant
 * panel (one history, one look); this card only starts it. Numbers in the answer must come from the engine
 * ([[calc:]] tags); nothing is fabricated client-side. What is sent can be viewed. Without a key or a network the
 * card shows clearly labelled "Local explanations": the engine's own worked solution (never dressed up as AI).
 */
import { useExamLocked } from '../../core/examLock';
import { useEffect, useRef, useState } from 'react';
import { aiConfigured } from '../../ai/client';
import { L, useT } from '../../i18n';
import { Markdown } from './Markdown';
import { askAssistant, openAssistant } from './aiBus';

/** Turn the plain-text context ("Question: … Worked solution: … Rationale: …") into a readable local explanation. */
export function localExplanation(context: string): string {
  return context
    .replace(/^Question:\s*/m, '**Question / Soru**\n\n')
    .replace(/^Student answer:/m, '**Your answer / Senin cevabın:**')
    .replace(/^My \(wrong\) answer:/m, '**Your answer / Senin cevabın:**')
    .replace(/^Correct answer:/m, '**Correct answer / Doğru cevap:**')
    .replace(/^Worked solution:\s*/m, '\n**Worked solution / Çözüm adımları**\n\n')
    .replace(/^Rationale:/m, '\n**Why / Neden:**');
}

/** a short name for the attached material, shown in the panel ("Sent: “Çift sıfırlı çarkta…”") */
export function contextLabel(context: string): string {
  const first = context.replace(/^(Question|Soru|Lesson|Ders|Formula|Formül|Topic|Konu)\s*:\s*/i, '').split('\n').find((x) => x.trim()) ?? '';
  const clean = first.replace(/[*_#$\\{}]/g, '').trim();
  return clean ? `“${clean.length > 42 ? `${clean.slice(0, 42)}…` : clean}”` : 'exercise';
}

/** Closed during a running test (opens again after the answers are submitted). */
export function AskAI(props: { context: string; suggestions?: string[]; local?: string; autoAsk?: string }) {
  const t = useT();
  if (useExamLocked()) return <div className="small faint">{t(L('AI help opens after you submit the test.', 'YZ yardımı testi teslim edince açılır.'))}</div>;
  return <AskAIInner {...props} />;
}
/**
 * 29 Dec 2026: no second chat inside the page — questions go to the assistant panel (one history), with this
 * exercise attached as material. Without a key or a network the app's own worked solution is shown here,
 * clearly labelled as not an AI reply.
 */
function AskAIInner({ context, suggestions = [], local, autoAsk }: { context: string; suggestions?: string[]; local?: string; autoAsk?: string }) {
  const t = useT();
  const [draft, setDraft] = useState('');
  const [showCtx, setShowCtx] = useState(false);
  const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  const ready = aiConfigured() && online;
  const label = contextLabel(context);
  const ask = (q: string) => { const x = q.trim(); if (!x) return; askAssistant({ prompt: x, context, contextLabel: label, send: true }); setDraft(''); };
  // buttons like "Explain the intuition" ask at once (once per exercise)
  const asked = useRef('');
  useEffect(() => {
    if (!autoAsk || !ready || asked.current === `${context}|${autoAsk}`) return;
    asked.current = `${context}|${autoAsk}`;
    ask(autoAsk);
  }, [autoAsk, context, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const ctxView = (
    <div className="ai-ctx">
      <button className="btn sm ghost" aria-expanded={showCtx} onClick={() => setShowCtx(!showCtx)}>{showCtx ? t(L('Hide what is sent', 'Gönderileni gizle')) : t(L('What is sent', 'Ne gönderilir'))}</button>
      {showCtx && <pre className="ai-ctx-pre">{context}</pre>}
    </div>
  );

  if (!ready) {
    return (
      <div className="panel tight col gap-s ai-local">
        <div className="small"><span className="tag">{t(L('Local explanation', 'Yerel açıklama'))}</span> {!online ? t(L('No network connection.', 'Ağ bağlantısı yok.')) : t(L('No Anthropic API key on this device.', 'Bu cihazda Anthropic API anahtarı yok.'))} {t(L('This is the app’s own worked solution, not an AI reply.', 'Bu, uygulamanın kendi çözümüdür; YZ yanıtı değildir.'))}</div>
        <Markdown text={local ?? localExplanation(context)} />
        {online && <button className="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => openAssistant()}>{t(L('Add the key in the AI panel', 'Anahtarı YZ panelinden ekle'))}</button>}
        {ctxView}
      </div>
    );
  }
  return (
    <div className="panel tight col gap-s askai-card">
      <div className="small muted">✦ {t(L('Ask about this — the answer opens in the AI panel, with this exercise attached.', 'Bununla ilgili sor — cevap YZ panelinde açılır, bu alıştırma da gönderilir.'))}</div>
      {suggestions.length > 0 && (
        <div className="row wrap gap-s">
          {suggestions.slice(0, 3).map((x) => <button key={x} className="btn ghost small" onClick={() => ask(x)}>{x}</button>)}
        </div>
      )}
      <div className="row gap-s">
        <input className="input" style={{ flex: 1 }} aria-label={t(L('Your question', 'Sorunuz'))} value={draft} placeholder={t(L('Your question…', 'Sorunuz…'))} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') ask(draft); }} />
        <button className="btn primary" disabled={!draft.trim()} onClick={() => ask(draft)}>{t(L('Ask', 'Sor'))}</button>
      </div>
      {ctxView}
    </div>
  );
}
