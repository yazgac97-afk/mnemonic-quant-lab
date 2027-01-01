import { useRef, useState } from 'react';
import { exportJson, getState, importJson, migrate, SCHEMA_VERSION, type AppState } from '../../../core/store';
import { APP_NAME } from '../../../appKind';
import { mergeStates } from '../../../core/sync';
import { L, Lf, useT } from '../../../i18n';
import { downloadText } from '../../../platform';

const KEY = 'mql.state.v1';
type Section = 'sessions' | 'cards' | 'learning' | 'memory' | 'formulas' | 'mistakes';
const SECTIONS: { id: Section; label: L; keys: (keyof AppState)[] }[] = [
  { id: 'sessions', label: L('Sessions & skills', 'Oturumlar ve beceriler'), keys: ['sessions', 'skills', 'records'] },
  { id: 'cards', label: L('Flashcards & reviews', 'Kartlar ve tekrarlar'), keys: ['cards'] },
  { id: 'learning', label: L('Lessons, memory cards, my cards, tests', 'Dersler, hafıza kartları, kartlarım, testler'), keys: ['course', 'memCards', 'userCards', 'gexam', 'daily'] },
  { id: 'memory', label: L('Palaces, Major, PAO', 'Saraylar, Major, PAO'), keys: ['palaces', 'majorDict', 'majorDict3', 'majorAlt', 'pao', 'lessonsDone'] },
  { id: 'formulas', label: L('My formulas & bookmarks', 'Formüllerim ve yer imleri'), keys: ['customFormulas', 'bookmarks'] },
  { id: 'mistakes', label: L('Mistakes, forecasts, notes', 'Hatalar, tahminler, notlar'), keys: ['mistakes', 'forecasts', 'notes'] },
];

function summary(st: AppState) {
  return {
    sessions: st.sessions.length, cards: st.cards.length, reviews: st.cards.reduce((a, c) => a + c.history.length, 0), palaces: st.palaces.length, mistakes: (st.mistakes ?? []).length,
    lessons: Object.values(st.course ?? {}).filter((x) => x.done).length, memCards: Object.keys(st.memCards ?? {}).length, myCards: (st.userCards ?? []).length, tests: (st.gexam?.history ?? []).length, version: st.version,
  };
}
const ROW_NAMES: Record<keyof ReturnType<typeof summary>, L> = {
  sessions: L('Sessions', 'Oturumlar'), cards: L('SRS cards', 'SRS kartları'), reviews: L('Card reviews', 'Kart tekrarları'), palaces: L('Palaces', 'Saraylar'), mistakes: L('Mistakes', 'Hatalar'),
  lessons: L('Lessons finished', 'Biten dersler'), memCards: L('Memory cards started', 'Başlanan hafıza kartları'), myCards: L('My cards', 'Kartlarım'), tests: L('Finished tests', 'Biten testler'), version: L('Schema version', 'Şema sürümü'),
};

