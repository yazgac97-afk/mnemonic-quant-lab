/** "What you must know" page of a module (28 Dec 2026) — opening it closes the module once its units are finished. */
import { useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import { L, useT } from '../../i18n';
import type { ScreenProps } from '../routes';
import { moduleById, neighbours } from '../../core/curriculum';
import { markSheetSeen } from '../../core/modprogress';
import { useModuleProgress } from '../components/ModuleStrip';
import { SheetView } from '../components/SheetView';
import { Head } from '../tm/kit';

export default function SheetPage({ go, sub }: ScreenProps) {
  const t = useT();
  const m = sub ? moduleById(sub) : undefined;
  const p = useModuleProgress(m);
  useEffect(() => { if (m) markSheetSeen(m.id); }, [m?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return <div className="panel">{t(L('Module not found.', 'Modül bulunamadı.'))}</div>;
  const { next } = neighbours(m.id);
  return (
    <div className="tm-sw sheet-page">
      <Head title={`${t(L('What you must know', 'Bilmen gerekenler'))} · ${t(m.title)}`} lead={t(L('Tricks, mental formulas, formulas, worked examples and common mistakes of this module. Every number is computed by the app.', 'Bu modülün trickleri, zihinden formülleri, formülleri, çözümlü örnekleri ve sık hataları. Her sayı uygulama tarafından hesaplanır.'))}
        crumb={{ label: m.title, onClick: () => go(m.route, m.sub) }} />
      {p?.status === 'done' && <div className="mstrip-done ok no-print"><b>✓ {t(L('Module finished', 'Modül tamamlandı'))}</b></div>}
      <SheetView sheetId={m.sheet} title={`${t(m.title)} — ${t(L('What you must know', 'Bilmen gerekenler'))}`} />
      {(m.extraSheets ?? []).map((id) => { const u = m.units.find((x) => x.id === id); return <SheetView key={id} sheetId={id} title={`${u ? t(u.title) : id} — ${t(L('What you must know', 'Bilmen gerekenler'))}`} />; })}
      <div className="row between wrap gap-s no-print" style={{ marginTop: 18 }}>
        <button className="btn ghost" onClick={() => go(m.route, m.sub)}>← {t(m.title)}</button>
        {next && <button className="btn primary" onClick={() => go(next.route, next.sub)}>{t(L('Next module', 'Sıradaki modül'))}: {t(next.title)} <ChevronRight size={15} /></button>}
      </div>
    </div>
  );
}
