/** Shortcut strip to the 20-level games, shown on screens whose drills are single-technique (levels 1–10). */
import { GAMES20 } from '../../engines/games20';
import { L, useT } from '../../i18n';
import { useAppState } from '../../core/store';

export function Games20Strip({ go, ids }: { go: (r: never, sub?: string) => void; ids?: string[] }) {
  const t = useT();
  const prefs = useAppState((s) => s.gamePrefs);
  const list = GAMES20.filter((g) => !ids || ids.includes(g.id));
  return (
    <div className="panel cat-accent cat-math">
      <div className="panel-head"><h2>{t(L('20-level games', '20 seviyeli oyunlar'))}</h2><span className="small faint">{t(L('Each level changes the structure of the questions, with tutorial, examples and per-level progress.', 'Her seviye soruların yapısını değiştirir; öğretici, örnekler ve seviye bazlı ilerlemeyle.'))}</span></div>
      <div className="row wrap gap-s">
        {list.map((g) => <button key={g.id} className="btn" onClick={() => go('games' as never, g.id)}>{t(g.name)} <span className="tag">L{prefs[g.id]?.level ?? 1}</span></button>)}
      </div>
      <div className="tiny faint mt">{t(L('The drills below are technique drills: one method each, with their own levels 1–10.', 'Aşağıdaki alıştırmalar teknik alıştırmalarıdır: her biri tek yöntem, kendi 1–10 seviyesiyle.'))}</div>
    </div>
  );
}