/** Checks a parsed file before anything is applied: known app, schema not newer than this app, the main lists really are lists. */
export function checkBackup(raw: unknown): { ok: true; warnings: L[] } | { ok: false; error: L } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: L('The file is not a JSON object.', 'Dosya bir JSON nesnesi değil.') };
  const r = raw as Record<string, unknown>;
  if (!('settings' in r)) return { ok: false, error: L('Not a backup of this app (no settings).', 'Bu uygulamanın yedeği değil (ayar yok).') };
  const warnings: L[] = [];
  const v = typeof r.version === 'number' ? r.version : 0;
  if (v > SCHEMA_VERSION) return { ok: false, error: Lf('The file is from a newer version of the app (schema {0}, this app reads up to {1}). Update the app first.', 'Dosya uygulamanın daha yeni bir sürümünden (şema {0}; bu uygulama en çok {1} okur). Önce uygulamayı güncelleyin.', v, SCHEMA_VERSION) };
  if (v < SCHEMA_VERSION) warnings.push(Lf('Older schema ({0}); it will be upgraded on import.', 'Eski şema ({0}); içe aktarırken yükseltilecek.', v));
  for (const k of ['sessions', 'cards', 'mistakes', 'palaces', 'userCards'] as const) if (k in r && r[k] != null && !Array.isArray(r[k])) return { ok: false, error: Lf('Damaged file: “{0}” is not a list.', 'Bozuk dosya: “{0}” bir liste değil.', k) };
  for (const k of ['course', 'memCards'] as const) if (k in r && r[k] != null && (typeof r[k] !== 'object' || Array.isArray(r[k]))) return { ok: false, error: Lf('Damaged file: “{0}” has the wrong shape.', 'Bozuk dosya: “{0}” yanlış biçimde.', k) };
  const meta = r._meta as { partial?: boolean } | undefined;
  if (meta?.partial) warnings.push(L('Partial export: it can only be merged.', 'Kısmi dışa aktarım: yalnızca birleştirilebilir.'));
  return { ok: true, warnings };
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
  const [pending, setPending] = useState<{ name: string; state: AppState; partial?: boolean; warnings?: L[] } | null>(null);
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
    const data: Record<string, unknown> = { version: st.version, createdAt: st.createdAt, settings: st.settings, _meta: { app: APP_NAME, exportedAt: new Date().toISOString(), schema: SCHEMA_VERSION, partial: !all, sections: sel } };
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
        <button className="btn" onClick={() => downloadText('mistakes.csv', mistakesCsv(), 'text/csv')}>{t(L('Mistakes CSV', 'Hatalar CSV'))}</button>
        {(getState().gexam?.history ?? []).length > 0 && <button className="btn" onClick={() => downloadText('tests.csv', testsCsv(), 'text/csv')}>{t(L('Tests CSV', 'Testler CSV'))}</button>}
        <input ref={fileRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          try {
            let raw: unknown;
            try { raw = JSON.parse(await f.text()); } catch { throw new Error(t(L('The file is not valid JSON.', 'Dosya geçerli bir JSON değil.'))); }
            const chk = checkBackup(raw);
            if (!chk.ok) throw new Error(t(chk.error));
            const r = raw as { _meta?: { partial?: boolean } };
            setPending({ name: f.name, state: migrate(raw as AppState), partial: !!r._meta?.partial, warnings: chk.warnings });
          } catch (err) { setMsg(String((err as Error).message)); }
        }} />
        <button className="btn" onClick={() => fileRef.current?.click()}>{t(L('Import JSON…', 'JSON içe aktar…'))}</button>
        <button className="btn ghost" onClick={() => { snapshot(`manual-${stamp()}`); bump((x) => x + 1); setMsg(t(L('Snapshot saved on this device.', 'Anlık görüntü bu cihaza kaydedildi.'))); }}>{t(L('Save local snapshot', 'Yerel anlık görüntü kaydet'))}</button>
      </div>

      {pending && inc && (
        <div className="panel tight mt" role="dialog" aria-label={t(L('Import preview', 'İçe aktarma önizlemesi'))}>
          <b>{t(L('Import preview', 'İçe aktarma önizlemesi'))}</b> <span className="small faint mono">{pending.name}</span>
          <table className="t mt"><thead><tr><th></th><th>{t(L('This device', 'Bu cihaz'))}</th><th>{t(L('File', 'Dosya'))}</th></tr></thead><tbody>
            {(Object.keys(ROW_NAMES) as (keyof typeof ROW_NAMES)[]).map((k) => <tr key={k}><td>{t(ROW_NAMES[k])}</td><td className="mono">{cur[k]}</td><td className="mono">{inc[k]}</td></tr>)}
          </tbody></table>
          {(pending.warnings ?? []).map((w, i) => <div key={i} className="small amber mt">⚠ {t(w)}</div>)}
          <p className="small muted mt">{t(L('Merge keeps everything on this device and adds what is new in the file (for each lesson and card, the further-along copy wins). Replace makes this device an exact copy of the file. Either way a rollback snapshot is saved first.', 'Birleştir bu cihazdaki her şeyi tutar ve dosyadaki yenileri ekler (her ders ve kart için daha ileride olan kopya kazanır). Değiştir bu cihazı dosyanın birebir kopyası yapar. İki durumda da önce geri dönüş görüntüsü kaydedilir.'))}</p>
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

const csvJoin = (rows: string[][]) => rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n');

function mistakesCsv(): string {
  const rows = [['id', 'module', 'topic', 'prompt', 'answer', 'given', 'first_seen', 'attempts', 'resolved', 'note']];
  for (const m of getState().mistakes ?? []) rows.push([m.id, m.module ?? '', m.gen ?? '', m.prompt ?? '', m.answer ?? '', m.given ?? '', new Date(m.t ?? 0).toISOString(), String(m.attempts.length), String(!!m.resolved), m.note ?? '']);
  return csvJoin(rows);
}

function testsCsv(): string {
  const rows = [['id', 'title', 'kind', 'questions', 'correct', 'started_at', 'ended_at']];
  for (const r of getState().gexam?.history ?? []) rows.push([r.id, r.title, r.kind, String(r.items.length), String(r.correct), new Date(r.startedAt).toISOString(), new Date(r.endedAt).toISOString()]);
  return csvJoin(rows);
}

function sessionsCsv(): string {
  const rows = [['session_id', 'module', 'game', 'mode', 'started_at', 'prompt', 'answer', 'given', 'correct', 'ms', 'category', 'difficulty', 'error']];
  for (const s of getState().sessions) for (const i of s.items) rows.push([s.id, s.module, s.game, s.mode ?? '', new Date(s.startedAt).toISOString(), i.prompt, i.answer, i.given, String(i.correct), String(Math.round(i.ms)), i.category, String(i.difficulty), i.errorTag ?? '']);
  return rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n');
}
