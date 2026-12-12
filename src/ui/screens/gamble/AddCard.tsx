/**
 * "Add to cards" from a missed question: suggests a one-idea front and a short back, the learner edits and previews,
 * then saves it as a user card (AppState.userCards, schedule in memCards). The card keeps a link to its mistake;
 * if a card from the same question already exists, the button offers to open it instead.
 */
import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { L, useT } from '../../../i18n';
import { setState, useAppState, type UserCard } from '../../../core/store';
import { gAnswerText, TOPIC_BY_ID, type GQ } from '../../../engines/gamble/questions';
import { Markdown } from '../../components/Markdown';

const firstSentence = (md: string) => {
  const s = md.replace(/\s+/g, ' ').trim();
  const cut = s.search(/[?.](\s|$)/);
  return (cut > 20 ? s.slice(0, cut + 1) : s).slice(0, 220);
};

export const cardIdFor = (q: GQ) => `uc-${q.id}`;

export function suggestCard(q: GQ): { front: string; back: string } {
  const step = q.solution[q.solution.length - 1] ?? '';
  return { front: firstSentence(q.prompt), back: `**${gAnswerText(q)}**\n\n${step}` };
}

export function AddCardButton({ q }: { q: GQ; given?: string }) {
  const t = useT();
  const existing = useAppState((s) => s.userCards?.find((c) => c.id === cardIdFor(q)));
  const mistakeId = useAppState((s) => s.mistakes.find((m) => m.gen === `gamble:${q.topic}` && m.seed != null && `${q.topic}-${m.seed}` === q.id)?.id);
  const [edit, setEdit] = useState<null | { front: string; back: string }>(null);
  const [saved, setSaved] = useState(false);
  if (existing) return <a className="btn sm" href="#/basics/cards/mine">{t(L('Open the existing card', 'Mevcut kartı aç'))}</a>;
  if (saved) return <span className="small" style={{ color: 'var(--status-positive)' }}><Check size={14} /> {t(L('Saved to My cards', 'Kartlarım’a kaydedildi'))}</span>;
  if (!edit) return <button className="btn sm" onClick={() => setEdit(suggestCard(q))}><Plus size={14} />{t(L('Add to cards', 'Karta ekle'))}</button>;
  const save = () => {
    const card: UserCard = { id: cardIdFor(q), front: edit.front.trim(), back: edit.back.trim(), lesson: `gamble:${q.topic}`, createdAt: Date.now(), mistakeId, source: 'user' };
    setState((s) => { s.userCards = [...(s.userCards ?? []).filter((c) => c.id !== card.id), card]; }, { durable: true });
    setSaved(true);
  };
  return <CardEditor value={edit} onChange={setEdit} onSave={save} onCancel={() => setEdit(null)} hint={TOPIC_BY_ID[q.topic] ? L(TOPIC_BY_ID[q.topic].en, TOPIC_BY_ID[q.topic].tr) : undefined} />;
}

export function CardEditor({ value, onChange, onSave, onCancel, hint }: { value: { front: string; back: string }; onChange: (v: { front: string; back: string }) => void; onSave: () => void; onCancel: () => void; hint?: L }) {
  const t = useT();
  const ok = value.front.trim().length > 0 && value.back.trim().length > 0;
  return (
    <div className="panel tight col card-editor" style={{ gap: 8 }}>
      {hint && <div className="small muted">{t(hint)}</div>}
      <label className="col" style={{ gap: 4 }}><span className="small">{t(L('Front — one question', 'Ön yüz — tek soru'))}</span>
        <textarea className="input" rows={2} value={value.front} onChange={(e) => onChange({ ...value, front: e.target.value })} /></label>
      <label className="col" style={{ gap: 4 }}><span className="small">{t(L('Back — short answer, condition, example', 'Arka yüz — kısa cevap, koşul, örnek'))}</span>
        <textarea className="input" rows={3} value={value.back} onChange={(e) => onChange({ ...value, back: e.target.value })} /></label>
      <div className="small muted">{t(L('Preview', 'Önizleme'))}</div>
      <div className="card-preview"><div><Markdown text={value.front || '…'} /></div><div><Markdown text={value.back || '…'} /></div></div>
      <div className="row gap-s">
        <button className="btn sm" onClick={onCancel}><X size={14} />{t(L('Cancel', 'Vazgeç'))}</button>
        <button className="btn sm primary" disabled={!ok} onClick={onSave}><Check size={14} />{t(L('Save card', 'Kartı kaydet'))}</button>
      </div>
    </div>
  );
}
