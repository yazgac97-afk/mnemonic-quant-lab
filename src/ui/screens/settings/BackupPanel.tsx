import { useRef, useState } from 'react';
import { exportJson, getState, importJson, migrate, SCHEMA_VERSION, type AppState } from '../../../core/store';
import { mergeStates } from '../../../core/sync';
import { L, Lf, useT } from '../../../i18n';
import { downloadText } from '../../../platform';

const KEY = 'mql.state.v1';
type Section = 'sessions' | 'cards' | 'memory' | 'formulas' | 'mistakes';
const SECTIONS: { id: Section; label: L; keys: (keyof AppState)[] }[] = [
  { id: 'sessions', label: L('Sessions & skills', 'Oturumlar ve beceriler'), keys: ['sessions', 'skills', 'records'] },
  { id: 'cards', label: L('Flashcards & reviews', 'Kartlar ve tekrarlar'), keys: ['cards'] },
  { id: 'memory', label: L('Palaces, Major, PAO', 'Saraylar, Major, PAO'), keys: ['palaces', 'majorDict', 'majorDict3', 'majorAlt', 'pao', 'lessonsDone'] },
  { id: 'formulas', label: L('My formulas & bookmarks', 'Formüllerim ve yer imleri'), keys: ['customFormulas', 'bookmarks'] },
  { id: 'mistakes', label: L('Mistakes, forecasts, notes', 'Hatalar, tahminler, notlar'), keys: ['mistakes', 'forecasts', 'notes'] },
];

function summary(st: AppState) {
  return { sessions: st.sessions.length, cards: st.cards.length, reviews: st.cards.reduce((a, c) => a + c.history.length, 0), palaces: st.palaces.length, mistakes: (st.mistakes ?? []).length, version: st.version };
}

/** Local rollback points (schema-migration backups + pre-import snapshots). */
function localBackups(): { key: string; label: string; size: number }[] {
  const out: { key: string; label: string; size: number }[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith(`${KEY}.backup.`)) out.push({ key: k, label: k.slice(KEY.length + 8), size: (localStorage.getItem(k) ?? '').length });
    }
  } catch { /* storage unavailable */ }
  return out.sort((a, b) => b.label.localeCompare(a.label));
}

