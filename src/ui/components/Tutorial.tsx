/**
 * Interactive step-by-step tutorial built from the real game components (question card, exhibit,
 * input, feedback). Lightweight CSS animations; respects reduced motion. Nothing here is recorded.
 */
import { MathText } from '../mathText';
import { useEffect, useMemo, useState } from 'react';
import type { Game20 } from '../../engines/games20/types';
import { buildQuestion } from '../../engines/registry';
import { L, Lf, useT } from '../../i18n';
import { Exhibit } from './Exhibit';
import type { MemGuideData } from '../../engines/memory/guides';
import { ChevronLeft, ChevronRight, RotateCcw, SkipForward, Pause, Play, Repeat } from 'lucide-react';

export interface TutStep { title: L; body: L; view?: 'card' | 'controls' | 'typing' | 'correct' | 'wrong' | 'none'; action?: { label: L; run: () => void } }

/** Shared stepper chrome: progress, previous/next/restart/skip and an optional pause for animations. */
export function Stepper({ steps, render, onSkip, paused, setPaused, replay }: { steps: TutStep[]; render: (s: TutStep, i: number) => React.ReactNode; onSkip: () => void; paused?: boolean; setPaused?: (p: boolean) => void; replay?: () => void }) {
  const t = useT();
  const [i, setI] = useState(0);
  const s = steps[i];
  return (
    <div className="tut col gap-s" role="region" aria-label={t(L('Tutorial', 'Öğretici'))}>
      <div className="row between wrap gap-s">
        <div className="row gap-s" aria-label="progress">{steps.map((_, k) => <button key={k} className={`tut-dot ${k === i ? 'on' : k < i ? 'done' : ''}`} onClick={() => setI(k)} aria-label={`${k + 1}`} />)}</div>
        <span className="tiny faint">{t(Lf('Step {0} of {1}', 'Adım {0} / {1}', i + 1, steps.length))}</span>
      </div>
      <strong>{t(s.title)}</strong>
      <div className="small">{t(s.body)}</div>
      <div className="tut-stage">{render(s, i)}</div>
      <div className="row gap-s wrap">
        <button className="btn sm" disabled={i === 0} onClick={() => setI(i - 1)}><ChevronLeft size={14} /> {t(L('Previous', 'Geri'))}</button>
        {i < steps.length - 1 && <button className="btn sm primary" onClick={() => setI(i + 1)}>{t(L('Next', 'İleri'))} <ChevronRight size={14} /></button>}
        {s.action && <button className="btn sm primary" onClick={s.action.run}>{t(s.action.label)}</button>}
        {replay && <button className="btn sm ghost" onClick={replay}><Repeat size={14} /> {t(L('Replay', 'Tekrar oynat'))}</button>}
        {setPaused && <button className="btn sm ghost" onClick={() => setPaused(!paused)}>{paused ? <Play size={14} /> : <Pause size={14} />} {t(paused ? L('Resume', 'Devam') : L('Pause', 'Duraklat'))}</button>}
        <button className="btn sm ghost" onClick={() => setI(0)}><RotateCcw size={14} /> {t(L('Restart', 'Baştan'))}</button>
        <button className="btn sm ghost" onClick={onSkip}><SkipForward size={14} /> {t(L('Skip', 'Atla'))}</button>
      </div>
    </div>
  );
}

function useTyping(text: string, active: boolean, paused: boolean, nonce: number): string {
  const [n, setN] = useState(0);
  useEffect(() => { setN(0); }, [text, nonce]);
  useEffect(() => {
    if (!active || paused || n >= text.length) return;
    const reduce = document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setN(text.length); return; }
    const h = setTimeout(() => setN((x) => x + 1), 220);
    return () => clearTimeout(h);
  }, [active, paused, n, text]);
  return text.slice(0, n);
}

