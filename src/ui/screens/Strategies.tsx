/** Strategy Library: every game's strategies, focus overview and recommendations in one place. */
import { useState } from 'react';
import { useAppState } from '../../core/store';
import { STRATEGY_GROUPS } from '../../engines/strategies/names';
import { findStrategy, recommend, strategiesFor } from '../../engines/strategies';
import { L, Lf, useT } from '../../i18n';
import { ModuleHeader } from '../components/visual';
import { StrategyPanel } from '../components/StrategyPanel';
import type { ScreenProps } from '../routes';

export default function Strategies(_: ScreenProps) {
  const t = useT();
  const st = useAppState((s) => s.strategy) ?? {};
  const sessions = useAppState((s) => s.sessions);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const all = STRATEGY_GROUPS.flatMap((g) => g.keys);
  const total = all.reduce((a, [k]) => a + strategiesFor(k).length, 0);
  const mastered = all.reduce((a, [k]) => a + Object.values(st[k]?.status ?? {}).filter((x) => x === 'mastered').length, 0);
  const focused = all.filter(([k]) => st[k]?.focus);
  return (
    <div className="col fade-in">
      <ModuleHeader id="strategies" />
      <div className="panel">
        <p>{t(L('Every game has three methods, from basic to advanced. Choose one focus per game, practise it until the mastery rule is met (5 focused sessions at ≥ 85%), then move up. Strategy cards go to Due Reviews so the methods stay with you.', 'Her oyunun temelden ileriye üç yöntemi var. Oyun başına bir odak seçin, ustalık kuralı sağlanana kadar çalışın (≥ %85 ile 5 odaklı oturum), sonra bir üst seviyeye geçin. Strateji kartları Vadesi Gelen Tekrarlar’a gider ki yöntemler kalıcı olsun.'))}</p>
        <p className="small">{t(Lf('{0} of {1} strategies mastered · {2} games with a focus strategy.', '{1} stratejiden {0} tanesinde ustalaşıldı · {2} oyunda odak stratejisi var.', mastered, total, focused.length))}</p>
        {focused.length > 0 && <ul className="small">{focused.map(([k, name]) => <li key={k}><strong>{t(name)}</strong>: {t(findStrategy(k, st[k]?.focus)!.name)}</li>)}</ul>}
      </div>
      {STRATEGY_GROUPS.map((g) => (
        <div key={g.title.en} className="panel">
          <h2>{t(g.title)}</h2>
          <div className="col gap-s mt">
            {g.keys.map(([k, name]) => {
              const recs = recommend(k, sessions, st[k] ?? {});
              return openKey === k ? (
                <div key={k}>
                  <button className="btn sm ghost mb" onClick={() => setOpenKey(null)}>▾ {t(name)}</button>
                  <StrategyPanel gameKey={k} gameName={name} />
                </div>
              ) : (
                <button key={k} className="strategy-row" onClick={() => setOpenKey(k)}>
                  <strong>{t(name)}</strong>
                  <span className="small faint">{st[k]?.focus ? t(Lf('focus: {0}', 'odak: {0}', t(findStrategy(k, st[k]?.focus)!.name))) : t(L('no focus yet', 'odak yok'))} · {Object.values(st[k]?.status ?? {}).filter((x) => x === 'mastered').length}/{strategiesFor(k).length} ✓</span>
                  {recs[0] && <span className="small">{t(recs[0])}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
