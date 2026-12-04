/** Strategies (basic → advanced), personal recommendations and the focus strategy for one game. */
import { useState } from 'react';
import { setState, useAppState } from '../../core/store';
import { addCard } from '../../core/cards';
import { TIER_NAME, findStrategy, nextStrategy, recommend, strategiesFor, strategyCard, strategyStat, masteryReady, type Strategy } from '../../engines/strategies';
import { L, Lf, useT, type L as LT } from '../../i18n';
import { RichText } from './kit';

const setStrat = (key: string, fn: (x: { focus?: string; status?: Record<string, 'learning' | 'mastered'> }) => void) =>
  setState((s) => { s.strategy ??= {}; const x = (s.strategy[key] ??= {}); fn(x); }, { durable: true });

export function StrategyPanel({ gameKey, gameName, open = true }: { gameKey: string; gameName: LT; open?: boolean }) {
  const t = useT();
  const sessions = useAppState((s) => s.sessions);
  const st = useAppState((s) => s.strategy?.[gameKey]) ?? {};
  const cards = useAppState((s) => s.cards);
  const list = strategiesFor(gameKey);
  const suggested = nextStrategy(gameKey, st);
  const [openId, setOpenId] = useState<string | null>(st.focus ?? suggested?.id ?? null);
  if (!list.length) return null;
  const recs = recommend(gameKey, sessions, st);
  const inDeck = (s: Strategy) => cards.some((c) => c.source === strategyCard(gameKey, s, gameName).source);
  const toDeck = (s: Strategy) => { const c = strategyCard(gameKey, s, gameName); addCard('strategies', c.front, c.back, c.source); };
  const focusOn = (s: Strategy) => {
    setStrat(gameKey, (x) => { x.focus = x.focus === s.id ? undefined : s.id; x.status ??= {}; if (x.focus && !x.status[s.id]) x.status[s.id] = 'learning'; });
    if (st.focus !== s.id) toDeck(s);
  };
  const toggleMastered = (s: Strategy) => setStrat(gameKey, (x) => { x.status ??= {}; x.status[s.id] = x.status[s.id] === 'mastered' ? 'learning' : 'mastered'; if (x.status[s.id] === 'mastered' && x.focus === s.id) { const nx = list.find((y) => y.tier > s.tier && x.status?.[y.id] !== 'mastered'); x.focus = nx?.id; if (nx) x.status[nx.id] ??= 'learning'; } });
  const focus = findStrategy(gameKey, st.focus);
  return (
    <details className="panel strategy-panel" open={open}>
      <summary><strong>{t(L('Strategies and recommendations', 'Stratejiler ve öneriler'))}</strong> <span className="small faint">{focus ? t(Lf('focus: {0}', 'odak: {0}', t(focus.name))) : t(L('no focus strategy yet', 'henüz odak stratejisi yok'))}</span></summary>
      {recs.length > 0 && (
        <div className="recs mt">
          <h4>{t(L('For you', 'Size özel öneriler'))}</h4>
          <ul className="small">{recs.map((r, i) => <li key={i}>{t(r)}</li>)}</ul>
        </div>
      )}
      <p className="small faint mt">{t(L('Three methods from basic to advanced. Pick one as your focus: rounds you play while it is in focus are tagged, so its effect on your accuracy is measured, and its card goes into Due Reviews so the method stays with you. Mastery = 5 focused sessions at ≥ 85%.', 'Temelden ileriye üç yöntem. Birini odak seçin: odaktayken oynadığınız turlar etiketlenir ve doğruluğunuza etkisi ölçülür; kartı Vadesi Gelen Tekrarlar’a eklenir ki yöntem kalıcı olsun. Ustalık = ≥ %85 ile 5 odaklı oturum.'))}</p>
      <div className="col gap-s mt">
        {list.map((s) => {
          const stat = strategyStat(gameKey, s.id, sessions);
          const status = st.status?.[s.id];
          const isOpen = openId === s.id;
          return (
            <div key={s.id} className={`strategy ${st.focus === s.id ? 'focus' : ''}`}>
              <button className="strategy-head" onClick={() => setOpenId(isOpen ? null : s.id)} aria-expanded={isOpen}>
                <span className="tag">{t(TIER_NAME[s.tier])}</span>
                <strong>{t(s.name)}</strong>
                {st.focus === s.id && <span className="tag">{t(L('focus', 'odak'))}</span>}
                {status === 'mastered' && <span className="tag">✓ {t(L('mastered', 'ustalaşıldı'))}</span>}
                {status === 'learning' && st.focus !== s.id && <span className="tag">{t(L('learning', 'öğreniliyor'))}</span>}
                <span className="small faint" style={{ marginLeft: 'auto' }}>{stat.n ? t(Lf('{0} sessions · {1}%', '{0} oturum · %{1}', stat.n, Math.round(stat.acc * 100))) : suggested?.id === s.id ? t(L('suggested next', 'sıradaki öneri')) : ''}</span>
              </button>
              {isOpen && (
                <div className="strategy-body">
                  <p><RichText text={t(s.idea)} /></p>
                  <h4>{t(L('Steps', 'Adımlar'))}</h4>
                  <ol className="small">{s.steps.map((x, i) => <li key={i}><RichText text={t(x)} /></li>)}</ol>
                  <div className="grid g2 small">
                    <div><h4>{t(L('Example', 'Örnek'))}</h4><p><RichText text={t(s.example)} /></p></div>
                    <div><h4>{t(L('Avoid', 'Kaçının'))}</h4><p><RichText text={t(s.pitfall)} /></p></div>
                  </div>
                  <p className="small"><strong>{t(L('Practise it here', 'Burada nasıl çalışılır'))}:</strong> {t(s.drill)}</p>
                  {stat.n > 0 && Number.isFinite(stat.baseline) && <p className="small faint">{t(Lf('With this strategy: {0}% in {1} sessions · without a focus strategy: {2}% in {3} sessions.', 'Bu stratejiyle: {1} oturumda %{0} · odak stratejisi olmadan: {3} oturumda %{2}.', Math.round(stat.acc * 100), stat.n, Math.round(stat.baseline * 100), stat.baselineN))}</p>}
                  {masteryReady(stat) && status !== 'mastered' && <p className="small level-note">{t(L('Mastery rule met — you can mark it mastered.', 'Ustalık kuralı sağlandı — ustalaştım olarak işaretleyebilirsiniz.'))}</p>}
                  <div className="row gap-s wrap mt">
                    <button className={`btn sm ${st.focus === s.id ? '' : 'primary'}`} onClick={() => focusOn(s)}>{st.focus === s.id ? t(L('Stop focusing', 'Odağı kaldır')) : t(L('Focus on this strategy', 'Bu stratejiye odaklan'))}</button>
                    <button className="btn sm" onClick={() => toggleMastered(s)}>{status === 'mastered' ? t(L('Mark as learning again', 'Tekrar öğreniliyor yap')) : t(L('Mark mastered', 'Ustalaştım'))}</button>
                    {inDeck(s) ? <span className="small faint">✓ {t(L('in Due Reviews', 'Tekrar destesinde'))}</span> : <button className="btn sm ghost" onClick={() => toDeck(s)}>{t(L('Add to Due Reviews', 'Tekrar destesine ekle'))}</button>}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </details>
  );
}

/** One-line reminder of the focus strategy, shown while playing. */
export function FocusChip({ gameKey }: { gameKey: string | null }) {
  const t = useT();
  const id = useAppState((s) => (gameKey ? s.strategy?.[gameKey]?.focus : undefined));
  const s = gameKey ? findStrategy(gameKey, id) : undefined;
  if (!s) return null;
  return <div className="focus-chip small" role="note"><strong>{t(L('Focus', 'Odak'))}:</strong> {t(s.name)} — <RichText text={t(s.steps[0])} /></div>;
}
