/**
 * Mistake Notebook. Every wrong answer from the question runner is stored with its generator, seed and level,
 * so the identical question can be rebuilt and retried. Error tags are hypotheses from the checker, shown as such.
 */
import { useMemo, useState } from 'react';
import { setState, useAppState, type MistakeRecord } from '../../core/store';
import { ANY_GEN, buildQuestion } from '../../engines/registry';
import { ERROR_LABELS, type ErrorTag } from '../../engines/math/check';
import { addCard } from '../../core/cards';
import { L, Lf, useLang, useT } from '../../i18n';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { QuestionRunner } from '../components/QuestionRunner';
import { fmtMs } from '../components/kit';
import { RotateCcw, Check, Undo2, BookmarkPlus, Target, Search, CalendarClock, Sparkles } from 'lucide-react';
import { AddCardButton } from './gamble/AddCard';
import { genGQ, checkGQ, gAnswerText, gDiagnose, GROUP_NAME, TOPIC_BY_ID, type GGroup, type GQ, type GTopic } from '../../engines/gamble/questions';
import { diagnoseMul, parseMul } from '../../engines/math/diagnose';
import { CATEGORIES } from '../../engines/math/all';
import { Runner } from './optlab/Runner';
import { Markdown } from '../components/Markdown';
import { AskAI } from '../components/AskAI';
import { MathText } from '../mathText';
import { isRetryDue, retryAt, reviewSeed } from '../../core/daily';

type Status = 'open' | 'due' | 'resolved' | 'all';
type Run = { kind: 'replay'; items: { gen: string; seed: number; level: number }[] } | { kind: 'similar'; gens: string[] } | { kind: 'gamble'; items: { topic: GTopic; seed: number; level: number }[] };

const canRebuild = (m: MistakeRecord) => !!m.gen && m.seed != null && m.difficulty != null && !!ANY_GEN[m.gen];
/** Gambling questions (gen "gamble:<topic>") are rebuilt by the gambling engine. */
const isG = (m: MistakeRecord) => !!m.gen?.startsWith('gamble:') && m.seed != null && m.difficulty != null && !!TOPIC_BY_ID[m.gen.slice(7) as GTopic];
const gq = (m: MistakeRecord): GQ | null => { try { return genGQ(m.gen!.slice(7) as GTopic, m.seed!, m.difficulty!); } catch { return null; } };

