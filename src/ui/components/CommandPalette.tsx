/**
 * Global search / command palette (Ctrl+K). Indexes navigation, lessons, memory games,
 * formulas, advanced-math topics and a few actions. Data modules are loaded on first open
 * so the palette adds nothing to startup.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, CornerDownLeft } from 'lucide-react';
import { L, useT, type Lang } from '../../i18n';
import { NAV_ENTRIES, WORKSPACES, type Route } from '../routes';
import { MODULES } from '../modules';
import { IS_GAMBLE_APP } from '../../appKind';

export interface PaletteItem {
  id: string;
  title: string;
  group: string;
  hint?: string;
  route?: Route;
  sub?: string;
  run?: () => void;
  haystack: string;
}

const norm = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');

/** Subsequence fuzzy score; higher is better, -1 = no match. */
export function fuzzyScore(q: string, text: string): number {
  if (!q) return 0;
  const a = norm(q), b = norm(text);
  const idx = b.indexOf(a);
  if (idx >= 0) return 1000 - idx - (b.length - a.length) * 0.1;
  let i = 0, score = 0, last = -1;
  for (let j = 0; j < b.length && i < a.length; j++) {
    if (b[j] === a[i]) { score += last === j - 1 ? 5 : 1; last = j; i++; }
  }
  return i === a.length ? score : -1;
}

export function CommandPalette({ open, onClose, go, actions, lang }: { open: boolean; onClose: () => void; go: (r: Route, sub?: string) => void; actions: { id: string; title: L; run: () => void }[]; lang: Lang }) {
  const t = useT();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [extra, setExtra] = useState<PaletteItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQ('');
    setSel(0);
    setTimeout(() => inputRef.current?.focus(), 0);
    if (extra.length) return;
    const tr = (x: L) => x[lang];
    // Gambling Math Lab (31 Dec 2026): its own modules, book lessons, drill topics and calculators
    if (IS_GAMBLE_APP) {
      Promise.all([import('../../engines/gamble/questions'), import('../../data/books/gambling/library'), import('../../data/books/gambling/tr'), import('./Explorers')]).then(([q, lib, trl, ex]) => {
        const items: PaletteItem[] = [];
        lib.LIBRARY.forEach((l) => { const x = trl.localLesson(l, lang); items.push({ id: `glesson:${l.id}`, title: x.title, group: tr(L('Book lesson', 'Kitap dersi')), route: 'gamble', sub: `lesson:${l.id}`, haystack: `${l.title} ${trl.localLesson(l, 'tr').title} ${l.group}` }); });
        q.TOPICS.forEach((d) => items.push({ id: `gtopic:${d.id}`, title: tr(L(d.en, d.tr)), group: tr(L('Drill', 'Alıştırma')), route: 'gdrills', sub: d.id, haystack: `${d.en} ${d.tr} ${q.GROUP_NAME[d.group].join(' ')}` }));
        (Object.keys(ex.EXPLORER_TITLE) as (keyof typeof ex.EXPLORER_TITLE)[]).forEach((k) => items.push({ id: `explorer:${k}`, title: tr(ex.EXPLORER_TITLE[k]), group: tr(L('Live calculator', 'Canlı hesaplayıcı')), route: 'tools', sub: k, haystack: `${ex.EXPLORER_TITLE[k].en} ${ex.EXPLORER_TITLE[k].tr}` }));
        setExtra(items);
      }).catch(() => {});
      return;
    }
    // Lazy index of content
    Promise.all([import('../../data/lessons'), import('../../data/formulas'), import('../screens/MemoryGym'), import('../screens/AdvMath')]).then(([les, fo, mg, am]) => {
      const items: PaletteItem[] = [];
      les.LESSONS.forEach((l) => items.push({ id: `lesson:${l.id}`, title: tr(l.title), group: tr(L('Lesson', 'Ders')), route: 'academy', sub: l.id, haystack: `${l.title.en} ${l.title.tr}` }));
      mg.GAMES.forEach((g) => items.push({ id: `game:${g.id}`, title: tr(g.name), group: tr(L('Memory game', 'Hafıza oyunu')), route: 'memory', sub: g.id, haystack: `${g.name.en} ${g.name.tr}` }));
      fo.FORMULAS.forEach((f) => items.push({ id: `formula:${f.id}`, title: tr(f.name), group: tr(L('Formula', 'Formül')), route: 'vault', sub: f.id, haystack: `${f.name.en} ${f.name.tr} ${f.latex}` }));
      am.TOPICS.forEach((x) => items.push({ id: `topic:${x.id}`, title: tr(x.name), group: tr(L("Topic", "Konu")), route: "advmath", sub: x.id, haystack: `${x.name.en} ${x.name.tr}` }));
      setExtra(items);
    }).catch(() => {});
  }, [open]);

  const base: PaletteItem[] = useMemo(() => {
    const nav = NAV_ENTRIES.map((n) => {
      const ws = WORKSPACES.find((w) => w.id === n.ws)!;
      return { id: `nav:${n.key}`, title: t(n.label), group: t(ws.label), route: n.route, sub: n.sub, hint: t(MODULES[n.route].tagline), haystack: `${n.label.en} ${n.label.tr} ${n.keywords ?? ''}` };
    });
    const acts = actions.map((a) => ({ id: `act:${a.id}`, title: t(a.title), group: t(L('Action', 'Komut')), run: a.run, haystack: `${a.title.en} ${a.title.tr}` }));
    return [...nav, ...acts];
  }, [t, actions]);

  const results = useMemo(() => {
    const all = [...base, ...extra];
    if (!q.trim()) return base.slice(0, 40);
    return all
      .map((it) => ({ it, s: Math.max(fuzzyScore(q, it.title), fuzzyScore(q, it.haystack) - 50) }))
      .filter((x) => x.s >= 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 40)
      .map((x) => x.it);
  }, [q, base, extra]);

  if (!open) return null;
  const pick = (it: PaletteItem) => {
    onClose();
    if (it.run) it.run();
    else if (it.route) go(it.route, it.sub);
  };
  return (
    <div className="palette-backdrop" onMouseDown={onClose} role="presentation">
      <div className="palette" role="dialog" aria-modal="true" aria-label={t(L('Search', 'Ara'))} onMouseDown={(e) => e.stopPropagation()}>
        <div className="palette-input">
          <Search size={16} aria-hidden="true" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            placeholder={t(IS_GAMBLE_APP ? L('Search modules, lessons, drills, calculators…', 'Modül, ders, alıştırma, hesaplayıcı ara…') : L('Search modules, lessons, formulas, games…', 'Modül, ders, formül, oyun ara…'))}
            aria-label={t(L('Search', 'Ara'))}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(results.length - 1, s + 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
              else if (e.key === 'Enter' && results[sel]) { e.preventDefault(); pick(results[sel]); }
              else if (e.key === 'Escape') { e.preventDefault(); onClose(); }
            }}
          />
          <span className="kbd">Esc</span>
        </div>
        <ul className="palette-list" role="listbox">
          {results.map((it, i) => (
            <li key={it.id} role="option" aria-selected={i === sel} className={i === sel ? 'on' : ''} onMouseEnter={() => setSel(i)} onMouseDown={() => pick(it)}>
              <span className="pl-title">{it.title}</span>
              <span className="pl-group">{it.group}</span>
              {i === sel && <CornerDownLeft size={13} className="faint" aria-hidden="true" />}
            </li>
          ))}
          {results.length === 0 && <li className="faint" style={{ padding: 14 }}>{t(L('No match.', 'Eşleşme yok.'))}</li>}
        </ul>
      </div>
    </div>
  );
}
