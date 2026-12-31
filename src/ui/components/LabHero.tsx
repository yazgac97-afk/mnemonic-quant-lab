/**
 * Shared look for the learning labs (Option Structures Lab, Gambling Math Lab): a themed hero with an accuracy
 * ring, chapter cards with read state, game tiles with per-topic accuracy, a lesson reader with reading progress
 * and prev/next, and a results view. Phone-first (Galaxy Z Fold cover ≈ 360 px, open ≈ 840 px).
 */
import { AIButton } from './AIButton';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, CheckCircle2, ChevronRight, Clock3 } from 'lucide-react';
import { MODULES, type ModuleId } from '../modules';
import { L, useLang, useT } from '../../i18n';
import { Ring } from './visual';
import { Markdown } from './Markdown';

export function LabHero({ id, sub, stats, about, accuracy, theme = 'chart', compact }: {
  id: ModuleId; sub: ReactNode; stats: { k: ReactNode; v: ReactNode }[]; about?: ReactNode; accuracy?: number | null; theme?: 'felt' | 'chart';
  /** one slim line (title + accuracy) — for pages where the full summary would repeat */
  compact?: boolean;
}) {
  const t = useT();
  const m = MODULES[id];
  const Icon = m.icon;
  if (compact) return (
    <div className={`lab-banner ${theme} compact`} style={{ ['--lab-accent' as string]: m.accent }}>
      <div className="lab-banner-row">
        <div className="lab-banner-ic"><Icon size={18} strokeWidth={2.2} /></div>
        <div className="lab-banner-title"><h1>{t(m.label)}</h1></div>
        <span className="grow" />
        <b className="mono small" style={{ color: accuracy == null ? undefined : accuracy >= 0.7 ? 'var(--green)' : accuracy < 0.5 ? 'var(--red)' : undefined }}>{accuracy == null ? '—' : `${Math.round(accuracy * 100)}%`}</b>
      </div>
    </div>
  );
  return (
    <div className={`lab-banner ${theme}`} style={{ ['--lab-accent' as string]: m.accent }}>
      <div className="lab-banner-row">
        <div className="lab-banner-ic"><Icon size={24} strokeWidth={2.2} /></div>
        <div className="lab-banner-title">
          <h1>{t(m.label)}</h1>
          <div className="sub">{sub}</div>
        </div>
      </div>
      <div className="lab-banner-stats">
        <div><b className="mono" style={{ color: accuracy == null ? undefined : accuracy >= 0.7 ? 'var(--green)' : accuracy < 0.5 ? 'var(--red)' : undefined }}>{accuracy == null ? '—' : `${Math.round(accuracy * 100)}%`}</b><span>{t(L('Accuracy', 'Doğruluk'))}</span></div>
        {stats.map((s, i) => <div key={i}><b className="mono">{s.v}</b><span>{s.k}</span></div>)}
      </div>
      {about && <details className="about"><summary>{t(L('About the sources', 'Kaynaklar hakkında'))}</summary>{about}</details>}
    </div>
  );
}

// ───────── lessons read (per device; a convenience only) ─────────
const READ_KEY = 'mql.lab.read.v1';
export function useRead(): [Set<string>, (id: string) => void] {
  const [s, setS] = useState<Set<string>>(() => { try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) ?? '[]')); } catch { return new Set(); } });
  const mark = (id: string) => setS((p) => { if (p.has(id)) return p; const n = new Set(p); n.add(id); try { localStorage.setItem(READ_KEY, JSON.stringify([...n])); } catch { /* storage unavailable */ } return n; });
  return [s, mark];
}
export const readMinutes = (md: string) => Math.max(2, Math.round(md.split(/\s+/).length / 200));

export function ChapterCard({ n, title, meta, done, onClick, accent }: { n: ReactNode; title: string; meta?: ReactNode; done?: boolean; onClick: () => void; accent?: string }) {
  return (
    <button className={`chap ${done ? 'done' : ''}`} onClick={onClick} style={accent ? { ['--lab-accent' as string]: accent } : undefined}>
      <span className="chap-n">{done ? <Check size={16} strokeWidth={3} /> : n}</span>
      <span className="chap-body"><span className="chap-t">{title}</span>{meta && <span className="chap-m">{meta}</span>}</span>
      <ChevronRight size={18} className="chap-go" />
    </button>
  );
}

export function SectionHead({ icon, title, right, color }: { icon?: ReactNode; title: ReactNode; right?: ReactNode; color?: string }) {
  return (
    <div className="sec-head">
      {icon && <span className="sec-ic" style={color ? { color, background: `color-mix(in srgb, ${color} 16%, transparent)` } : undefined}>{icon}</span>}
      <strong>{title}</strong>
      <span className="grow" />
      {right}
    </div>
  );
}

/** ✓ Done mark for an exercise: how many times it was played and when last (from saved sessions). */
export function DoneTag({ info }: { info: { times: number; last: number } | null | undefined }) {
  const t = useT();
  const lang = useLang();
  if (!info) return null;
  const d = new Date(info.last).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' });
  return <span className="done-tag"><CheckCircle2 size={13} aria-hidden="true" />{t(L('Done', 'Yapıldı'))} · {info.times}× · {d}</span>;
}

export function GameTile({ icon, name, sub, acc, n, color, onClick, done }: { icon: ReactNode; name: string; sub: ReactNode; acc: number | null; n: number; color: string; onClick: () => void; done?: { times: number; last: number } | null }) {
  return (
    <button className="gtile" onClick={onClick} style={{ ['--tile' as string]: color }}>
      <span className="tile-ic">{icon}</span>
      <span className="tile-name">{name}</span>
      <span className="tile-sub">{sub}</span>
      {done && <DoneTag info={done} />}
      <span className="tile-bar"><i style={{ width: `${acc == null ? 0 : Math.round(acc * 100)}%` }} /></span>
      <span className="tile-foot mono">{acc == null ? '—' : `${Math.round(acc * 100)}%`} · {n}</span>
    </button>
  );
}