export default function Mistakes({ sub }: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const mistakes = useAppState((s) => s.mistakes);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<Status>(sub === 'due' || sub === 'resolved' || sub === 'all' ? sub : 'open');
  const [mod, setMod] = useState('all');
  const [tag, setTag] = useState('all');
  const [gen, setGen] = useState('all');
  const [run, setRun] = useState<Run | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const now = Date.now();

  // Prompt and answer in the current language when the question can be rebuilt; stored text otherwise.
  const view = useMemo(() => mistakes.map((m) => {
    if (isG(m)) { const g = gq(m); return g ? { m, prompt: g.prompt, answer: gAnswerText(g), g } : { m, prompt: m.prompt, answer: m.answer }; }
    if (!canRebuild(m)) return { m, prompt: m.prompt, answer: m.answer };
    try {
      const qq = buildQuestion(m.gen!, m.seed!, m.difficulty!);
      return { m, prompt: qq.prompt[lang], answer: qq.answerText[lang] };
    } catch {
      return { m, prompt: m.prompt, answer: m.answer };
    }
  }), [mistakes, lang]);

  const modules = [...new Set(mistakes.map((m) => m.module))];
  const gens = [...new Set(mistakes.map((m) => m.gen).filter(Boolean) as string[])];
  const tags = [...new Set(mistakes.flatMap((m) => m.tags))];
  // No more one big "No tag" pile: an untagged entry is grouped by what can be checked from its own answer
  // (a matching slip pattern), otherwise by its topic group. The stored record is not changed.
  const derivedTag = (m: MistakeRecord): string => {
    if (m.tags.length) return m.tags[0];
    if (m.kind === 'skipped' || m.kind === 'timeout') return m.kind;
    const g = isG(m) ? gq(m) : null;
    if (g) { const d = gDiagnose(g, m.given); if (d) return `g:${d}`; return `topic:${TOPIC_BY_ID[g.topic]?.group ?? 'other'}`; }
    const pair = parseMul(m.prompt); const n = Number(m.given);
    if (pair && Number.isFinite(n)) { const dx = diagnoseMul(pair[0], pair[1], n); if (dx?.hypothesis) return 'added-square'; }
    return m.gen && ANY_GEN[m.gen] ? `cat:${ANY_GEN[m.gen].category}` : 'untagged';
  };
  const needle = q.trim().toLowerCase();
  const rows = view.filter(({ m, prompt }) =>
    (status === 'all' || (status === 'open' ? !m.resolved : status === 'due' ? isRetryDue(m, now) : !!m.resolved)) &&
    (mod === 'all' || m.module === mod) &&
    (tag === 'all' || m.tags.includes(tag) || (!m.tags.length && derivedTag(m) === tag)) &&
    (gen === 'all' || m.gen === gen) &&
    (!needle || prompt.toLowerCase().includes(needle) || (m.note ?? '').toLowerCase().includes(needle) || (m.gen ?? '').toLowerCase().includes(needle)));

  const open = mistakes.filter((m) => !m.resolved);
  const byTag = Object.entries(open.reduce<Record<string, number>>((a, m) => { for (const x of m.tags.length ? m.tags : [derivedTag(m)]) a[x] = (a[x] ?? 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]);
  const byGen = Object.entries(open.reduce<Record<string, number>>((a, m) => { if (m.gen) a[m.gen] = (a[m.gen] ?? 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const DERIVED: Record<string, L> = {
    'g:rounding': L('Rounding / precision', 'Yuvarlama / hassasiyet'), 'g:ratio-swap': L('Ratio upside down', 'Oran ters çevrilmiş'), 'g:pct-scale': L('Percent vs decimal (×100)', 'Yüzde ile ondalık (×100)'),
    'added-square': L('Added d² instead of subtracting', 'd²’yi çıkarmak yerine ekleme'), timeout: L('Time ran out', 'Süre doldu'), skipped: L('Skipped', 'Atlandı'),
    'user:careless': L('Careless slip', 'Dikkatsizlik'), 'user:method': L('Did not know the method', 'Yöntemi bilmiyordum'), 'user:misread': L('Misread the question', 'Soruyu yanlış okudum'), 'user:pressure': L('Time pressure', 'Süre baskısı'),
  };
  const tagName = (x: string) => (x in ERROR_LABELS ? t(ERROR_LABELS[x as ErrorTag]) : DERIVED[x] ? t(DERIVED[x])
    : x.startsWith('topic:') ? t(L('Topic', 'Konu')) + ': ' + (GROUP_NAME[x.slice(6) as GGroup]?.[lang === 'tr' ? 1 : 0] ?? x.slice(6))
    : x.startsWith('cat:') ? t(L('Area', 'Alan')) + ': ' + (CATEGORIES.find((c) => c.id === x.slice(4)) ? t(CATEGORIES.find((c) => c.id === x.slice(4))!.name) : x.slice(4))
    : x === 'untagged' ? t(L('No tag', 'Etiket yok')) : x);
  const QUICK_TAGS = ['user:careless', 'user:method', 'user:misread', 'user:pressure'];
  const genName = (id: string) => (ANY_GEN[id] ? t(ANY_GEN[id].name) : id.startsWith('gamble:') && TOPIC_BY_ID[id.slice(7) as GTopic] ? (lang === 'tr' ? TOPIC_BY_ID[id.slice(7) as GTopic].tr : TOPIC_BY_ID[id.slice(7) as GTopic].en) : id);
  const dueNow = open.filter((m) => isRetryDue(m, now));
  const [why, setWhy] = useState<string | null>(null);

  const update = (id: string, fn: (m: MistakeRecord) => void) => setState((s) => { const m = s.mistakes.find((x) => x.id === id); if (m) fn(m); });

  if (run?.kind === 'gamble') {
    const items = run.items;
    return <Runner<GQ> title={t(L('Mistake retry', 'Hata tekrarı'))} make={(i) => genGQ(items[i].topic, items[i].seed, items[i].level)} count={items.length} game="retry" prefix="gamble" accent="#e8c46a" check={checkGQ} answerOf={gAnswerText} topicName={(x) => { const d = TOPIC_BY_ID[x as GTopic]; return d ? [d.en, d.tr] : [x, x]; }} onExit={() => setRun(null)} />;
  }
  if (run) {
    return run.kind === 'replay'
      ? <QuestionRunner module="math" game="mistakes:retry" mode="learn" gens={[...new Set(run.items.map((i) => i.gen))]} replay={run.items} title={L('Mistake retry', 'Hata tekrarı')} onExit={() => setRun(null)} />
      : <QuestionRunner module="math" game="mistakes:similar" mode="unlimited" gens={run.gens} title={L('Targeted practice', 'Hedefli pratik')} onExit={() => setRun(null)} />;
  }

  // delayed review: new numbers once the identical question was answered right (see reviewSeed)
  const replayable = rows.filter(({ m }) => canRebuild(m) && !m.resolved).slice(0, 20).map(({ m }) => ({ gen: m.gen!, seed: reviewSeed(m), level: m.difficulty! }));
  const gReplayable = rows.filter(({ m }) => isG(m) && !m.resolved).slice(0, 20).map(({ m }) => ({ topic: m.gen!.slice(7) as GTopic, seed: reviewSeed(m), level: m.difficulty! }));
  const similarGens = [...new Set(rows.filter(({ m }) => canRebuild(m)).map(({ m }) => m.gen!))];

  return (
    <div className="col fade-in">
      <ModuleHeader id="mistakes" chips={[
        { k: t(L('Open', 'Açık')), v: open.length },
        { k: t(L('Due today', 'Bugün tekrar')), v: dueNow.length },
        { k: t(L('Resolved', 'Çözüldü')), v: mistakes.length - open.length },
        { k: t(L('Retried', 'Tekrar denenen')), v: mistakes.filter((m) => m.attempts.length).length },
      ]} />

      {mistakes.length === 0 ? (
        <div className="panel"><p className="muted">{t(L('No mistakes recorded yet. Wrong answers from Mental Math, the Arena drills and Advanced Mathematics land here automatically, with the exact question so you can retry it.', 'Henüz kayıtlı hata yok. Zihinsel Matematik, Arena alıştırmaları ve İleri Matematik’teki yanlış cevaplar, aynı soruyu tekrar deneyebilmeniz için otomatik olarak buraya düşer.'))}</p>
          <p className="muted small">{t(L('Gambling practice and tests are recorded too. A missed question comes back one day later (the same numbers); after one correct answer it comes back three days later with new numbers of the same kind. It closes after two correct answers in a row, at least one of them on new numbers — repeating the same question is not mastery.', 'Kumar alıştırma ve testleri de kaydedilir. Yanlış yapılan soru bir gün sonra aynı sayılarla tekrar gelir; bir doğru cevaptan sonra üç gün sonra aynı türden yeni sayılarla gelir. Art arda iki doğru cevapla kapanır — en az biri yeni sayılarla olmalı; aynı soruyu tekrarlamak ustalık sayılmaz.'))}</p></div>
      ) : (
        <>
          <div className="grid g2">
            <div className="panel">
              <div className="panel-head"><h2>{t(L('Where the open mistakes cluster', 'Açık hataların yoğunlaştığı yerler'))}</h2></div>
              <div className="small faint">{t(L('Error types are the checker’s best guess from your answer, not a certainty.', 'Hata türleri, kontrolcünün cevabınızdan yaptığı en iyi tahmindir; kesinlik değildir.'))}</div>
              <div className="col gap-s mt">
                {byTag.map(([k, v]) => (
                  <button key={k} className="row between btn sm ghost" onClick={() => { setTag(k); setStatus('open'); }}>
                    <span>{tagName(k)}</span><span className="mono">{v}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="panel">
              <div className="panel-head"><h2>{t(L('Drills with the most open mistakes', 'En çok açık hatası olan alıştırmalar'))}</h2></div>
              <div className="col gap-s">
                {byGen.length === 0 && <span className="small muted">—</span>}
                {byGen.map(([k, v]) => (
                  <div key={k} className="row between">
                    <button className="btn sm ghost" onClick={() => { setGen(k); setStatus('open'); }}>{genName(k)}</button>
                    <span className="row gap-s"><span className="mono">{v}</span><button className="btn sm" onClick={() => setRun({ kind: 'similar', gens: [k] })}><Target size={14} /> {t(L('Practise', 'Çalış'))}</button></span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="row wrap gap-s">
              <label className="row gap-s" style={{ flex: '1 1 220px' }}>
                <Search size={15} />
                <input className="input" placeholder={t(L('Search prompt, note or drill', 'Soru, not veya alıştırmada ara'))} value={q} onChange={(e) => setQ(e.target.value)} />
              </label>
              <select value={status} onChange={(e) => setStatus(e.target.value as Status)} aria-label="status">
                <option value="open">{t(L('Open', 'Açık'))}</option>
                <option value="due">{t(L('Due for retry today', 'Bugün tekrar zamanı gelenler'))}</option>
                <option value="resolved">{t(L('Resolved', 'Çözüldü'))}</option>
                <option value="all">{t(L('All', 'Tümü'))}</option>
              </select>
              <select value={mod} onChange={(e) => setMod(e.target.value)} aria-label="module">
                <option value="all">{t(L('All modules', 'Tüm modüller'))}</option>
                {modules.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
              <select value={tag} onChange={(e) => setTag(e.target.value)} aria-label="error type">
                <option value="all">{t(L('All error types', 'Tüm hata türleri'))}</option>
                {tags.map((x) => <option key={x} value={x}>{tagName(x)}</option>)}
              </select>
              <select value={gen} onChange={(e) => setGen(e.target.value)} aria-label="drill">
                <option value="all">{t(L('All drills', 'Tüm alıştırmalar'))}</option>
                {gens.map((x) => <option key={x} value={x}>{genName(x)}</option>)}
              </select>
            </div>
            <div className="row wrap gap-s mt">
{(replayable.length > 0 || !gReplayable.length) && <button className="btn primary" disabled={!replayable.length} onClick={() => setRun({ kind: 'replay', items: replayable })}>
                <RotateCcw size={15} /> {t(Lf('Retry {0} exact questions', '{0} sorunun aynısını tekrar dene', replayable.length))}
              </button>}
              {gReplayable.length > 0 && <button className="btn primary" onClick={() => setRun({ kind: 'gamble', items: gReplayable })}>
                <RotateCcw size={15} /> {t(Lf('Retry {0} gambling questions', '{0} kumar sorusunu tekrar dene', gReplayable.length))}
              </button>}
{(similarGens.length > 0 || !gReplayable.length) && <button className="btn" disabled={!similarGens.length} onClick={() => setRun({ kind: 'similar', gens: similarGens })}>
                <Target size={15} /> {t(Lf('New questions from these {0} drills', 'Bu {0} alıştırmadan yeni sorular', similarGens.length))}
              </button>}
              <span className="small faint">{t(L('Two correct retries in a row close an entry automatically.', 'Art arda iki doğru tekrar kaydı otomatik kapatır.'))}</span>
            </div>
            {flash && <div className="small mt" role="status">{flash}</div>}
          </div>

          <div className="col gap-s">
            {rows.length === 0 && <div className="panel muted small">{t(L('Nothing matches these filters.', 'Bu filtrelere uyan kayıt yok.'))}</div>}
            {rows.slice(0, 200).map(({ m, prompt, answer, g }) => {
              const lastTwo = m.attempts.slice(-2);
              const nextAt = m.resolved ? null : retryAt(m);
              return (
                <div key={m.id} className="panel tight" style={m.resolved ? { opacity: 0.7 } : undefined}>
                  <div className="row between wrap gap-s">
                    <div className="row gap-s wrap small">
                      <span className="tag">{m.gen ? genName(m.gen) : m.module}</span>
                      {m.difficulty != null && <span className="tag">L{m.difficulty}</span>}
                      {m.tags.map((x) => <span key={x} className="tag amber" title={t(L('Hypothesis', 'Hipotez'))}>{tagName(x)}?</span>)}
                      {m.resolved && <span className="tag green">{t(L('resolved', 'çözüldü'))}</span>}
                      <span className="faint">{new Date(m.t).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB')}</span>
                    </div>
                    <div className="row gap-s">
                      {canRebuild(m) && <button className="btn sm" onClick={() => setRun({ kind: 'replay', items: [{ gen: m.gen!, seed: m.seed!, level: m.difficulty! }] })}><RotateCcw size={14} /> {t(L('Retry', 'Tekrar'))}</button>}
                      {isG(m) && <button className="btn sm" onClick={() => setRun({ kind: 'gamble', items: [{ topic: m.gen!.slice(7) as GTopic, seed: m.seed!, level: m.difficulty! }] })}><RotateCcw size={14} /> {t(L('Retry', 'Tekrar'))}</button>}
                      <button className="btn sm ghost" aria-expanded={why === m.id} onClick={() => setWhy(why === m.id ? null : m.id)}><Sparkles size={14} /> {t(L('Why wrong?', 'Neden yanlış?'))}</button>
                      {g ? <AddCardButton q={g} /> : <button className="btn sm ghost" onClick={() => {
                        const ok = addCard('custom:mistakes', { en: prompt, tr: prompt }, { en: answer, tr: answer }, canRebuild(m) ? `q:${m.gen}:${m.seed}:${m.difficulty}` : `mistake:${m.id}`);
                        setFlash(ok ? t(L('Card added to the “Mistakes” deck.', 'Kart “Hatalar” destesine eklendi.')) : t(L('That question is already a card.', 'Bu soru zaten bir kart.')));
                      }}><BookmarkPlus size={14} /> {t(L('Card', 'Kart'))}</button>}
                      {m.resolved
                        ? <button className="btn sm ghost" onClick={() => update(m.id, (x) => { x.resolved = false; })}><Undo2 size={14} /> {t(L('Reopen', 'Yeniden aç'))}</button>
                        : <button className="btn sm ghost" onClick={() => update(m.id, (x) => { x.resolved = true; })}><Check size={14} /> {t(L('Resolve', 'Çözüldü'))}</button>}
                    </div>
                  </div>
                  <div className="mt" style={{ fontSize: 'calc(1rem * var(--fs-q, 1))' }}>{g || /\$/.test(prompt) ? <Markdown text={prompt} /> : <MathText text={prompt} />}</div>
                  <div className="row wrap gap-s small mt">
                    <span>{t(L('Your answer', 'Cevabınız'))}: <span className="mono" style={{ color: 'var(--red)' }}>{m.given || '∅'}</span></span>
                    <span>{t(L('Correct', 'Doğru'))}: <span className="mono" style={{ color: 'var(--green)' }}><MathText text={answer} /></span></span>
                    {nextAt != null && <span className="row gap-s" style={{ color: nextAt <= now ? 'var(--amber)' : undefined }}><CalendarClock size={13} />{nextAt <= now ? t(L('retry due', 'tekrar zamanı')) : t(Lf('next retry {0}', 'sonraki tekrar {0}', new Date(nextAt).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' })))}</span>}
                    <span className="faint">{fmtMs(m.ms)}</span>
                    {!m.resolved && <span className="row gap-s wrap qtags" aria-label={t(L('Quick tag', 'Hızlı etiket'))}>
                      {QUICK_TAGS.map((k) => { const on = m.tags.includes(k); return <button key={k} className={`qtag ${on ? "on" : ""}`} aria-pressed={on} onClick={() => update(m.id, (x) => { x.tags = on ? x.tags.filter((y) => y !== k) : [...x.tags, k]; })}>{tagName(k)}</button>; })}
                    </span>}
                    {m.attempts.length > 0 && (
                      <span className="faint">{t(Lf('{0} retries · last: {1}', '{0} tekrar · son: {1}', m.attempts.length, lastTwo.map((a) => (a.correct ? '✓' : '✗')).join(' ')))}</span>
                    )}
                  </div>
                  {why === m.id && (
                    <div className="col gap-s mt">
                      {g && <div className="panel tight small"><strong>{t(L('Worked solution', 'Çözüm'))}</strong><ol style={{ margin: '6px 0 0', paddingLeft: 18 }}>{g.solution.map((x, j) => <li key={j}><Markdown text={x} /></li>)}</ol></div>}
                      <AskAI context={`Question:\n${prompt}\n\nCorrect answer: ${answer}\nMy (wrong) answer: ${m.given || '(blank)'}${g ? `\n\nWorked solution:\n${g.solution.map((x, j) => `${j + 1}. ${x}`).join('\n')}\n\nRationale: ${g.rationale}` : ''}`}
                        suggestions={lang === 'tr' ? ['Neden yanlış yaptım? Hangi adımda hata yapmış olabilirim?', 'Bunu hızlı çözmenin kısayolu ne?', 'Bir dahaki sefere nasıl hatırlarım?'] : ['Why was my answer wrong? Which step did I probably miss?', 'What is the shortcut for this?', 'How do I remember this next time?']} />
                    </div>
                  )}
                  <textarea className="mt" rows={1} style={{ width: '100%' }} placeholder={t(L('Note: what went wrong, the method to use next time…', 'Not: ne yanlış gitti, bir dahaki yöntem…'))}
                    defaultValue={m.note ?? ''} onBlur={(e) => { const v = e.target.value.trim(); if (v !== (m.note ?? '')) update(m.id, (x) => { x.note = v || undefined; }); }} />
                </div>
              );
            })}
            {rows.length > 200 && <div className="small faint">{t(Lf('Showing the 200 most recent of {0}. Narrow the filters to see the rest.', '{0} kaydın en yeni 200’ü gösteriliyor. Gerisini görmek için filtreleri daraltın.', rows.length))}</div>}
          </div>
        </>
      )}
    </div>
  );
}
