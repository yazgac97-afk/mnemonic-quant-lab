/**
 * Memory systems studios (v2): palace builder with rooms, notes, reordering and recall tests;
 * Major 00–99 + 000–999 with alternatives; PAO 00–99 with 6-digit scenes; JSON/CSV import & export.
 */
import { useMemo, useRef, useState } from 'react';
import { recordSession, setState, uid, useAppState, type MemoryPalace } from '../../../core/store';
import { decodeMajor, DEFAULT_MAJOR, MAJOR_TABLE, WORDS } from '../../../engines/memory/memory';
import { majorCsv, paoCsv, paoScenes, parseMajorCsv, parsePalaces, parsePaoCsv, sameItem } from '../../../engines/memory/systems';
import { Rng } from '../../../core/rng';
import { L, Lf, UI, useLang, useT } from '../../../i18n';
import { downloadText } from '../../../platform';
import { ArrowUp, ArrowDown, Trash2, Download, Upload, GripVertical, Play, DoorOpen } from 'lucide-react';
import { interferenceLists, misplaced, missingLocus, notesRecall, parsePair, randomAccess, reverseOrder, scoreInterference, type DrillKind, type DrillQ } from '../../../engines/memory/palaceDrills';
import { AIButton } from '../../components/AIButton';

// ================================================================== palace drills (phase 3)
function PalaceDrills({ p }: { p: MemoryPalace }) {
  const t = useT();
  const lang = useLang();
  const [kind, setKind] = useState<DrillKind | null>(null);
  const [seed, setSeed] = useState(1);
  const [ans, setAns] = useState<string[]>([]);
  const [phase, setPhase] = useState<'study' | 'study2' | 'answer' | 'done'>('answer');
  const [started, setStarted] = useState(Date.now());
  const nNotes = (p.notes ?? []).filter((x) => x?.trim()).length;
  const n = Math.min(8, p.loci.length);
  const data = useMemo((): { qs: DrillQ[]; lists?: { first: string[]; second: string[] } } | null => {
    if (!kind) return null;
    if (kind === 'reverse') return { qs: reverseOrder(p.loci).map((l, i) => ({ prompt: { en: `#${p.loci.length - i}`, tr: `#${p.loci.length - i}` }, answer: l })) };
    if (kind === 'random') return { qs: randomAccess(p.loci, n, seed) };
    if (kind === 'missing') return { qs: [missingLocus(p.loci, seed)] };
    if (kind === 'misplaced') return { qs: [misplaced(p.loci, seed)] };
    if (kind === 'notes') return { qs: notesRecall(p.loci, p.notes, n, seed) };
    const lists = interferenceLists(WORDS[lang], n, seed);
    return { qs: lists.second.map((w, i) => ({ prompt: { en: p.loci[i], tr: p.loci[i] }, answer: w })), lists };
  }, [kind, seed, p, lang, n]);
  const start = (k: DrillKind) => { setKind(k); setSeed(Date.now() % 1e9); setAns([]); setPhase(k === 'interference' ? 'study' : 'answer'); setStarted(Date.now()); };
  const NAMES: Record<DrillKind, L> = { reverse: L('Reverse walk', 'Tersten yürü'), random: L('Random access', 'Rastgele erişim'), missing: L('Missing locus', 'Eksik locus'), misplaced: L('Spot the swap', 'Yer değişeni bul'), notes: L('Recall the associations', 'Çağrışımları hatırla'), interference: L('Interference test', 'Girişim testi') };
  const ok = (q: { answer: string; pair?: [number, number] }, a: string) => (q.pair ? (() => { const pp = parsePair(a); return !!pp && pp[0] === q.pair![0] && pp[1] === q.pair![1]; })() : sameItem(q.answer, a));
  const check = () => {
    if (!data) return;
    const res = data.qs.map((q, i) => ok(q, ans[i] ?? ''));
    recordSession({ module: 'memory', game: `palace-${kind}`, startedAt: started, durationMs: Date.now() - started, items: data.qs.map((q, i) => ({ prompt: q.prompt.en, answer: q.answer, given: ans[i] ?? '', correct: res[i], ms: 0, category: 'palace', difficulty: data.qs.length })), score: res.filter(Boolean).length });
    setPhase('done');
  };
  if (!kind || !data) return (
    <div className="col gap-s">
      <div className="row wrap gap-s">{(Object.keys(NAMES) as DrillKind[]).map((k) => <button key={k} className="btn sm" disabled={p.loci.length < 4 || (k === 'notes' && nNotes === 0)} title={k === 'notes' && nNotes === 0 ? t(L('Add notes (associations) to some loci first.', 'Önce bazı loci’lere not (çağrışım) ekle.')) : undefined} onClick={() => start(k)}>{t(NAMES[k])}</button>)}</div>
      <AIButton label={L('Suggest associations for a hard item', 'Zor bir öğe için çağrışım öner')} context={`Memory palace "${p.name}" with loci: ${p.loci.slice(0, 40).join(', ')}. The learner wants several alternative vivid, interacting images to attach a hard-to-remember item to a locus. For formulas, combine the spatial image with what each symbol means and how the formula is built — imagery supports understanding, it does not replace the derivation.`} suggestions={[t(L('Give me 4 different images to store an item on one of my loci', 'Bir öğeyi loci’lerimden birine yerleştirmek için 4 farklı imge ver'))]} />
    </div>
  );
  const res = phase === 'done' ? data.qs.map((q, i) => ok(q, ans[i] ?? '')) : [];
  const intr = phase === 'done' && data.lists ? scoreInterference(ans, data.lists.first, data.lists.second, sameItem) : null;
  return (
    <div className="panel col">
      <div className="row between"><strong>{t(NAMES[kind])}</strong><button className="btn sm ghost" onClick={() => setKind(null)}>{t(UI.back)}</button></div>
      {phase === 'study' && data.lists && (<><div className="small muted">{t(L('List 1: place each word on its locus.', 'Liste 1: her kelimeyi kendi locus’una yerleştir.'))}</div><ol>{data.lists.first.map((w, i) => <li key={i}><span className="muted">{p.loci[i]}</span> → <b>{w}</b></li>)}</ol><button className="btn primary" onClick={() => setPhase('study2')}>{t(L('Next list', 'Sonraki liste'))}</button></>)}
      {phase === 'study2' && data.lists && (<><div className="small muted">{t(L('List 2 on the same loci. Replace the old images. You will be asked for list 2.', 'Aynı loci’lerde liste 2. Eski imgelerin yerine koy. Liste 2 sorulacak.'))}</div><ol>{data.lists.second.map((w, i) => <li key={i}><span className="muted">{p.loci[i]}</span> → <b>{w}</b></li>)}</ol><button className="btn primary" onClick={() => setPhase('answer')}>{t(L('Recall list 2', 'Liste 2’yi hatırla'))}</button></>)}
      {(phase === 'answer' || phase === 'done') && (
        <>
          {data.qs[0]?.shown && <ol className="small">{data.qs[0].shown.map((l, i) => <li key={i}>{l}</li>)}</ol>}
          {data.qs.map((q, i) => (
            <label key={i} className="row gap-s" style={{ flexWrap: 'nowrap' }}>
              <span className="small muted" style={{ minWidth: 110 }}>{lang === 'tr' ? q.prompt.tr : q.prompt.en}</span>
              <input className="input" style={{ flex: 1, borderColor: phase === 'done' ? (res[i] ? 'var(--green)' : 'var(--red)') : undefined }} disabled={phase === 'done'} value={ans[i] ?? ''} placeholder={q.pair ? '3, 7' : ''} onChange={(e) => { const a = [...ans]; a[i] = e.target.value; setAns(a); }} />
              {phase === 'done' && !res[i] && <span className="small green">{q.answer}</span>}
            </label>
          ))}
          {phase === 'answer' ? <button className="btn primary" onClick={check}>{t(L('Check', 'Kontrol et'))}</button>
            : <div className="row gap-s wrap"><strong>{res.filter(Boolean).length}/{res.length}</strong>{intr && <span className="small">{t(Lf('{0} answers came from list 1 (interference).', '{0} cevap liste 1’den geldi (girişim).', intr.intrusions))}</span>}<button className="btn" onClick={() => start(kind)}>{t(L('Again', 'Tekrar'))}</button></div>}
        </>
      )}
    </div>
  );
}