/** Tutorial for a 20-level question game, using a real level-1 question. */
export function GameTutorial({ g, onPractice, onStart, onClose }: { g: Game20; onPractice: () => void; onStart: () => void; onClose: () => void }) {
  const t = useT();
  const q = useMemo(() => buildQuestion(g.id, 20261129, 1), [g.id]);
  const answer = q.exact && q.exact.terminates() ? q.exact.toDecimalString(6).replace(/\.?0+$/, '') : q.exact ? q.exact.toString() : String(+q.value.toFixed(4));
  const wrong = String(+(q.value * 10).toFixed(4));
  const [paused, setPaused] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [cur, setCur] = useState<TutStep['view']>('none');
  const typed = useTyping(answer, cur === 'typing', paused, nonce);
  const steps: TutStep[] = [
    { title: L('1 · Objective', '1 · Amaç'), body: g.guide.objective, view: 'none' },
    { title: L('2 · The interface', '2 · Arayüz'), body: L('① the question (with any order book or table), ② your answer box, ③ Submit, ④ How to Play — available during the game.', '① soru (varsa emir defteri veya tablo), ② cevap kutunuz, ③ Gönder, ④ Nasıl Oynanır — oyun sırasında da açılır.'), view: 'card' },
    { title: L('3 · The controls', '3 · Kontroller'), body: L('Type with the keyboard or the on-screen keypad; Enter submits; Esc pauses (the clock stops); end the session with its own button.', 'Klavye veya ekran tuş takımıyla yazın; Enter gönderir; Esc duraklatır (saat durur); oturumu kendi düğmesiyle bitirirsin.'), view: 'controls' },
    { title: L('4 · First action', '4 · İlk hamle'), body: L('Watch the answer being typed, then submitted.', 'Cevabın yazılıp gönderilmesini izleyin.'), view: 'typing' },
    { title: L('5 · A correct answer', '5 · Doğru cevap'), body: L('A correct answer shows ✓, your time and the fastest mental method.', 'Doğru cevap ✓, sürenizi ve en hızlı zihinsel yöntemi gösterir.'), view: 'correct' },
    { title: L('6 · A common wrong answer', '6 · Yaygın yanlış cevap'), body: g.guide.mistakes[0] ?? L('A wrong answer is explained and saved to the Mistake Notebook.', 'Yanlış cevap açıklanır ve Hata Defteri’ne kaydedilir.'), view: 'wrong' },
    { title: L('7 · Guided practice', '7 · Rehberli alıştırma'), body: L('Three real questions at your level. Nothing is recorded.', 'Seviyenizde üç gerçek soru. Hiçbir şey kaydedilmez.'), view: 'none', action: { label: L('Start guided practice', 'Rehberli alıştırmayı başlat'), run: onPractice } },
    { title: L('8 · Scoring and levels', '8 · Puanlama ve seviyeler'), body: g.guide.scoring[0] ?? L('One point per correct answer.', 'Doğru cevap başına bir puan.'), view: 'none' },
    { title: L('9 · Start the real game', '9 · Gerçek oyunu başlat'), body: L('Choose the level and mode on the right, then start. You can open How to Play at any time.', 'Sağdan seviye ve modu seçip başlatın. Nasıl Oynanır’ı istediğiniz an açabilirsiniz.'), view: 'none', action: { label: L('Start game', 'Oyunu başlat'), run: onStart } },
  ];
  return (
    <div className="panel">
      <Stepper steps={steps} onSkip={onClose} paused={paused} setPaused={setPaused} replay={() => setNonce((x) => x + 1)}
        render={(s) => {
          if (s.view !== cur) setTimeout(() => setCur(s.view), 0);
          if (s.view === 'none' || !s.view) return null;
          const hl = s.view === 'controls';
          const val = s.view === 'typing' ? typed : s.view === 'correct' ? answer : s.view === 'wrong' ? wrong : '';
          return (
            <div className="tut-card">
              <div className="tut-callout" data-n="1"><div className="prompt text" style={{ margin: 0 }}><MathText text={t(q.prompt)} /></div>{q.exhibit && <Exhibit ex={q.exhibit} />}</div>
              <div className="row gap-s mt">
                <div className={`tut-callout ${hl ? 'tut-pulse' : ''}`} data-n="2" style={{ flex: 1 }}><input className="input big" readOnly value={val} aria-label="demo answer" /></div>
                <div className={`tut-callout ${hl ? 'tut-pulse' : ''}`} data-n="3"><button className="btn primary" tabIndex={-1}>{t(L('Submit', 'Gönder'))} <span className="kbd">Enter</span></button></div>
                <div className={`tut-callout ${hl ? 'tut-pulse' : ''}`} data-n="4"><button className="btn ghost" tabIndex={-1}>{t(L('How to Play?', 'Nasıl Oynanır?'))}</button></div>
              </div>
              {s.view === 'typing' && typed === answer && <div className="small mt item-ok fade-in">↵ {t(L('Submitted', 'Gönderildi'))}</div>}
              {s.view === 'correct' && (
                <div className="feedback ok mt fade-in"><strong className="green">✓ {t(L('Correct', 'Doğru'))}</strong>
                  <div className="small">{t(L('How to calculate mentally', 'Zihinden nasıl hesaplanır'))}: {t(q.fastest.title)}</div>
                  <ol className="small" style={{ margin: 0, paddingLeft: 18 }}>{q.fastest.steps.map((x, k) => <li key={k} className="tut-reveal" style={{ animationDelay: `${k * 0.6}s` }}>{t(x)}</li>)}</ol></div>
              )}
              {s.view === 'wrong' && (
                <div className="feedback bad mt fade-in"><strong className="red">✗ {t(L('Wrong', 'Yanlış'))}</strong>
                  <div className="small">{t(L('You', 'Siz'))}: <span className="mono">{wrong}</span> · {t(L('answer', 'cevap'))}: <span className="mono">{t(q.answerText)}</span> — {t(L('a factor of 10 off: a decimal-place error. The question is saved to your Mistake Notebook for a retry.', '10 kat fark: ondalık basamak hatası. Soru tekrar denemek için Hata Defteri’ne kaydedilir.'))}</div></div>
              )}
            </div>
          );
        }} />
    </div>
  );
}

