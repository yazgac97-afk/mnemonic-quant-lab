/** Under an AI answer: save it to the notebook (as a method or as important) and copy it for OneNote. */
import { useState } from 'react';
import { BookmarkPlus, ClipboardCopy, Check } from 'lucide-react';
import { L, useT } from '../../i18n';
import { addNote, noteTitle, type NoteTag } from '../../core/notes';
import { copyForOneNote, getOneNoteMode, setOneNoteMode, type OneNoteMode } from './clipNote';

export function NoteActions({ text, question, source, className = 'cp-act' }: { text: string; question?: string; source?: string; className?: string }) {
  const t = useT();
  const [pick, setPick] = useState(false);
  const [saved, setSaved] = useState<NoteTag | null>(null);
  const [copied, setCopied] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mode, setMode] = useState<OneNoteMode>(getOneNoteMode());
  const MODES: [OneNoteMode, L, L][] = [
    ['mathml', L('Real equations', 'Gerçek denklemler'), L('Editable OneNote / Word equations', 'OneNote / Word’de düzenlenebilir denklem')],
    ['latex', L('LaTeX text', 'LaTeX metin'), L('Plain $…$ text', 'Düz $…$ metin')],
    ['picture', L('As a picture', 'Resim olarak'), L('Exactly what you see — always pastes', 'Gördüğün gibi — her yere yapışır')],
  ];
  const doCopy = (m: OneNoteMode) => { void copyForOneNote(question ? noteTitle(question) : noteTitle(text), text, m).then((ok) => { setCopied(ok); setTimeout(() => setCopied(false), 1600); }); };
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
      <span className="nb-copy">
        <button className={className} onClick={() => doCopy(mode)} title={t(MODES.find((x) => x[0] === mode)![2])}>
          {copied ? <Check size={13} /> : <ClipboardCopy size={13} />}{t(copied ? L('Copied', 'Kopyalandı') : L('Copy for OneNote', 'OneNote için kopyala'))}
        </button>
        <button className={className} aria-label={t(L('Copy options', 'Kopyalama seçenekleri'))} aria-expanded={menu} onClick={() => setMenu((x) => !x)}>▾</button>
        {menu && (
          <span className="nb-menu" role="menu">
            {MODES.map(([id, lb, d]) => (
              <button key={id} role="menuitemradio" aria-checked={mode === id} onClick={() => { setMode(id); setOneNoteMode(id); setMenu(false); doCopy(id); }}>
                <b>{mode === id ? '✓ ' : ''}{t(lb)}</b><span>{t(d)}</span>
              </button>
            ))}
          </span>
        )}
      </span>
    </>
  );
}
