/** Under an AI answer: save it to the notebook (as a method or as important) and copy it for OneNote. */
import { useState } from 'react';
import { BookmarkPlus, ClipboardCopy, Check } from 'lucide-react';
import { L, useT } from '../../i18n';
import { addNote, noteTitle, type NoteTag } from '../../core/notes';
import { copyForOneNote } from './clipNote';

export function NoteActions({ text, question, source, className = 'cp-act' }: { text: string; question?: string; source?: string; className?: string }) {
  const t = useT();
  const [pick, setPick] = useState(false);
  const [saved, setSaved] = useState<NoteTag | null>(null);
  const [copied, setCopied] = useState(false);
  const save = (tag: NoteTag) => { addNote(text, [tag], question ? noteTitle(question) : undefined, source); setSaved(tag); setPick(false); };
  return (
    <>
      {saved ? (
        <span className={`${className} saved`}><Check size={13} />{t(saved === 'method' ? L('Saved to Methods', 'Yöntemlere kaydedildi') : L('Saved as important', 'Önemli olarak kaydedildi'))}</span>
      ) : pick ? (
        <>
          <button className={className} onClick={() => save('method')}>{t(L('As a method', 'Yöntem olarak'))}</button>
          <button className={className} onClick={() => save('important')}>{t(L('As important', 'Önemli olarak'))}</button>
          <button className={className} onClick={() => setPick(false)} aria-label={t(L('Cancel', 'Vazgeç'))}>×</button>
        </>
      ) : (
        <button className={className} onClick={() => setPick(true)} title={t(L('Keep it in the notebook', 'Deftere kaydet'))}><BookmarkPlus size={13} />{t(L('Save to notebook', 'Deftere kaydet'))}</button>
      )}
      <button className={className} onClick={() => { void copyForOneNote(question ? noteTitle(question) : noteTitle(text), text).then((ok) => { setCopied(ok); setTimeout(() => setCopied(false), 1600); }); }} title={t(L('Formatted copy: paste into OneNote or Word', 'Biçimli kopya: OneNote ya da Word’e yapıştır'))}>
        {copied ? <Check size={13} /> : <ClipboardCopy size={13} />}{t(copied ? L('Copied', 'Kopyalandı') : L('Copy for OneNote', 'OneNote için kopyala'))}
      </button>
    </>
  );
}