export function BackupPanel() {
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ name: string; state: AppState; partial?: boolean } | null>(null);
  const [sel, setSel] = useState<Section[]>(SECTIONS.map((x) => x.id));
  const [msg, setMsg] = useState('');
  const [, bump] = useState(0);

  const snapshot = (label: string) => {
    try { localStorage.setItem(`${KEY}.backup.${label}`, exportJson()); } catch { setMsg(t(L('Device storage is full — export a file instead.', 'Cihaz depolaması dolu — bunun yerine dosyaya aktarın.'))); }
  };
  const stamp = () => new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

  const exportSelected = () => {
    const st = getState();
    const all = sel.length === SECTIONS.length;
    const data: Record<string, unknown> = { version: st.version, createdAt: st.createdAt, settings: st.settings, _meta: { app: 'Mnemonic Quant Lab', exportedAt: new Date().toISOString(), schema: SCHEMA_VERSION, partial: !all, sections: sel } };
    for (const sec of SECTIONS) if (sel.includes(sec.id)) for (const k of sec.keys) data[k] = st[k];
    downloadText(`mnemonic-quant-lab-${all ? 'full' : 'partial'}-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2));
  };

  const cur = summary(getState());
  const inc = pending ? summary(pending.state) : null;

  return (
    <>
      <div className="row wrap">
        {SECTIONS.map((x) => (
          <label key={x.id} className="row small"><input type="checkbox" checked={sel.includes(x.id)} onChange={(e) => setSel(e.target.checked ? [...sel, x.id] : sel.filter((y) => y !== x.id))} />{t(x.label)}</label>
        ))}
      </div>
      <div className="row mt wrap">
        <button className="btn" disabled={!sel.length} onClick={exportSelected}>{t(L('Export JSON', 'JSON dışa aktar'))}</button>
        <button className="btn" onClick={() => downloadText('sessions.csv', sessionsCsv(), 'text/csv')}>{t(L('Export sessions CSV', 'Oturum CSV dışa aktar'))}</button>
        <input ref={fileRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          try {
            const raw = JSON.parse(await f.text());
            if (!raw || typeof raw !== 'object' || !('settings' in raw)) throw new Error(t(L('Not a Mnemonic Quant Lab export.', 'Bir Mnemonic Quant Lab dışa aktarımı değil.')));
            setPending({ name: f.name, state: migrate(raw), partial: !!raw._meta?.partial });
          } catch (err) { setMsg(String((err as Error).message)); }
        }} />
        <button className="btn" onClick={() => fileRef.current?.click()}>{t(L('Import JSON…', 'JSON içe aktar…'))}</button>
        <button className="btn ghost" onClick={() => { snapshot(`manual-${stamp()}`); bump((x) => x + 1); setMsg(t(L('Snapshot saved on this device.', 'Anlık görüntü bu cihaza kaydedildi.'))); }}>{t(L('Save local snapshot', 'Yerel anlık görüntü kaydet'))}</button>
      </div>

      {pending && inc && (
        <div className="panel tight mt" role="dialog" aria-label={t(L('Import preview', 'İçe aktarma önizlemesi'))}>
          <b>{t(L('Import preview', 'İçe aktarma önizlemesi'))}</b> <span className="small faint mono">{pending.name}</span>
          <table className="t mt"><thead><tr><th></th><th>{t(L('This device', 'Bu cihaz'))}</th><th>{t(L('File', 'Dosya'))}</th></tr></thead><tbody>
            {(['sessions', 'cards', 'reviews', 'palaces', 'mistakes', 'version'] as const).map((k) => <tr key={k}><td>{k}</td><td className="mono">{cur[k]}</td><td className="mono">{inc[k]}</td></tr>)}
          </tbody></table>
          <div className="row mt wrap">
            <button className="btn primary" onClick={() => { snapshot(`pre-import-${stamp()}`); const m = mergeStates(getState(), pending.state); importJson(JSON.stringify(m.state)); setPending(null); bump((x) => x + 1); setMsg(t(Lf('Merged: +{0} sessions, +{1} cards. A rollback snapshot was saved.', 'Birleştirildi: +{0} oturum, +{1} kart. Geri dönüş anlık görüntüsü kaydedildi.', m.report.sessionsAdded, m.report.cardsAdded))); }}>{t(L('Merge (recommended)', 'Birleştir (önerilen)'))}</button>
            <button className="btn danger" disabled={!!pending.partial} title={t(L('Partial exports can only be merged.', 'Kısmi dışa aktarımlar yalnızca birleştirilebilir.'))} onClick={() => { snapshot(`pre-import-${stamp()}`); importJson(JSON.stringify(pending.state)); setPending(null); bump((x) => x + 1); setMsg(t(L('Replaced. A rollback snapshot of the previous data was saved.', 'Değiştirildi. Önceki verilerin geri dönüş görüntüsü kaydedildi.'))); }}>{t(L('Replace everything', 'Tümünü değiştir'))}</button>
            <button className="btn ghost" onClick={() => setPending(null)}>{t(L('Cancel', 'İptal'))}</button>
          </div>
        </div>
      )}

      <h4 className="mt">{t(L('Rollback points on this device', 'Bu cihazdaki geri dönüş noktaları'))}</h4>
      {localBackups().length === 0 ? <p className="small faint">{t(L('None yet. One is created automatically before every schema upgrade and every import.', 'Henüz yok. Her şema yükseltmesinden ve her içe aktarmadan önce otomatik oluşturulur.'))}</p> : (
        <table className="t"><tbody>
          {localBackups().map((b) => (
            <tr key={b.key}>
              <td className="mono small">{b.label}</td>
              <td className="mono small faint">{(b.size / 1024).toFixed(0)} KB</td>
              <td>
                <button className="btn sm" onClick={() => downloadText(`mql-${b.label}.json`, localStorage.getItem(b.key) ?? '')}>{t(L('Download', 'İndir'))}</button>{' '}
                <button className="btn sm" onClick={() => { const txt = localStorage.getItem(b.key); if (!txt) return; setPending({ name: b.label, state: migrate(JSON.parse(txt)) }); }}>{t(L('Restore…', 'Geri yükle…'))}</button>{' '}
                <button className="btn sm ghost" onClick={() => { localStorage.removeItem(b.key); bump((x) => x + 1); }}>{t(L('Delete', 'Sil'))}</button>
              </td>
            </tr>
          ))}
        </tbody></table>
      )}
      {msg && <div className="small mt" role="status">{msg}</div>}
    </>
  );
}

function sessionsCsv(): string {
  const rows = [['session_id', 'module', 'game', 'mode', 'started_at', 'prompt', 'answer', 'given', 'correct', 'ms', 'category', 'difficulty', 'error']];
  for (const s of getState().sessions) for (const i of s.items) rows.push([s.id, s.module, s.game, s.mode ?? '', new Date(s.startedAt).toISOString(), i.prompt, i.answer, i.given, String(i.correct), String(Math.round(i.ms)), i.category, String(i.difficulty), i.errorTag ?? '']);
  return rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n');
}
