/**
 * "Ask the AI about this question" panel. Sends the question, the engine's worked solution and the
 * rationale as context, so the tutor explains *this* problem. Numbers in the answer must come from the
 * engine (the server-side tutor prompt enforces [[calc:]] tags); nothing is fabricated client-side.
 *
 * The exact context is viewable before sending. Without a key or a network the panel switches to clearly
 * labelled "Local explanations": the engine's own worked solution and rationale (never dressed up as an AI reply).
 * Pending requests can be cancelled; failed ones can be retried.
 */
import { useExamLocked } from '../../core/examLock';
import { useEffect, useRef, useState } from 'react';
import { askAI, aiConfigured, type ChatMsg } from '../../ai/client';
import { L, useT } from '../../i18n';
import { formatAiText } from '../../ai/format';
import { NoteActions } from './NoteActions';
import { Markdown } from './Markdown';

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

/** Closed during a running test (opens again after the answers are submitted). */
export function AskAI(props: { context: string; suggestions?: string[]; local?: string; autoAsk?: string }) {
  const t = useT();
  if (useExamLocked()) return <div className="small faint">{t(L('AI help opens after you submit the test.', 'YZ yardımı testi teslim edince açılır.'))}</div>;
  return <AskAIInner {...props} />;
}
function AskAIInner({ context, suggestions = [], local, autoAsk }: { context: string; suggestions?: string[]; local?: string; autoAsk?: string }) {
  const t = useT();
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [showCtx, setShowCtx] = useState(false);
  const [lastQ, setLastQ] = useState('');
  const token = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const [live, setLive] = useState('');
  const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  const ready = aiConfigured() && online;
  // a reply belongs to its own question: a new question drops any answer still on its way
  useEffect(() => { abort.current?.abort(); token.current++; setMsgs([]); setLive(''); setBusy(false); setErr(''); setDraft(''); }, [context]);

  const send = async (text: string, base = msgs) => {
    const q = text.trim();
    if (!q || busy) return;
    const first: ChatMsg = { role: 'user', content: `Here is the exercise I am studying, with its verified worked solution.\n\n${context}\n\n---\nMy question: ${q}` };
    const next: ChatMsg[] = base.length ? [...base, { role: 'user', content: q }] : [first];
    const my = ++token.current;
    setMsgs(next); setDraft(''); setBusy(true); setErr(''); setLastQ(q); setLive('');
    const ac = new AbortController(); abort.current = ac;
    try {
      // streamed like Marginalia: the answer appears as it is written
      const reply = await askAI('tutor', next, { includeRecentSessions: false, signal: ac.signal, onDelta: (x) => { if (my === token.current) setLive(x); } });
      if (my !== token.current) return; // cancelled
      setMsgs([...next, { role: 'assistant', content: reply }]);
    } catch (e) {
      if (my !== token.current) return;
      setErr(e instanceof Error ? e.message : String(e));
      setMsgs(base); // keep the conversation as it was; the question can be retried
      setDraft(q);
    } finally { if (my === token.current) { setBusy(false); setLive(''); } }
  };
  // 28 Dec 2026: buttons like "Explain the intuition" ask at once when the panel opens (they used to wait for a click)
  const asked = useRef('');
  useEffect(() => {
    if (!autoAsk || !ready || asked.current === `${context}|${autoAsk}`) return;
    asked.current = `${context}|${autoAsk}`;
    const id = setTimeout(() => void send(autoAsk, []), 0);
    return () => clearTimeout(id);
  }, [autoAsk, context, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const cancel = () => { abort.current?.abort(); token.current++; setBusy(false); setLive(''); setMsgs((m) => (m.length && m[m.length - 1].role === 'user' ? m.slice(0, -1) : m)); setDraft(lastQ); };

  const ctxView = (
    <div className="ai-ctx">
      <button className="btn sm ghost" aria-expanded={showCtx} onClick={() => setShowCtx(!showCtx)}>{showCtx ? t(L('Hide context', 'Bağlamı gizle')) : t(L('View context', 'Bağlamı gör'))}</button>
      {showCtx && <pre className="ai-ctx-pre">{context}</pre>}
    </div>
  );

  if (!ready) {
    return (
      <div className="panel tight col gap-s ai-local">
        <div className="small"><span className="tag">{t(L('Local explanation', 'Yerel açıklama'))}</span> {!online ? t(L('No network connection.', 'Ağ bağlantısı yok.')) : t(L('No Anthropic API key on this device (Settings → AI).', 'Bu cihazda Anthropic API anahtarı yok (Ayarlar → YZ).'))} {t(L('This is the app’s own worked solution, not an AI reply.', 'Bu, uygulamanın kendi çözümüdür; YZ yanıtı değildir.'))}</div>
        <Markdown text={local ?? localExplanation(context)} />
        {ctxView}
      </div>
    );
  }
  const shown = msgs.map((m, i) => (i === 0 && m.role === 'user' ? { ...m, content: m.content.split('My question: ').pop() ?? m.content } : m));
  return (
    <div className="panel tight col gap-s">
      <div className="small muted">{t(L('Ask anything about this exact question — the tutor sees the question, the worked solution and the rationale.', 'Bu soruyla ilgili her şeyi sorun — eğitmen soruyu, çözümü ve gerekçeyi görür.'))}</div>
      {ctxView}
      {shown.map((m, i) => (
        <div key={i} className={`ai-msg ${m.role}`} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'stretch', maxWidth: '100%' }}>
          {m.role === 'user' ? <div className="tag">{m.content}</div> : <Markdown text={m.role === 'assistant' ? formatAiText(m.content) : m.content} />}
          {m.role === 'assistant' && <div className="cp-acts" style={{ marginTop: 4 }}><NoteActions text={formatAiText(m.content)} question={[...shown.slice(0, i)].reverse().find((x) => x.role === 'user')?.content} source="tutor" /></div>}
        </div>
      ))}
      {busy && live && <div className="ai-msg assistant"><Markdown text={formatAiText(live)} /></div>}
      {busy && <div className="row gap-s small muted">{live ? '' : t(L('Thinking…', 'Düşünüyor…'))}<button className="btn sm ghost" onClick={cancel}>{t(L('Cancel', 'İptal'))}</button></div>}
      {err && (
        <div className="col gap-s">
          <div className="small" style={{ color: 'var(--red)' }}>{err}</div>
          <div className="row gap-s"><button className="btn sm" onClick={() => send(lastQ)}>{t(L('Try again', 'Tekrar dene'))}</button></div>
          <details className="small"><summary>{t(L('Local explanation meanwhile', 'Bu arada yerel açıklama'))}</summary><Markdown text={local ?? localExplanation(context)} /></details>
        </div>
      )}
      {!busy && msgs.length > 0 && msgs[msgs.length - 1].role === 'assistant' && (
        <div className="row wrap gap-s">
          {[L('Shorter', 'Daha kısa'), L('More detail', 'Daha detaylı'), L('What is the intuition?', 'Sezgisi ne?'), L('Give a numerical example', 'Sayısal bir örnek ver')].map((f) => (
            <button key={f.en} className="btn ghost small" onClick={() => send(t(f))}>{t(f)}</button>
          ))}
        </div>
      )}
      {!msgs.length && suggestions.length > 0 && (
        <div className="row wrap gap-s">
          {suggestions.slice(0, 3).map((s) => <button key={s} className="btn ghost small" onClick={() => send(s)}>{s}</button>)}
        </div>
      )}
      <div className="row gap-s">
        <input className="input" style={{ flex: 1 }} aria-label={t(L('Your question', 'Sorunuz'))} value={draft} placeholder={t(L('Your question…', 'Sorunuz…'))} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') send(draft); }} />
        <button className="btn primary" disabled={busy || !draft.trim()} onClick={() => send(draft)}>{t(L('Send', 'Gönder'))}</button>
      </div>
    </div>
  );
}