// ================================================================== palace
type Test = { kind: 'walk' | 'items'; items: string[]; answers: string[]; phase: 'study' | 'recall' | 'done'; started: number };

export function PalaceStudio() {
  const t = useT();
  const lang = useLang();
  const palaces = useAppState((s) => s.palaces);
  const [active, setActive] = useState<string | null>(palaces[0]?.id ?? null);
  const [name, setName] = useState('');
  const [bulk, setBulk] = useState('');
  const [newLocus, setNewLocus] = useState('');
  const [io, setIo] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [test, setTest] = useState<Test | null>(null);
  const [nItems, setNItems] = useState(10);
  const drag = useRef<number | null>(null);
  const p = palaces.find((x) => x.id === active);

  const edit = (fn: (x: MemoryPalace) => void) => p && setState((s) => { const x = s.palaces.find((y) => y.id === p.id); if (x) { fn(x); x.notes = (x.notes ?? []).slice(0, x.loci.length); } });
  const move = (i: number, j: number) => edit((x) => {
    if (j < 0 || j >= x.loci.length) return;
    const notes = x.loci.map((_, k) => x.notes?.[k] ?? '');
    const [l] = x.loci.splice(i, 1); x.loci.splice(j, 0, l);
    const [n] = notes.splice(i, 1); notes.splice(j, 0, n); x.notes = notes;
  });
  const roomAt = (i: number) => p?.rooms?.find((r) => r.start === i);

  const create = () => {
    const loci = bulk.split('\n').map((x) => x.trim()).filter(Boolean);
    if (!name.trim() || loci.length < 3) return;
    const id = uid();
    setState((s) => void s.palaces.push({ id, name: name.trim(), loci, createdAt: Date.now() }));
    setActive(id); setName(''); setBulk('');
  };
  const doImport = () => {
    const r = parsePalaces(io);
    if (!r.ok) { setMsg(t({ json: L('Not valid JSON.', 'Geçerli JSON değil.'), shape: L('Expected {name, loci[]} (optionally notes[], rooms[]).', '{name, loci[]} bekleniyordu (isteğe bağlı notes[], rooms[]).'), empty: L('No loci found.', 'Loci bulunamadı.'), size: L('More than 500 loci in one palace.', 'Bir sarayda 500’den fazla loci.') }[r.error])); return; }
    setState((s) => { for (const x of r.palaces) s.palaces.push({ id: uid(), createdAt: Date.now(), ...x }); });
    setMsg(t(Lf('Imported {0} palace(s).', '{0} saray içe aktarıldı.', r.palaces.length))); setIo('');
  };
  const exportOne = () => p && downloadText(`palace-${p.name.replace(/[^\p{L}\p{N}]+/gu, '-')}.json`, JSON.stringify({ name: p.name, loci: p.loci, notes: p.notes, rooms: p.rooms }, null, 2));

  // ---------------- recall tests
  const startTest = (kind: Test['kind']) => {
    if (!p) return;
    const n = kind === 'walk' ? p.loci.length : Math.min(nItems, p.loci.length);
    const items = kind === 'walk' ? p.loci : new Rng().sample(WORDS[lang], n);
    setTest({ kind, items, answers: Array(n).fill(''), phase: kind === 'walk' ? 'recall' : 'study', started: Date.now() });
  };
  const finishTest = () => {
    if (!test || !p) return;
    const ok = test.items.map((it, i) => sameItem(it, test.answers[i]));
    recordSession({
      module: 'memory', game: test.kind === 'walk' ? 'palace-walk' : 'palace-items', startedAt: test.started, durationMs: Date.now() - test.started,
      items: test.items.map((it, i) => ({ prompt: test.kind === 'walk' ? `#${i + 1}` : p.loci[i], answer: it, given: test.answers[i], correct: ok[i], ms: 0, category: 'palace', difficulty: test.items.length })),
      score: ok.filter(Boolean).length,
    });
    setTest({ ...test, phase: 'done' });
  };

  if (p && test) {
    const ok = test.items.map((it, i) => sameItem(it, test.answers[i]));
    return (
      <div className="col">
        <div className="row between"><strong>{p.name} · {test.kind === 'walk' ? t(L('Walk the route', 'Rotayı yürü')) : t(L('Items on loci', 'Loci üzerindeki öğeler'))}</strong><button className="btn sm ghost" onClick={() => setTest(null)}>{t(UI.back)}</button></div>
        {test.phase === 'study' && (
          <>
            <div className="small muted">{t(L('Place each item on its locus with a vivid, interacting image. Press “Recall” when ready.', 'Her öğeyi canlı, etkileşen bir imgeyle kendi locus’una yerleştirin. Hazır olunca “Hatırla”ya basın.'))}</div>
            <ol>{test.items.map((w, i) => <li key={i}><span className="muted">{p.loci[i]}</span> → <strong className="cyan">{w}</strong></li>)}</ol>
            <button className="btn primary" onClick={() => setTest({ ...test, phase: 'recall' })}>{t(L('Recall', 'Hatırla'))}</button>
          </>
        )}
        {test.phase !== 'study' && (
          <>
            <div className="small muted">{test.kind === 'walk' ? t(L('Type every locus in walking order.', 'Tüm loci’leri yürüme sırasıyla yazın.')) : t(L('Type the item you placed on each locus.', 'Her locus’a yerleştirdiğiniz öğeyi yazın.'))}</div>
            <div className="col gap-s">
              {test.items.map((it, i) => (
                <label key={i} className="row gap-s" style={{ flexWrap: 'nowrap' }}>
                  <span className="mono faint" style={{ width: 28 }}>{i + 1}</span>
                  {test.kind === 'items' && <span className="muted small" style={{ minWidth: 110 }}>{p.loci[i]}</span>}
                  <input className="input" style={{ flex: 1, borderColor: test.phase === 'done' ? (ok[i] ? 'var(--green)' : 'var(--red)') : undefined }} disabled={test.phase === 'done'} value={test.answers[i]} onChange={(e) => { const a = [...test.answers]; a[i] = e.target.value; setTest({ ...test, answers: a }); }} />
                  {test.phase === 'done' && !ok[i] && <span className="small" style={{ color: 'var(--green)' }}>{it}</span>}
                </label>
              ))}
            </div>
            {test.phase === 'recall'
              ? <button className="btn primary" onClick={finishTest}>{t(L('Check', 'Kontrol et'))}</button>
              : <div className="row gap-s"><strong>{ok.filter(Boolean).length}/{ok.length}</strong><button className="btn" onClick={() => startTest(test.kind)}>{t(L('Again', 'Tekrar'))}</button></div>}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="grid g2">
      <div className="col">
        <div className="small muted">{t(L('Create a palace: one locus per line, in walking order.', 'Bir saray oluşturun: yürüme sırasıyla her satıra bir loci.'))}</div>
        <input className="input" placeholder={t(L('Palace name (e.g. My flat)', 'Saray adı (örn. Evim)'))} value={name} onChange={(e) => setName(e.target.value)} />
        <textarea rows={5} placeholder={t(L('front door\ndoormat\ncoat rack\n…', 'ön kapı\npaspas\nportmanto\n…'))} value={bulk} onChange={(e) => setBulk(e.target.value)} />
        <button className="btn" disabled={!name.trim() || bulk.split('\n').filter((x) => x.trim()).length < 3} onClick={create}>{t(UI.save)}</button>
        {palaces.length > 0 && <div className="row wrap gap-s">{palaces.map((x) => <button key={x.id} className={`btn sm ${x.id === active ? 'primary' : ''}`} onClick={() => setActive(x.id)}>{x.name} ({x.loci.length})</button>)}</div>}
        <details>
          <summary className="small">{t(L('Import / export (JSON)', 'İçe / dışa aktar (JSON)'))}</summary>
          <textarea rows={4} className="mono small mt" style={{ width: '100%' }} placeholder='{"name":"Flat","loci":["door","mat","rack"]}' value={io} onChange={(e) => setIo(e.target.value)} />
          <div className="row gap-s mt">
            <button className="btn sm" disabled={!io.trim()} onClick={doImport}><Upload size={14} /> {t(L('Import', 'İçe aktar'))}</button>
            <button className="btn sm" disabled={!palaces.length} onClick={() => downloadText('palaces.json', JSON.stringify(palaces.map(({ name, loci, notes, rooms }) => ({ name, loci, notes, rooms })), null, 2))}><Download size={14} /> {t(L('Export all', 'Tümünü dışa aktar'))}</button>
          </div>
          {msg && <div className="small mt" role="status">{msg}</div>}
        </details>
      </div>
      <div className="col" style={{ minWidth: 0 }}>
        {p ? (
          <>
            <div className="row between wrap gap-s">
              <input className="input" style={{ fontWeight: 600, maxWidth: 260 }} value={p.name} aria-label={t(L('Palace name', 'Saray adı'))} onChange={(e) => edit((x) => { x.name = e.target.value; })} />
              <span className="row gap-s">
                <button className="btn sm" onClick={exportOne}><Download size={14} /></button>
                <button className="btn sm danger" onClick={() => { if (window.confirm(t(Lf('Delete palace “{0}”?', '“{0}” sarayı silinsin mi?', p.name)))) { setState((s) => { s.palaces = s.palaces.filter((x) => x.id !== p.id); }); setActive(null); } }}><Trash2 size={14} /></button>
              </span>
            </div>
            <div className="row wrap gap-s">
              <button className="btn sm primary" disabled={p.loci.length < 3} onClick={() => startTest('walk')}><Play size={14} /> {t(L('Walk test', 'Rota testi'))}</button>
              <button className="btn sm" disabled={p.loci.length < 3} onClick={() => startTest('items')}><Play size={14} /> {t(L('Item test', 'Öğe testi'))}</button>
              <label className="small row gap-s">{t(L('items', 'öğe'))}<input className="input mono" type="number" min={3} max={Math.min(50, p.loci.length)} style={{ width: 64 }} value={Math.min(nItems, p.loci.length)} onChange={(e) => setNItems(Math.max(3, Math.min(50, Math.round(+e.target.value || 10))))} /></label>
            </div>
            <PalaceDrills p={p} />
            <div className="small faint">{t(L('Drag rows (or use the arrows) to reorder. The door icon starts a new room at that locus.', 'Satırları sürükleyerek (veya oklarla) sıralayın. Kapı simgesi o locus’ta yeni bir oda başlatır.'))}</div>
            <ol className="col gap-s" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {p.loci.map((l, i) => {
                const room = roomAt(i);
                return (
                  <li key={i + l} draggable onDragStart={() => { drag.current = i; }} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag.current != null && drag.current !== i) move(drag.current, i); drag.current = null; }}>
                    {room && <div className="small cyan" style={{ marginTop: 6 }}>▸ {room.name}</div>}
                    <div className="row gap-s" style={{ flexWrap: 'wrap' }}>
                      <GripVertical size={14} className="faint" style={{ cursor: 'grab', flex: 'none' }} />
                      <span className="mono faint" style={{ width: 24, flex: 'none' }}>{i + 1}</span>
                      <input className="input" style={{ flex: '2 1 140px', minWidth: 0 }} value={l} onChange={(e) => edit((x) => { x.loci[i] = e.target.value; })} aria-label={`locus ${i + 1}`} />
                      <input className="input small" style={{ flex: '1 1 120px', minWidth: 0 }} placeholder={t(L('note', 'not'))} value={p.notes?.[i] ?? ''} onChange={(e) => edit((x) => { const n = x.loci.map((_, k) => x.notes?.[k] ?? ''); n[i] = e.target.value; x.notes = n; })} />
                      <button className="btn sm ghost" aria-label="up" disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowUp size={13} /></button>
                      <button className="btn sm ghost" aria-label="down" disabled={i === p.loci.length - 1} onClick={() => move(i, i + 1)}><ArrowDown size={13} /></button>
                      <button className={`btn sm ${room ? '' : 'ghost'}`} aria-label="room" onClick={() => edit((x) => {
                        const rs = x.rooms ?? [];
                        if (rs.some((r) => r.start === i)) x.rooms = rs.filter((r) => r.start !== i);
                        else { const nm = window.prompt(t(L('Room name', 'Oda adı'))); if (nm?.trim()) x.rooms = [...rs, { name: nm.trim(), start: i }].sort((a, b) => a.start - b.start); }
                      })}><DoorOpen size={13} /></button>
                      <button className="btn sm ghost" aria-label="delete" disabled={p.loci.length <= 1} onClick={() => edit((x) => { x.loci.splice(i, 1); x.notes = (x.notes ?? []).filter((_, k) => k !== i); x.rooms = (x.rooms ?? []).filter((r) => r.start !== i).map((r) => (r.start > i ? { ...r, start: r.start - 1 } : r)); })}><Trash2 size={13} /></button>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="row gap-s">
              <input className="input" style={{ flex: 1 }} placeholder={t(L('Add a locus at the end', 'Sona locus ekle'))} value={newLocus} onChange={(e) => setNewLocus(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && newLocus.trim()) { edit((x) => { x.loci.push(newLocus.trim()); }); setNewLocus(''); } }} />
              <button className="btn sm" disabled={!newLocus.trim()} onClick={() => { edit((x) => { x.loci.push(newLocus.trim()); }); setNewLocus(''); }}>+</button>
            </div>
          </>
        ) : <div className="empty">{t(L('No palace yet.', 'Henüz saray yok.'))}</div>}
      </div>
    </div>
  );
}

// ================================================================== Major
export function MajorStudio() {
  const t = useT();
  const lang = useLang();
  const dict = useAppState((s) => s.majorDict);
  const dict3 = useAppState((s) => s.majorDict3);
  const alts = useAppState((s) => s.majorAlt);
  const [w, setW] = useState('');
  const [filter, setFilter] = useState('');
  const [range, setRange] = useState<'2' | number>('2');
  const [io, setIo] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const merged = { ...DEFAULT_MAJOR[lang], ...dict };
  const keys = range === '2' ? Object.keys(DEFAULT_MAJOR[lang]) : Array.from({ length: 100 }, (_, i) => String(range * 100 + i).padStart(3, '0'));
  const value = (k: string) => (k.length === 2 ? merged[k] ?? '' : dict3[k] ?? '');
  const filled3 = Object.values(dict3).filter((x) => x.trim()).length;
  const setVal = (k: string, v: string) => setState((s) => { if (k.length === 2) s.majorDict[k] = v; else if (v.trim()) s.majorDict3[k] = v; else delete s.majorDict3[k]; });
  const setAlt = (k: string, v: string) => setState((s) => { const a = v.split(',').map((x) => x.trim()).filter(Boolean); if (a.length) s.majorAlt[k] = a; else delete s.majorAlt[k]; });
  const doImport = () => {
    const r = parseMajorCsv(io);
    const n = Object.keys(r.two).length + Object.keys(r.three).length;
    if (!n) { setMsg(t(L('No valid rows. Expected: number,word[,alt1|alt2].', 'Geçerli satır yok. Beklenen: sayı,kelime[,alt1|alt2].'))); return; }
    setState((s) => { Object.assign(s.majorDict, r.two); Object.assign(s.majorDict3, r.three); Object.assign(s.majorAlt, r.alts); });
    setMsg(t(Lf('Imported {0} entries{1}.', '{0} giriş içe aktarıldı{1}.', n, r.bad ? t(Lf(' · {0} rows skipped', ' · {0} satır atlandı', r.bad)) : ''))); setIo('');
  };
  return (
    <div className="col">
      <div className="grid g2">
        <table className="t"><tbody>{MAJOR_TABLE.map((r) => <tr key={r.digit}><td className="mono cyan">{r.digit}</td><td>{lang === 'tr' ? r.tr : r.en}</td></tr>)}</tbody></table>
        <div className="col">
          <label className="field">{t(L('Decoder — type any word', 'Çözücü — herhangi bir kelime yazın'))}<input className="input" value={w} onChange={(e) => setW(e.target.value)} /></label>
          <div className="prompt">{w ? decodeMajor(w, lang) || '∅' : '—'}</div>
          {lang === 'en' && <p className="small faint">{t(L('English decoding is spelling-based (silent letters such as the k in “knife” still count). Turkish spelling is phonetic, so it is exact.', 'İngilizce çözme yazıma dayalıdır (“knife”daki k gibi okunmayan harfler de sayılır). Türkçe yazım fonetiktir, bu yüzden kesindir.'))}</p>}
        </div>
      </div>
      <hr className="sep" />
      <div className="row between wrap gap-s">
        <strong>{range === '2' ? t(L('Your Major dictionary 00–99', 'Major sözlüğünüz 00–99')) : t(Lf('3-digit dictionary {0}–{1} · {2}/1000 filled', '3 basamaklı sözlük {0}–{1} · {2}/1000 dolu', String(range * 100).padStart(3, '0'), String(range * 100 + 99).padStart(3, '0'), filled3))}</strong>
        <span className="row gap-s wrap">
          <select value={String(range)} onChange={(e) => setRange(e.target.value === '2' ? '2' : +e.target.value)} aria-label="range">
            <option value="2">00–99</option>
            {Array.from({ length: 10 }, (_, h) => <option key={h} value={h}>{String(h * 100).padStart(3, '0')}–{String(h * 100 + 99).padStart(3, '0')}</option>)}
          </select>
          <input className="input" style={{ width: 140 }} placeholder={t(UI.search)} value={filter} onChange={(e) => setFilter(e.target.value)} />
        </span>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 6 }}>
        {keys.filter((k) => !filter || k.includes(filter) || value(k).includes(filter) || (alts[k] ?? []).some((a) => a.includes(filter))).map((k) => {
          const v = value(k);
          const ok = !v || decodeMajor(v, lang) === k;
          const altBad = (alts[k] ?? []).filter((a) => decodeMajor(a, lang) !== k);
          return (
            <div key={k} className="col" style={{ gap: 2 }}>
              <label className="row" style={{ flexWrap: 'nowrap', gap: 6 }}>
                <span className="mono faint" style={{ width: 30 }}>{k}</span>
                <input className="input" style={{ flex: 1, minWidth: 0, borderColor: ok ? undefined : 'var(--amber)' }} value={v} onChange={(e) => setVal(k, e.target.value)} title={ok ? '' : `→ ${decodeMajor(v, lang)}`} />
              </label>
              <input className="input small" style={{ marginLeft: 36, borderColor: altBad.length ? 'var(--amber)' : undefined }} placeholder={t(L('alternatives, comma-separated', 'alternatifler, virgülle'))} defaultValue={(alts[k] ?? []).join(', ')} onBlur={(e) => setAlt(k, e.target.value)} title={altBad.length ? altBad.map((a) => `${a} → ${decodeMajor(a, lang)}`).join('\n') : ''} />
            </div>
          );
        })}
      </div>
      <p className="small faint">{t(L('Amber border = the word does not decode to its number under the rules above.', 'Turuncu çerçeve = kelime yukarıdaki kurallara göre numarasına çözülmüyor.'))}</p>
      <details>
        <summary className="small">{t(L('Import / export CSV (number,word,alternatives)', 'CSV içe / dışa aktar (sayı,kelime,alternatifler)'))}</summary>
        <textarea rows={4} className="mono small mt" style={{ width: '100%' }} placeholder={'00,sis,\n314,matara,motor|metre'} value={io} onChange={(e) => setIo(e.target.value)} />
        <div className="row gap-s mt">
          <button className="btn sm" disabled={!io.trim()} onClick={doImport}><Upload size={14} /> {t(L('Import (merges)', 'İçe aktar (birleştirir)'))}</button>
          <button className="btn sm" onClick={() => downloadText('major.csv', majorCsv(merged, dict3, alts), 'text/csv')}><Download size={14} /> {t(L('Export', 'Dışa aktar'))}</button>
        </div>
        {msg && <div className="small mt" role="status">{msg}</div>}
      </details>
    </div>
  );
}

// ================================================================== PAO
export function PaoStudio() {
  const t = useT();
  const pao = useAppState((s) => s.pao);
  const [page, setPage] = useState(0);
  const [num, setNum] = useState('341207');
  const [io, setIo] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const keys = Array.from({ length: 20 }, (_, i) => String(page * 20 + i).padStart(2, '0'));
  const scenes = useMemo(() => paoScenes(num, pao), [num, pao]);
  const filled = Object.values(pao).filter((x) => x.p || x.a || x.o).length;
  const doImport = () => {
    const r = parsePaoCsv(io);
    const n = Object.keys(r.pao).length;
    if (!n) { setMsg(t(L('No valid rows. Expected: number,person,action,object.', 'Geçerli satır yok. Beklenen: sayı,kişi,eylem,nesne.'))); return; }
    setState((s) => { Object.assign(s.pao, r.pao); });
    setMsg(t(Lf('Imported {0} entries{1}.', '{0} giriş içe aktarıldı{1}.', n, r.bad ? t(Lf(' · {0} rows skipped', ' · {0} satır atlandı', r.bad)) : ''))); setIo('');
  };
  return (
    <div className="col">
      <label className="field">{t(L('Encode digits (6 per scene: Person of the 1st pair · Action of the 2nd · Object of the 3rd)', 'Rakamları kodla (sahne başına 6: 1. çiftin Kişisi · 2.’nin Eylemi · 3.’nün Nesnesi)'))}<input className="input mono" value={num} onChange={(e) => setNum(e.target.value)} /></label>
      <div className="col gap-s">
        {scenes.map((s, i) => (
          <div key={i} className="row gap-s wrap"><span className="mono faint">{s.digits}</span><strong>{s.p || '?'}</strong>·<span>{s.a || '?'}</span>·<span>{s.o || '?'}</span>{s.missing.length > 0 && <span className="tag amber">{t(L('missing', 'eksik'))}: {s.missing.join(', ')}</span>}</div>
        ))}
      </div>
      <div className="row between wrap gap-s mt">
        <strong>{t(Lf('PAO 00–99 · {0}/100 filled', 'PAO 00–99 · {0}/100 dolu', filled))}</strong>
        <select value={page} onChange={(e) => setPage(+e.target.value)} aria-label="page">{Array.from({ length: 5 }, (_, i) => <option key={i} value={i}>{String(i * 20).padStart(2, '0')}–{String(i * 20 + 19).padStart(2, '0')}</option>)}</select>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="t">
          <thead><tr><th>#</th><th>{t(L('Person', 'Kişi'))}</th><th>{t(L('Action', 'Eylem'))}</th><th>{t(L('Object', 'Nesne'))}</th></tr></thead>
          <tbody>{keys.map((k) => (
            <tr key={k}><td className="mono">{k}</td>{(['p', 'a', 'o'] as const).map((f) => <td key={f}><input className="input" style={{ width: '100%', minWidth: 90 }} value={pao[k]?.[f] ?? ''} onChange={(e) => setState((s) => { s.pao[k] = { ...(s.pao[k] ?? { p: '', a: '', o: '' }), [f]: e.target.value }; })} /></td>)}</tr>
          ))}</tbody>
        </table>
      </div>
      <details>
        <summary className="small">{t(L('Import / export CSV (number,person,action,object)', 'CSV içe / dışa aktar (sayı,kişi,eylem,nesne)'))}</summary>
        <textarea rows={4} className="mono small mt" style={{ width: '100%' }} placeholder="34,Einstein,juggling,violin" value={io} onChange={(e) => setIo(e.target.value)} />
        <div className="row gap-s mt">
          <button className="btn sm" disabled={!io.trim()} onClick={doImport}><Upload size={14} /> {t(L('Import (merges)', 'İçe aktar (birleştirir)'))}</button>
          <button className="btn sm" onClick={() => downloadText('pao.csv', paoCsv(pao), 'text/csv')}><Download size={14} /> {t(L('Export', 'Dışa aktar'))}</button>
        </div>
        {msg && <div className="small mt" role="status">{msg}</div>}
      </details>
    </div>
  );
}
