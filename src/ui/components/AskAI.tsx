/**
 * "Ask the AI about this question" panel. Sends the question, the engine's worked solution and the
 * rationale as context, so the tutor explains *this* problem. Numbers in the answer must come from the
 * engine (the server-side tutor prompt enforces [[calc:]] tags); nothing is fabricated client-side.
 */
import { useState } from 'react';
import { askAI, aiConfigured, type ChatMsg } from '../../ai/client';
import { L, useT } from '../../i18n';
import { Markdown } from './Markdown';

export function AskAI({ context, suggestions = [] }: { context: string; suggestions?: string[] }) {
  const t = useT();
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const ready = aiConfigured();

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    const first: ChatMsg = { role: 'user', content: `Here is the exercise I am studying, with its verified worked solution.\n\n${context}\n\n---\nMy question: ${q}` };
    const next: ChatMsg[] = msgs.length ? [...msgs, { role: 'user', content: q }] : [first];
    setMsgs(next); setDraft(''); setBusy(true); setErr('');
    try {
      const reply = await askAI('tutor', next, { includeRecentSessions: false });
      setMsgs([...next, { role: 'assistant', content: reply }]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); }
  };

  if (!ready) {
    return (
      <div className="panel tight small muted">
        {t(L('The AI tutor needs your Anthropic API key (Settings → AI, or the “Ask AI” button). The worked solution and rationale above are always available offline.', 'Yapay zekâ eğitmeni için Anthropic API anahtarın gerekir (Ayarlar → YZ ya da “YZ’ye sor” düğmesi). Yukarıdaki çözüm ve gerekçe çevrimdışı da her zaman görünür.'))}
      </div>
    );
  }
  const shown = msgs.map((m, i) => (i === 0 && m.role === 'user' ? { ...m, content: m.content.split('My question: ').pop() ?? m.content } : m));
  return (
    <div className="panel tight col gap-s">
      <div className="small muted">{t(L('Ask anything about this exact question — the tutor sees the question, the worked solution and the rationale.', 'Bu soruyla ilgili her şeyi sorun — eğitmen soruyu, çözümü ve gerekçeyi görür.'))}</div>
      {shown.map((m, i) => (
        <div key={i} className={`ai-msg ${m.role}`} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'stretch', maxWidth: '100%' }}>
          {m.role === 'user' ? <div className="tag">{m.content}</div> : <Markdown text={m.content} />}
        </div>
      ))}
      {busy && <div className="small muted">{t(L('Thinking…', 'Düşünüyor…'))}</div>}
      {err && <div className="small" style={{ color: 'var(--red)' }}>{err}</div>}
      {!msgs.length && suggestions.length > 0 && (
        <div className="row wrap gap-s">
          {suggestions.map((s) => <button key={s} className="btn ghost small" onClick={() => send(s)}>{s}</button>)}
        </div>
      )}
      <div className="row gap-s">
        <input className="input" style={{ flex: 1 }} value={draft} placeholder={t(L('Your question…', 'Sorunuz…'))} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') send(draft); }} />
        <button className="btn primary" disabled={busy || !draft.trim()} onClick={() => send(draft)}>{t(L('Ask', 'Sor'))}</button>
      </div>
    </div>
  );
}