/** Lesson reader: reading-progress bar, comfortable measure, prev/next, practise button. */
export function LessonReader({ group, title, md, onBack, prev, next, practice, onRead, check }: {
  group: string; title: string; md: string; onBack: () => void; prev?: { title: string; go: () => void }; next?: { title: string; go: () => void }; practice?: () => void; onRead?: () => void;
  /** 31 Dec 2026: a quick check at the end of the lesson (QuickCheck) */
  check?: ReactNode;
}) {
  const t = useT();
  const [p, setP] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    const on = () => {
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect(); const h = r.height - window.innerHeight * 0.6;
      const v = Math.max(0, Math.min(1, -r.top / Math.max(1, h)));
      setP(v); if (v > 0.9) onRead?.();
    };
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [title]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="col fade-in" style={{ gap: 10 }}>
      <div className="read-bar"><i style={{ width: `${p * 100}%` }} /></div>
      <div className="q-top">
        <button className="btn sm ghost" data-back onClick={onBack}>← {t(L('Topic library', 'Konu kütüphanesi'))}</button>
        <span className="grow" />
        <span className="pill"><Clock3 size={12} style={{ verticalAlign: -2 }} /> {readMinutes(md)} {t(L('min', 'dk'))}</span>
      </div>
      <article className="reader" ref={ref}>
        <div className="reader-kicker">{group}</div>
        <h1 className="reader-title">{title}</h1>
        <Markdown text={md} className="md-reader" />
      </article>
      {check}
      <div className="row wrap gap-s">
        <AIButton label={L('Explain the intuition', 'Sezgiyi açıkla')} context={`Lesson: ${title}\n\n${md.slice(0, 6000)}`} suggestions={[t(L('Explain the key idea of this lesson in plain words', 'Bu dersin ana fikrini sade dille anlat'))]} local={md} />
        <AIButton label={L('Find a memory hook', 'Hafıza tekniği bul')} context={`Lesson: ${title}\n\n${md.slice(0, 6000)}`} suggestions={[t(L('Give me a vivid image or story to remember the main formula of this lesson', 'Bu dersin ana formülünü hatırlamak için canlı bir imge ya da hikâye ver'))]} local={md} />
      </div>
      {practice && <button className="btn primary next-btn" onClick={() => { onRead?.(); practice(); }}>{t(L('Practise this lesson', 'Bu dersi çalış'))} →</button>}
      <div className="reader-nav">
        {prev ? <button className="lrow" onClick={prev.go}><span className="go" style={{ marginLeft: 0 }}>‹</span><span><span className="s">{t(L('Previous', 'Önceki'))}</span><span className="t" style={{ display: 'block' }}>{prev.title}</span></span></button> : <span />}
        {next ? <button className="lrow" style={{ textAlign: 'right' }} onClick={() => { onRead?.(); next.go(); }}><span style={{ flex: 1 }}><span className="s">{t(L('Next', 'Sonraki'))}</span><span className="t" style={{ display: 'block' }}>{next.title}</span></span><span className="go">›</span></button> : <span />}
      </div>
    </div>
  );
}

/** End-of-run summary: score ring, verdict and per-topic bars. */
export function ResultsView({ title, items, topicName, onDone, children }: { title: string; items: { topic: string; ok: boolean }[]; topicName: (t: string) => string; onDone: () => void; children?: ReactNode }) {
  const t = useT();
  const n = items.length, k = items.filter((d) => d.ok).length, v = n ? k / n : 0;
  const by = new Map<string, { n: number; k: number }>();
  for (const d of items) { const x = by.get(d.topic) ?? { n: 0, k: 0 }; x.n++; if (d.ok) x.k++; by.set(d.topic, x); }
  const verdict = v >= 0.9 ? t(L('Outstanding', 'Mükemmel')) : v >= 0.75 ? t(L('Strong', 'Güçlü')) : v >= 0.5 ? t(L('Getting there', 'Yolunda')) : t(L('Keep drilling', 'Çalışmaya devam'));
  return (
    <div className="col fade-in" style={{ gap: 10 }}>
      <div className="panel results">
        <Ring value={v} size={104} stroke={8} color={v >= 0.75 ? 'var(--green)' : v >= 0.5 ? 'var(--amber)' : 'var(--red)'}>
          <span className="mono" style={{ fontSize: 22, fontWeight: 700 }}>{Math.round(v * 100)}%</span>
        </Ring>
        <div>
          <div className="small muted">{title}</div>
          <div className="results-verdict">{verdict}</div>
          <div className="mono">{k} / {n} {t(L('correct', 'doğru'))}</div>
        </div>
      </div>
      {by.size > 1 && (
        <div className="panel tight col" style={{ gap: 6 }}>
          {[...by.entries()].sort((a, b) => a[1].k / a[1].n - b[1].k / b[1].n).map(([tp, x]) => (
            <div key={tp} className="bar-row"><span>{topicName(tp)}</span><span className="tile-bar"><i style={{ width: `${(100 * x.k) / x.n}%`, background: x.k / x.n >= 0.75 ? 'var(--green)' : x.k / x.n >= 0.5 ? 'var(--amber)' : 'var(--red)' }} /></span><span className="mono small">{x.k}/{x.n}</span></div>
          ))}
        </div>
      )}
      {children}
      <button className="btn primary next-btn" data-back onClick={onDone}>{t(L('Done', 'Bitti'))}</button>
    </div>
  );
}
