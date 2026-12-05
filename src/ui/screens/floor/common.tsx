/** Shared pieces for the Trading Floor games: level memory, saving, level picker, result note. */
import { useState, type ReactNode } from 'react';
import { recordSession, setState, useAppState, type ItemResult } from '../../../core/store';
import { L, Lf, useT, type L as LT } from '../../../i18n';
import { AutoNext } from '../../components/GameExplainer';

export const FLOOR_KEY = (id: string) => `floor:${id}`;

export function useFloorLevel(id: string, max: number): [number, (lv: number) => void] {
  const pref = useAppState((s) => s.gamePrefs[FLOOR_KEY(id)]);
  const level = Math.min(max, Math.max(1, pref?.level ?? 1));
  const set = (lv: number) =>
    setState((st) => {
      st.gamePrefs[FLOOR_KEY(id)] = { mode: 'adaptive', level: lv, range: [1, max], timed: false, feedback: 'immediate', intro: 'changes', levelSince: Date.now(), custom: st.gamePrefs[FLOOR_KEY(id)]?.custom };
    }, { durable: true });
  return [level, set];
}

export function saveFloor(id: string, o: { level: number; mode?: string; startedAt: number; items: ItemResult[]; score: number; extra?: Record<string, number | string> }) {
  recordSession({ module: 'arena', game: FLOOR_KEY(id), mode: o.mode ?? `L${o.level}`, levels: [o.level], status: 'completed', startedAt: o.startedAt, durationMs: Date.now() - o.startedAt, items: o.items, score: Math.round(o.score * 100) / 100, extra: o.extra });
}

export function useFloorStats(id: string) {
  return useAppState((s) => {
    const xs = s.sessions.filter((x) => x.game === FLOOR_KEY(id) && x.status !== 'active');
    return { games: xs.length, best: xs.length ? Math.max(...xs.map((x) => x.score)) : null, last: xs[xs.length - 1]?.score ?? null };
  });
}

export function LevelPicker({ level, max, notes, onPick }: { level: number; max: number; notes: LT[]; onPick: (lv: number) => void }) {
  const t = useT();
  return (
    <div className="col gap-s">
      <div className="row wrap gap-s" role="radiogroup" aria-label={t(L('Level', 'Seviye'))}>
        {Array.from({ length: max }, (_, i) => i + 1).map((lv) => (
          <button key={lv} className={`btn sm ${lv === level ? 'primary' : 'ghost'}`} role="radio" aria-checked={lv === level} onClick={() => onPick(lv)}>{lv}</button>
        ))}
      </div>
      <div className="small muted">{t(Lf('Level {0}: {1}', 'Seviye {0}: {1}', level, notes[level - 1]))}</div>
    </div>
  );
}

/** level change note + automatic next game (no question asked) */
export function NextLevelNote({ from, to, onGo }: { from: number; to: number; onGo: () => void }) {
  const t = useT();
  const text = to > from ? Lf('Next game: level {0} → {1}.', 'Sonraki oyun: seviye {0} → {1}.', from, to) : to < from ? Lf('Next game: level {0} → {1} — one step back to consolidate.', 'Sonraki oyun: seviye {0} → {1} — pekiştirmek için bir adım geri.', from, to) : Lf('Next game stays at level {0}.', 'Sonraki oyun seviye {0}’da kalıyor.', from);
  return (
    <div className="col gap-s">
      <div className="level-note small" role="status">{t(text)}</div>
      <AutoNext seconds={30} label={Lf('Next game (level {0})', 'Sonraki oyun (seviye {0})', to)} onGo={onGo} />
    </div>
  );
}

export function NumField({ label, value, onChange, width = 110, step }: { label: ReactNode; value: string; onChange: (v: string) => void; width?: number; step?: string }) {
  return (
    <label className="col gap-s small">
      <span>{label}</span>
      <input className="input mono" style={{ width }} inputMode="decimal" value={value} step={step} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export const num = (s: string) => { const v = parseFloat(s.replace(',', '.').replace('−', '-')); return Number.isFinite(v) ? v : NaN; };
export const fmt = (x: number, d = 2) => (Number.isInteger(x) ? String(x) : x.toFixed(d));

export function useStartTime() { const [t0] = useState(() => Date.now()); return t0; }
