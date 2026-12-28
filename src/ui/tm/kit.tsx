/** Building blocks of the Trader Math navigation: page head, hub (search · bookmarks · categories · grid/list), cards, segments, chart. */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Search, Bookmark, LayoutGrid, List } from 'lucide-react';
import { L, useT } from '../../i18n';
type LT = L;
import { setState, useAppState } from '../../core/store';
import { artSvg } from './art';

export const fold = (x: string) => x.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');

export function Art({ id, cls = '' }: { id: string; cls?: string }) {
  return <div className={`tm-ilu ${cls}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: artSvg(id) }} />;
}

/** Page head: optional "← CRUMB" (also what the back gesture presses), title, lead, right-side control. */
export function Head({ title, lead, crumb, right }: { title: ReactNode; lead?: ReactNode; crumb?: { label: LT; onClick: () => void }; right?: ReactNode }) {
  const t = useT();
  return (
    <header className="tm-ph">
      <div className="tm-ph-l">
        {crumb && <button className="tm-crumb" data-back onClick={crumb.onClick}>← {t(crumb.label).toLocaleUpperCase(document.documentElement.lang === 'tr' ? 'tr-TR' : 'en-US')}</button>}
        <h1 className="tm-h1">{title}</h1>
        {lead && <p className="tm-lead">{lead}</p>}
      </div>
      {right && <div className="tm-ph-r">{right}</div>}
    </header>
  );
}

/** Bookmarks share the existing favourites list (keys "tm:<id>"), so they follow backups and sync. */
export const useBookmarks = () => useAppState((s) => s.settings.favorites.filter((k) => k.startsWith('tm:')).map((k) => k.slice(3)));
export const toggleBookmark = (id: string) => setState((s) => { const k = 'tm:' + id; s.settings.favorites = s.settings.favorites.includes(k) ? s.settings.favorites.filter((x) => x !== k) : [...s.settings.favorites, k]; });
export function MarkBtn({ id }: { id: string }) {
  const t = useT();
  const on = useBookmarks().includes(id);
  const label = t(on ? L('Remove bookmark', 'Yer imini kaldır') : L('Bookmark', 'Yer imi ekle'));
  return (
    <button className={`tm-rb ${on ? 'on' : ''}`} aria-pressed={on} aria-label={label} title={label} onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleBookmark(id); }}>
      <Bookmark size={17} fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}

export interface CardDef {
  id: string; art: string; title: LT; blurb: LT; meta?: ReactNode; cta?: LT; onOpen: () => void; done?: boolean; search?: string;
  /** 28 Dec 2026: an icon instead of the shared illustration, the module's progress (0–100) and status */
  icon?: ReactNode; accent?: string; pct?: number | null; status?: 'new' | 'started' | 'done' | 'skipped';
}
export type StatusFilter = 'all' | 'new' | 'started' | 'done' | 'skipped';

export function Card({ c }: { c: CardDef }) {
  const t = useT();
  return (
    <button className={`tm-card ${c.status === 'skipped' ? 'is-skipped' : ''}`} onClick={c.onOpen} style={c.accent ? { ['--acc' as string]: c.accent } : undefined}>
      {c.icon ? <div className="tm-ilu tm-ico" aria-hidden="true">{c.icon}{c.pct != null && <Ring pct={c.pct} />}</div> : <Art id={c.art} />}
      <span className="tm-cb">
        <b className="tm-ct">{t(c.title)}{(c.done || c.status === 'done') && <span className="tm-done" aria-label={t(L('done', 'yapıldı'))}>✓</span>}{c.status === 'skipped' && <span className="tm-skip">{t(L('skipped', 'atlandı'))}</span>}</b>
        <span className="tm-bl">{t(c.blurb)}</span>
        <span className="tm-cf"><span className="tm-meta">{c.meta}</span><span className="tm-go">{t(c.cta ?? L('Start', 'Başla'))} →</span></span>
      </span>
    </button>
  );
}

/** progress ring drawn on module cards */
export function Ring({ pct, size = 46 }: { pct: number; size?: number }) {
  const r = size / 2 - 4, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct));
  return (
    <svg className="tm-ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label={`${p}%`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity=".18" strokeWidth="4" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--acc, #e2b93b)" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(c * p) / 100} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x="50%" y="54%" textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="700" fill="currentColor">{p}%</text>
    </svg>
  );
}
export interface HubSection { id: string; title: LT; desc: LT; cards: CardDef[] }
// per-hub view state, kept while the app is open so that Back returns to the same place
const HUB: Record<string, { cat: string; q: string; fav: boolean; y: number; sf?: StatusFilter }> = {};
const OPEN_KEY = (k: string) => `mql.tm.open.${k}`;
const VIEW_KEY = 'mql.tm.view';

export function Hub({ hubKey, sections, placeholder, top, collapsible, statusFilter }: { hubKey: string; sections: HubSection[]; placeholder: LT; top?: ReactNode; collapsible?: boolean; statusFilter?: boolean }) {
  const t = useT();
  const st = (HUB[hubKey] ??= { cat: '', q: '', fav: false, y: 0 });
  const [cat, setCat] = useState(st.cat);
  const [q, setQ] = useState(st.q);
  const [fav, setFav] = useState(st.fav);
  const [sf, setSf] = useState<StatusFilter>(st.sf ?? 'all');
  // collapsible hubs: which sections are open (first one by default), kept on this device
  const [open, setOpen] = useState<Set<string>>(() => { try { const v = JSON.parse(localStorage.getItem(OPEN_KEY(hubKey)) ?? 'null'); if (Array.isArray(v)) return new Set(v); } catch { /* */ } return new Set(sections.slice(0, 1).map((x) => x.id)); });
  const toggleOpen = (id: string) => setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); try { localStorage.setItem(OPEN_KEY(hubKey), JSON.stringify([...n])); } catch { /* */ } return n; });
  const [view, setView] = useState<'grid' | 'list'>(() => { try { return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid'; } catch { return 'grid'; } });
  const marks = useBookmarks();
  useEffect(() => { Object.assign(st, { cat, q, fav, sf }); }, [cat, q, fav, sf, st]);
  useEffect(() => {
    const main = document.querySelector('.main');
    if (st.y && main) { const y = st.y; st.y = 0; requestAnimationFrame(() => main.scrollTo?.(0, y)); }
    return () => { const m = document.querySelector('.main'); st.y = m?.scrollTop ?? 0; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const all = sections.reduce((a, s) => a + s.cards.length, 0);
  const needle = fold(q.trim());
  const shown = useMemo(() => sections.map((s) => ({ ...s, cards: s.cards.filter((c) => (!fav || marks.includes(c.id)) && (sf === 'all' || (c.status ?? (c.done ? 'done' : 'new')) === sf) && (!needle || needle.split(/\s+/).every((w) => fold(`${c.title.en} ${c.title.tr} ${c.blurb.en} ${c.blurb.tr} ${c.search ?? ''}`).includes(w)))) })).filter((s) => (!cat || s.id === cat) && s.cards.length), [sections, fav, marks, needle, cat, sf]);
  const setV = (v: 'grid' | 'list') => { setView(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* */ } };
  return (
    <>
      {top}
      <div className="tm-tools">
        <label className="tm-sbx"><Search size={17} aria-hidden="true" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(placeholder)} aria-label={t(placeholder)} /></label>
        <button className={`tm-rb ${fav ? 'on' : ''}`} aria-pressed={fav} title={t(L('Bookmarked only', 'Yalnızca yer imleri'))} aria-label={t(L('Bookmarked only', 'Yalnızca yer imleri'))} onClick={() => setFav(!fav)}><Bookmark size={17} fill={fav ? 'currentColor' : 'none'} /></button>
        <div className="tm-vt" role="group" aria-label={t(L('View', 'Görünüm'))}>
          <button className={view === 'grid' ? 'on' : ''} aria-pressed={view === 'grid'} aria-label={t(L('Grid', 'Izgara'))} title={t(L('Grid', 'Izgara'))} onClick={() => setV('grid')}><LayoutGrid size={17} /></button>
          <button className={view === 'list' ? 'on' : ''} aria-pressed={view === 'list'} aria-label={t(L('List', 'Liste'))} title={t(L('List', 'Liste'))} onClick={() => setV('list')}><List size={17} /></button>
        </div>
      </div>
      <div className="tm-hc" role="group" aria-label={t(L('Categories', 'Kategoriler'))}>
        {[{ id: '', title: L('All', 'Tümü'), n: all }, ...sections.map((s) => ({ id: s.id, title: s.title, n: s.cards.length }))].map((c) => (
          <button key={c.id} className={`tm-chip ${cat === c.id ? 'on' : ''}`} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{t(c.title)}<span> [{c.n}]</span></button>
        ))}
      </div>
      {statusFilter && (
        <div className="tm-hc tm-sf" role="group" aria-label={t(L('Show', 'Göster'))}>
          {([['all', L('All', 'Tümü')], ['new', L('Not started', 'Başlanmamış')], ['started', L('In progress', 'Devam eden')], ['done', L('Finished', 'Tamamlanan')], ['skipped', L('Skipped', 'Atlanan')]] as [StatusFilter, LT][]).map(([v, l]) => (
            <button key={v} className={`tm-chip soft ${sf === v ? 'on' : ''}`} aria-pressed={sf === v} onClick={() => setSf(v)}>{t(l)}</button>
          ))}
        </div>
      )}
      {shown.map((s) => {
        const isOpen = !collapsible || !!needle || !!cat || sf !== 'all' || fav || open.has(s.id);
        const doneN = s.cards.filter((c) => c.done || c.status === 'done').length;
        return (
          <section className={`tm-sec ${collapsible ? 'collapsible' : ''} ${isOpen ? 'open' : ''}`} key={s.id}>
            {collapsible ? (
              <button className="tm-sec-h" aria-expanded={isOpen} onClick={() => toggleOpen(s.id)}>
                <span className="tm-sec-t"><h2>{t(s.title)}</h2><span className="tm-sec-n">{doneN}/{s.cards.length}</span></span>
                <span className="tm-sec-c" aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
            ) : <h2>{t(s.title)}</h2>}
            {isOpen && <p className="tm-sd">{t(s.desc)}</p>}
            {isOpen && <div className={`tm-grid ${view === 'list' ? 'aslist' : ''}`}>{s.cards.map((c) => <Card key={c.id} c={c} />)}</div>}
          </section>
        );
      })}
      {!shown.length && <p className="tm-empty">{fav && !marks.length ? t(L('No bookmarks yet. Open a topic and press the bookmark icon to keep it here.', 'Henüz yer imi yok. Bir konuyu açıp yer imi simgesine bas, burada dursun.')) : t(L('Nothing matches.', 'Eşleşen bir şey yok.'))}</p>}
    </>
  );
}

/** Segmented control (radio group). */
export function Segs<V extends string>({ opts, value, onChange, soft }: { opts: [V, LT][]; value: V; onChange: (v: V) => void; soft?: boolean }) {
  const t = useT();
  return (
    <div className={`tm-sgm ${soft ? 'soft' : ''}`} role="radiogroup">
      {opts.map(([v, l]) => <button key={v} role="radio" aria-checked={v === value} className={v === value ? 'on' : ''} onClick={() => onChange(v)}>{t(l)}</button>)}
    </div>
  );
}

/** Score chart: one point per session (or per day), dashed line = average. */
export function ScoreChart({ pts, fmt, label }: { pts: { v: number; t: number }[]; fmt: (v: number) => string; label: string }) {
  const W = 640, H = 220, l = 54, r = 14, tp = 16, b = 28;
  const vs = pts.map((p) => p.v);
  const lo = 0, hi = Math.max(100, ...vs);
  const x = (i: number) => (pts.length === 1 ? (l + W - r) / 2 : l + ((W - r - l) * i) / (pts.length - 1));
  const y = (v: number) => H - b - ((H - b - tp) * (v - lo)) / (hi - lo);
  const avg = vs.reduce((a, c) => a + c, 0) / Math.max(1, vs.length);
  const day = (q: number) => new Date(q).toLocaleDateString(document.documentElement.lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' });
  return (
    <div className="tm-chart" role="img" aria-label={label}>
      <svg viewBox={`0 0 ${W} ${H}`}>
        {[0, 25, 50, 75, 100].map((v) => <g key={v}><line x1={l} x2={W - r} y1={y(v)} y2={y(v)} className={v === 0 ? 'z' : 'g'} /><text x={l - 8} y={y(v) + 4} textAnchor="end">{fmt(v)}</text></g>)}
        <line x1={l} x2={W - r} y1={y(avg)} y2={y(avg)} className="av" />
        <polyline points={pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')} />
        {pts.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.v)} r={4.5}><title>{`${day(p.t)} · ${fmt(p.v)}`}</title></circle>)}
        {pts.length > 0 && <text x={pts.length === 1 ? x(0) : l} y={H - 6} textAnchor={pts.length === 1 ? 'middle' : 'start'}>{day(pts[0].t)}</text>}
        {pts.length > 1 && <text x={W - r} y={H - 6} textAnchor="end">{day(pts[pts.length - 1].t)}</text>}
      </svg>
    </div>
  );
}
