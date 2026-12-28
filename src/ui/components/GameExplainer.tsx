/** "What is this game?" panel shown at the start of a game, and the automatic next-round countdown. */
import { setState, useAppState } from '../../core/store';
import { useEffect, useState } from 'react';
import { L, Lf, useT, type L as LT } from '../../i18n';
import { RichText } from './kit';

export interface GameInfo {
  what: LT;
  goal: LT;
  steps: LT[];
  scoring: LT[];
  levels?: LT[];
  tips?: LT[];
}

export function GameExplainer({ info, open }: { info: GameInfo; open?: boolean }) {
  const t = useT();
  // first visits open the full explanation; returning players see one line and start right away
  const returning = useAppState((s) => s.sessions.length >= 3);
  // 28 Dec 2026: "don't open this automatically again" (kept per game, synced)
  const key = `ex:${info.what.en.slice(0, 40)}`;
  const hiddenIntro = useAppState((s) => !!s.hideIntro?.[key]);
  return (
    <details className="game-explainer" open={hiddenIntro ? false : open ?? !returning}>
      <summary><strong>{t(L('What is this game and how is it played?', 'Bu oyun nedir, nasıl oynanır?'))}</strong></summary>
      <label className="tiny muted row gap-s" style={{ marginTop: 6 }}><input type="checkbox" checked={hiddenIntro} onChange={(e) => setState((s) => { const m = { ...(s.hideIntro ?? {}) }; if (e.target.checked) m[key] = Date.now(); else delete m[key]; s.hideIntro = m; })} />{t(L('Don’t open this automatically again', 'Bunu bir daha otomatik açma'))}</label>
      <p className="mt">{t(info.what)}</p>
      <div className="grid g2">
        <div>
          <h4>{t(L('Goal', 'Amaç'))}</h4>
          <p className="small"><RichText text={t(info.goal)} /></p>
          <h4>{t(L('Step by step', 'Adım adım'))}</h4>
          <ol className="small" style={{ margin: 0, paddingLeft: 18 }}>{info.steps.map((x, i) => <li key={i}><RichText text={t(x)} /></li>)}</ol>
        </div>
        <div>
          <h4>{t(L('Scoring', 'Puanlama'))}</h4>
          <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{info.scoring.map((x, i) => <li key={i}><RichText text={t(x)} /></li>)}</ul>
          {info.levels && <><h4>{t(L('Levels and automatic progression', 'Seviyeler ve otomatik ilerleme'))}</h4><ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{info.levels.map((x, i) => <li key={i}><RichText text={t(x)} /></li>)}</ul></>}
          {info.tips && <><h4>{t(L('Tips', 'İpuçları'))}</h4><ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{info.tips.map((x, i) => <li key={i}><RichText text={t(x)} /></li>)}</ul></>}
        </div>
      </div>
    </details>
  );
}

/** Countdown that starts the next round/game by itself; the player can start now or stop here. */
export function AutoNext({ seconds, label, onGo, enabled = true }: { seconds: number; label: LT; onGo: () => void; enabled?: boolean }) {
  const t = useT();
  const [held, setHeld] = useState(!enabled);
  const [left, setLeft] = useState(seconds * 1000);
  useEffect(() => {
    if (held) return;
    const t0 = Date.now();
    const id = setInterval(() => { const l = seconds * 1000 - (Date.now() - t0); setLeft(l); if (l <= 0) { clearInterval(id); onGo(); } }, 200);
    return () => clearInterval(id);
  }, [held]);
  return (
    <div className="row gap-s wrap">
      <button className="btn primary" onClick={onGo}>{held ? t(label) : `${t(label)} — ${t(Lf('starts in {0} s', '{0} sn içinde başlar', Math.max(0, Math.ceil(left / 1000))))}`} →</button>
      {!held && <button className="btn" onClick={() => setHeld(true)}>{t(L('Stop here', 'Burada dur'))}</button>}
    </div>
  );
}