// ------------------------------------------------------------------ memory games
type DemoKind = 'seq' | 'grid' | 'cards' | 'book' | 'words' | 'other';
export const demoKind = (id: string): DemoKind => (/digit|binary|audio|symbols/.test(id) ? 'seq' : id === 'grid' ? 'grid' : id === 'cards' ? 'cards' : id === 'orderbook' ? 'book' : /words|names|watch/.test(id) ? 'words' : 'other');

function MemDemo({ kind, play, paused }: { kind: DemoKind; play: number; paused: boolean }) {
  const t = useT();
  const items = kind === 'cards' ? ['7♥', 'K♠', '2♦', 'Q♣'] : kind === 'words' ? [t(L('anchor', 'çapa')), t(L('violin', 'keman')), t(L('lemon', 'limon')), t(L('bridge', 'köprü'))] : ['4', '7', '1', '9', '2'];
  const [k, setK] = useState(0);
  useEffect(() => { setK(0); }, [play, kind]);
  const total = kind === 'grid' ? 4 : kind === 'book' ? 4 : items.length;
  useEffect(() => { if (paused || k > total) return; const h = setTimeout(() => setK((x) => x + 1), 900); return () => clearTimeout(h); }, [k, paused, total]);
  if (kind === 'grid') {
    const lit = [1, 6, 11, 12];
    return <div className="grid-board" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 34px)', gap: 4 }}>{Array.from({ length: 16 }, (_, i) => <span key={i} style={{ width: 34, height: 34, borderRadius: 6, border: '1px solid var(--line-2)', background: lit.slice(0, k).includes(i) ? 'var(--mem-study)' : 'transparent', transition: 'background .3s' }} />)}</div>;
  }
  if (kind === 'book') {
    const asks: [number, number][] = [[101.2, 300], [101.3, 500], [101.4, 400]];
    let left = Math.min(k, 3) * 300;
    return (
      <table className="ob-table mono" style={{ maxWidth: 320 }}><thead><tr><th className="bid-txt">{t(L('BID', 'ALIŞ'))}</th><th className="ask-txt">{t(L('ASK', 'SATIŞ'))}</th><th className="ask-txt">{t(L('Qty', 'Adet'))}</th></tr></thead>
        <tbody>{asks.map(([p, q], i) => { const take = Math.min(q, left); left -= take; return <tr key={i}><td className="bid-px">{i === 0 ? '101.10' : ''}</td><td className="ask-px" style={{ opacity: q - take === 0 ? 0.3 : 1 }}>{p.toFixed(2)}</td><td style={{ transition: 'all .3s' }}>{q - take}</td></tr>; })}</tbody>
        <caption className="tiny faint" style={{ captionSide: 'bottom' }}>{t(L('A market buy of 900 consumes the asks from the best price upwards.', '900 adetlik piyasa alışı satışları en iyi fiyattan yukarı doğru tüketir.'))}</caption></table>
    );
  }
  if (kind === 'other') return <div className="small faint">{t(L('This game has no memorise phase: questions appear directly.', 'Bu oyunda ezberleme aşaması yok: sorular doğrudan gelir.'))}</div>;
  const shown = items[Math.min(k, items.length) - 1];
  return (
    <div className="phase-study" style={{ padding: 12, borderRadius: 10, textAlign: 'center', minHeight: 70 }}>
      {k >= 1 && k <= items.length ? <span key={k} className={`stimulus tut-flash ${kind === 'cards' ? (/[♥♦]/.test(shown) ? 'suit-red' : 'suit-black') : ''}`} style={{ fontSize: '2.4em' }}>{shown}</span> : <span className="small faint">{k === 0 ? t(L('Get ready…', 'Hazır olun…')) : t(L('Now recall in order.', 'Şimdi sırayla hatırlayın.'))}</span>}
    </div>
  );
}

export function MemoryTutorial({ id, guide, scoring, onClose }: { id: string; guide: MemGuideData; scoring: L; onClose: () => void }) {
  const kind = demoKind(id);
  const [paused, setPaused] = useState(false);
  const [play, setPlay] = useState(0);
  const steps: TutStep[] = [
    { title: L('1 · Objective', '1 · Amaç'), body: guide.objective },
    { title: L('2 · Watch the memorise phase', '2 · Ezberleme aşamasını izleyin'), body: L('The violet bar marks the memorise phase. Watch the example.', 'Mor çizgi ezberleme aşamasını gösterir. Örneği izleyin.') },
    { title: L('3 · Recall', '3 · Hatırlama'), body: guide.steps[guide.steps.length - 1] },
    { title: L('4 · Scoring and levels', '4 · Puanlama ve seviyeler'), body: scoring },
    { title: L('5 · Technique', '5 · Teknik'), body: guide.technique },
    { title: L('6 · Common mistake', '6 · Yaygın hata'), body: guide.mistakes[0] },
  ];
  return <Stepper steps={steps} onSkip={onClose} paused={paused} setPaused={setPaused} replay={() => setPlay((x) => x + 1)} render={(_, i) => (i === 1 ? <MemDemo kind={kind} play={play} paused={paused} /> : null)} />;
}
