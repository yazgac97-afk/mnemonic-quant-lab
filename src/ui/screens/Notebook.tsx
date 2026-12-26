/**
 * Notebook (26 Dec 2026): everything saved with "Save to notebook" — AI answers, methods and important points.
 * Filter by Methods / Important, search, read with formulas rendered, copy any note for OneNote, export all as
 * one Markdown file, or delete a note.
 */
import { useMemo, useState } from 'react';
import { ClipboardCopy, Trash2, Download, Check, Search } from 'lucide-react';
import { L, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { deleteNote, setNoteTags } from '../../core/notes';
import { Markdown } from '../components/Markdown';
import { copyForOneNote } from '../components/clipNote';
import { formatAiText } from '../../ai/format';
import { downloadText } from '../../platform';
import type { ScreenProps } from '../routes';

type Filter = 'all' | 'method' | 'important';

export default function Notebook(_: ScreenProps) {
  const t = useT();
  const lang = useAppState((s) => s.settings.lang);
  const notes = useAppState((s) => s.notes ?? []);
  const [f, setF] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const fold = (x: string) => x.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const shown = useMemo(() => notes.filter((n) => (f === 'all' || n.tags.includes(f)) && (!q.trim() || fold(`${n.title} ${n.body}`).includes(fold(q.trim())))), [notes, f, q]);
  const count = (x: Filter) => (x === 'all' ? notes.length : notes.filter((n) => n.tags.includes(x)).length);
  const date = (ms: number) => new Date(ms).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const exportAll = () => downloadText(`notebook-${new Date().toISOString().slice(0, 10)}.md`, shown.map((n) => `## ${n.title}\n\n_${date(n.t)} · ${n.tags.filter((x) => !x.startsWith('src:')).join(', ')}_\n\n${formatAiText(n.body)}\n`).join('\n---\n\n'), 'text/markdown');
  const toggleTag = (id: string, tags: string[], tag: 'method' | 'important') => setNoteTags(id, tags.includes(tag) ? tags.filter((x) => x !== tag) : [...tags, tag]);
  const FILTERS: [Filter, L][] = [['all', L('All', 'Tümü')], ['method', L('Methods', 'Yöntemler')], ['important', L('Important', 'Önemli')]];

  return (
    <div className="col gap fade-in nb">
      <header className="tm-ph">
        <h1 className="tm-h1">{t(L('Notebook', 'Defter'))}</h1>
        <p className="tm-lead">{t(L('Methods and important points you saved from the AI or the lessons. Copy any note for OneNote.', 'YZ’den ya da derslerden kaydettiğin yöntemler ve önemli noktalar. İstediğin notu OneNote için kopyala.'))}</p>
      </header>
      <div className="row wrap gap-s">
        <label className="tm-sbx" style={{ flex: '1 1 260px' }}><Search size={17} aria-hidden="true" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(L('Search notes', 'Notlarda ara'))} aria-label={t(L('Search notes', 'Notlarda ara'))} /></label>
        {shown.length > 0 && <button className="btn sm" onClick={exportAll}><Download size={14} />{t(L('Export (.md)', 'Dışa aktar (.md)'))}</button>}
      </div>
      <div className="tm-hc" role="group" aria-label={t(L('Filter', 'Süzgeç'))}>
        {FILTERS.map(([id, lb]) => <button key={id} className={f === id ? 'on' : ''} aria-pressed={f === id} onClick={() => setF(id)}>{t(lb)} <span className="tm-n">[{count(id)}]</span></button>)}
      </div>
      {!shown.length && (
        <div className="panel small muted">{notes.length ? t(L('No note matches.', 'Eşleşen not yok.')) : t(L('Nothing saved yet. Under every AI answer there is “Save to notebook”: pick “As a method” or “As important”.', 'Henüz kayıt yok. Her YZ cevabının altında “Deftere kaydet” var: “Yöntem olarak” ya da “Önemli olarak” seç.'))}</div>
      )}
      {shown.map((n) => {
        const isOpen = open === n.id;
        return (
          <article key={n.id} className="panel nb-note">
            <button className="nb-head" onClick={() => setOpen(isOpen ? null : n.id)} aria-expanded={isOpen}>
              <b>{n.title || t(L('Note', 'Not'))}</b>
              <span className="tiny muted">{date(n.t)}{n.tags.includes('method') ? ` · ${t(L('Method', 'Yöntem'))}` : ''}{n.tags.includes('important') ? ` · ${t(L('Important', 'Önemli'))}` : ''}</span>
            </button>
            {isOpen && <div className="ai-msg assistant nb-body"><Markdown text={formatAiText(n.body)} /></div>}
            <div className="cp-acts">
              <button className="cp-act" onClick={() => setOpen(isOpen ? null : n.id)}>{t(isOpen ? L('Close', 'Kapat') : L('Read', 'Oku'))}</button>
              <button className="cp-act" onClick={() => { void copyForOneNote(n.title, n.body).then((ok) => { if (ok) { setCopied(n.id); setTimeout(() => setCopied(null), 1600); } }); }}>{copied === n.id ? <Check size={13} /> : <ClipboardCopy size={13} />}{t(copied === n.id ? L('Copied', 'Kopyalandı') : L('Copy for OneNote', 'OneNote için kopyala'))}</button>
              <button className={`cp-act ${n.tags.includes('method') ? 'saved' : ''}`} aria-pressed={n.tags.includes('method')} onClick={() => toggleTag(n.id, n.tags, 'method')}>{t(L('Method', 'Yöntem'))}</button>
              <button className={`cp-act ${n.tags.includes('important') ? 'saved' : ''}`} aria-pressed={n.tags.includes('important')} onClick={() => toggleTag(n.id, n.tags, 'important')}>{t(L('Important', 'Önemli'))}</button>
              {confirm === n.id
                ? <><button className="cp-act" style={{ color: 'var(--status-negative)' }} onClick={() => { deleteNote(n.id); setConfirm(null); }}>{t(L('Yes, delete', 'Evet, sil'))}</button><button className="cp-act" onClick={() => setConfirm(null)}>{t(L('Cancel', 'Vazgeç'))}</button></>
                : <button className="cp-act" onClick={() => setConfirm(n.id)}><Trash2 size={13} />{t(L('Delete', 'Sil'))}</button>}
            </div>
          </article>
        );
      })}
    </div>
  );
}
