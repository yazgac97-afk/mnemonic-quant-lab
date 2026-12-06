/** Compact header for the learning labs: icon, title, one-line source, three small stats — fits a phone's cover screen. */
import type { ReactNode } from 'react';
import { MODULES, type ModuleId } from '../modules';
import { L, useT } from '../../i18n';

export function LabHero({ id, sub, stats, about }: { id: ModuleId; sub: ReactNode; stats: { k: ReactNode; v: ReactNode }[]; about?: ReactNode }) {
  const t = useT();
  const m = MODULES[id];
  const Icon = m.icon;
  return (
    <div className="panel tight col" style={{ gap: 8 }}>
      <div className="lab-hero">
        <div className="ic" style={{ background: m.accent }}><Icon size={22} strokeWidth={2} /></div>
        <div style={{ minWidth: 0 }}>
          <h1>{t(m.label)}</h1>
          <div className="sub">{sub}</div>
        </div>
        <div className="lab-stats">{stats.map((s, i) => <div key={i}><div className="k">{s.k}</div><div className="v">{s.v}</div></div>)}</div>
      </div>
      {about && <details className="about"><summary>{t(L('About the sources', 'Kaynaklar hakkında'))}</summary>{about}</details>}
    </div>
  );
}
