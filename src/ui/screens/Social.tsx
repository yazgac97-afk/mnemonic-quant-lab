/**
 * Phase 8: Social Intelligence Academy (observation vs interpretation drill, scenario practice with AI feedback, concept cards)
 * and Fear & Resilience Academy (exposure ladder, thought records, distortion drill, concepts). Educational self-training only.
 */
import { useState } from 'react';
import { Rng } from '../../core/rng';
import { useLiveSession } from '../../core/liveSession';
import { setState, uid, useAppState, type ExposureLadder, type ThoughtRecord } from '../../core/store';
import { L, Lf, useT } from '../../i18n';
import { DISTORTIONS, DISTORTION_ITEMS, OBS_ITEMS, RESIL_CONCEPTS, RUBRIC, SCENARIOS, SOCIAL_CONCEPTS } from '../../data/social';
import { shuffle } from '../../engines/lsl';
import { ModuleHeader } from '../components/visual';
import { AskAI } from '../components/AskAI';
import type { ScreenProps } from '../routes';

const NOTE = L('Educational self-training based on general descriptions of widely used frameworks (app-written examples, not quotations from your books). It is not therapy or medical advice; if fear or anxiety is limiting your life, a qualified professional can help.', 'Yaygın çerçevelerin genel tanımlarına dayanan eğitsel öz-çalışma (uygulamanın yazdığı örnekler, kitaplarından alıntı değil). Terapi ya da tıbbi tavsiye değildir; korku ya da kaygı hayatını kısıtlıyorsa nitelikli bir uzman yardımcı olabilir.');

function Concepts({ items }: { items: { term: L; def: L }[] }) {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  return <div className="col gap-s">{items.map((c, i) => <button key={i} className="panel tight" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => setOpen(open === i ? null : i)}><strong>{t(c.term)}</strong>{open === i ? <div className="small mt">{t(c.def)}</div> : <div className="small faint">{t(L('Recall it first, then tap to check', 'Önce hatırla, sonra kontrol için dokun'))}</div>}</button>)}</div>;
}

function ObsDrill() {
  const t = useT();
  const [order] = useState(() => shuffle(OBS_ITEMS.map((_, i) => i), new Rng(Rng.freshSeed())));
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<boolean | null>(null);
  const [log, setLog] = useState<boolean[]>([]);
  const live = useLiveSession(() => ({ module: 'lab', game: 'social:obs' }));
  if (i >= order.length) return <div className="col"><h3>{log.filter(Boolean).length}/{log.length}</h3><button className="btn" onClick={() => { setI(0); setLog([]); }}>{t(L('Again', 'Tekrar'))}</button></div>;
  const it = OBS_ITEMS[order[i]];
  const pick = (obs: boolean) => { if (ans !== null) return; setAns(obs); const ok = obs === it.obs; const nl = [...log, ok]; setLog(nl); live.add({ prompt: it.s.en, answer: String(it.obs), given: String(obs), correct: ok, ms: 0, category: 'social:obs', difficulty: 1, t: Date.now() }, { score: nl.filter(Boolean).length }); if (i + 1 === order.length) live.close({ score: nl.filter(Boolean).length, status: 'completed' }); };
  return (
    <div className="col">
      <div className="small muted">{t(L('Observation (anyone present could see or hear it) or interpretation (a guess about feelings or motives)?', 'Gözlem mi (orada olan herkes görebilir ya da duyabilir) yoksa yorum mu (duygu ya da güdüye dair tahmin)?'))} · {i + 1}/{order.length}</div>
      <div className="panel" style={{ fontSize: '1.1em' }}>“{t(it.s)}”</div>
      <div className="row gap-s"><button className={`btn ${ans === true ? (it.obs ? 'primary' : 'danger') : ''}`} onClick={() => pick(true)}>{t(L('Observation', 'Gözlem'))}</button><button className={`btn ${ans === false ? (!it.obs ? 'primary' : 'danger') : ''}`} onClick={() => pick(false)}>{t(L('Interpretation', 'Yorum'))}</button></div>
      {ans !== null && <><div className={`feedback ${ans === it.obs ? 'ok' : 'bad'}`}>{it.obs ? t(L('Observation.', 'Gözlem.')) : t(L('Interpretation.', 'Yorum.'))} {t(it.why)}</div><button className="btn primary" autoFocus onClick={() => { setI(i + 1); setAns(null); }}>{t(L('Next', 'Sonraki'))}</button></>}
    </div>
  );
}

function Scenarios() {
  const t = useT();
  const [sc, setSc] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [ask, setAsk] = useState(false);
  const s = SCENARIOS.find((x) => x.id === sc);
  if (!s) return <div className="col gap-s">{SCENARIOS.map((x) => <button key={x.id} className="panel tight" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => { setSc(x.id); setText(''); setAsk(false); }}><strong>{t(x.title)}</strong><div className="small muted">{t(x.setup)}</div></button>)}</div>;
  const context = `Social practice scenario (educational, respectful, no manipulation).\nScenario: ${s.setup.en}\nLearner's response: "${text}"\nEvaluate the response on: ${RUBRIC.join(', ')} (1-5 each, one line of reasoning each). Then give three alternative responses with their trade-offs. Respect boundaries; a "no" ends the pursuit.`;
  return (
    <div className="col">
      <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setSc(null)}>← {t(L('Scenarios', 'Senaryolar'))}</button>
      <strong>{t(s.title)}</strong>
      <div className="panel">{t(s.setup)}</div>
      <textarea rows={4} placeholder={t(L('Write what you would actually say (or do).', 'Gerçekte ne söyleyeceğini (ya da yapacağını) yaz.'))} value={text} onChange={(e) => setText(e.target.value)} />
      <button className="btn primary" disabled={!text.trim()} onClick={() => setAsk(true)}>{t(L('Get feedback', 'Geri bildirim al'))}</button>
      {ask && <AskAI context={context} suggestions={[t(L('Evaluate my response and give three alternatives', 'Cevabımı değerlendir ve üç alternatif ver'))]} local={t(Lf('Without the AI the app cannot grade free text. Check your answer yourself against: {0}. Ask: would the other person feel respected? Is there an easy way for them to say no?', 'YZ olmadan uygulama serbest metni puanlayamaz. Cevabını şunlara göre kendin kontrol et: {0}. Sor: karşı taraf saygı gördüğünü hisseder mi? Hayır demesinin kolay bir yolu var mı?', RUBRIC.join(', ')))} />}
    </div>
  );
}

export function SocialAcademy(_: ScreenProps) {
  const t = useT();
  const [tab, setTab] = useState<'obs' | 'sc' | 'cards'>('obs');
  return (
    <div className="col fade-in">
      <ModuleHeader id="social" />
      <div className="small faint">{t(L('Contextual reading, not rules: crossed arms do not automatically mean defensiveness, and eye contact does not automatically mean attraction. The goal is genuine social skill, not manipulation or mind-reading.', 'Kural değil, bağlam içinde okuma: kavuşturulmuş kollar otomatik olarak savunma, göz teması otomatik olarak çekim demek değildir. Amaç manipülasyon ya da zihin okuma değil, gerçek sosyal beceridir.'))}</div>
      <div className="tabbar sticky">{([['obs', L('Observation vs interpretation', 'Gözlem ve yorum')], ['sc', L('Scenarios', 'Senaryolar')], ['cards', L('Concepts', 'Kavramlar')]] as const).map(([k, n]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t(n)}</button>)}</div>
      {tab === 'obs' && <ObsDrill />}
      {tab === 'sc' && <Scenarios />}
      {tab === 'cards' && <Concepts items={SOCIAL_CONCEPTS} />}
    </div>
  );
}

function Ladder() {
  const t = useT();
  const ladders = useAppState((s) => s.resil?.ladders ?? []);
  const [name, setName] = useState('');
  const [step, setStep] = useState(''); const [suds, setSuds] = useState(30);
  const [open, setOpen] = useState<string | null>(ladders[0]?.id ?? null);
  const lad = ladders.find((x) => x.id === open);
  const upd = (fn: (x: ExposureLadder) => void) => lad && setState((s) => { const x = s.resil?.ladders.find((y) => y.id === lad.id); if (x) fn(x); }, { durable: true });
  return (
    <div className="col">
      <div className="small muted">{t(L('Build a ladder of steps you choose, from easier to harder, with a predicted distress (0–100). Log each attempt: before, peak and after. Only take steps that are safe; you decide the pace.', 'Kolaydan zora, kendi seçtiğin basamaklardan, tahmini sıkıntı (0–100) ile bir merdiven kur. Her denemeyi kaydet: önce, zirve ve sonra. Yalnızca güvenli adımlar at; hızı sen belirlersin.'))}</div>
      <div className="row gap-s"><input className="input" style={{ flex: 1 }} placeholder={t(L('Ladder name (e.g. Speaking up in meetings)', 'Merdiven adı (örn. Toplantıda söz almak)'))} value={name} onChange={(e) => setName(e.target.value)} /><button className="btn" disabled={!name.trim()} onClick={() => { const id = uid(); setState((s) => { s.resil = { ladders: [...(s.resil?.ladders ?? []), { id, name: name.trim(), steps: [], createdAt: Date.now() }], records: s.resil?.records ?? [] }; }, { durable: true }); setOpen(id); setName(''); }}>+</button></div>
      {ladders.length > 0 && <div className="row wrap gap-s">{ladders.map((x) => <button key={x.id} className={`btn sm ${x.id === open ? 'primary' : ''}`} onClick={() => setOpen(x.id)}>{x.name}</button>)}</div>}
      {lad && (
        <div className="panel col">
          <strong>{lad.name}</strong>
          {[...lad.steps].sort((a, b) => a.suds - b.suds).map((st) => {
            const last = st.tries[st.tries.length - 1];
            return (
              <div key={st.id} className="col" style={{ gap: 4, borderTop: '1px solid var(--line)', paddingTop: 6 }}>
                <div className="row between"><span>{st.text}</span><span className="mono small">{t(L('predicted', 'tahmin'))} {st.suds}</span></div>
                <div className="small faint">{st.tries.length ? t(Lf('{0} attempts · last: before {1}, peak {2}, after {3}', '{0} deneme · son: önce {1}, zirve {2}, sonra {3}', st.tries.length, last.before, last.peak, last.after)) : t(L('not tried yet', 'henüz denenmedi'))}</div>
                <TryForm onSave={(tr) => upd((x) => { x.steps.find((y) => y.id === st.id)!.tries.push({ ...tr, t: Date.now() }); })} />
              </div>
            );
          })}
          <div className="row gap-s wrap"><input className="input" style={{ flex: 2, minWidth: 140 }} placeholder={t(L('New step', 'Yeni basamak'))} value={step} onChange={(e) => setStep(e.target.value)} /><label className="small row gap-s">SUDS<input className="input mono" type="number" min={0} max={100} value={suds} onChange={(e) => setSuds(Math.max(0, Math.min(100, Math.round(+e.target.value))))} style={{ width: 70 }} /></label><button className="btn sm" disabled={!step.trim()} onClick={() => { upd((x) => { x.steps.push({ id: uid(), text: step.trim(), suds, tries: [] }); }); setStep(''); }}>+</button></div>
        </div>
      )}
    </div>
  );
}
function TryForm({ onSave }: { onSave: (x: { before: number; peak: number; after: number }) => void }) {
  const t = useT();
  const [o, setO] = useState(false); const [v, setV] = useState({ before: 50, peak: 60, after: 30 });
  if (!o) return <button className="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setO(true)}>{t(L('Log an attempt', 'Deneme kaydet'))}</button>;
  return <div className="row wrap gap-s small">{(['before', 'peak', 'after'] as const).map((k) => <label key={k} className="row gap-s">{t({ before: L('before', 'önce'), peak: L('peak', 'zirve'), after: L('after', 'sonra') }[k])}<input className="input mono" type="number" min={0} max={100} value={v[k]} onChange={(e) => setV({ ...v, [k]: Math.max(0, Math.min(100, Math.round(+e.target.value))) })} style={{ width: 64 }} /></label>)}<button className="btn sm primary" onClick={() => { onSave(v); setO(false); }}>{t(L('Save', 'Kaydet'))}</button></div>;
}

function Records() {
  const t = useT();
  const recs = useAppState((s) => s.resil?.records ?? []);
  const blank = { situation: '', thought: '', distortions: [] as string[], forEv: '', againstEv: '', balanced: '', before: 70, after: 40 };
  const [r, setR] = useState(blank);
  const save = () => { const rec: ThoughtRecord = { id: uid(), t: Date.now(), ...r }; setState((s) => { s.resil = { ladders: s.resil?.ladders ?? [], records: [...(s.resil?.records ?? []), rec] }; }, { durable: true }); setR(blank); };
  const F = (k: 'situation' | 'thought' | 'forEv' | 'againstEv' | 'balanced', l: L) => <label className="col" style={{ gap: 2 }}><span className="small muted">{t(l)}</span><textarea rows={2} value={r[k]} onChange={(e) => setR({ ...r, [k]: e.target.value })} /></label>;
  return (
    <div className="col">
      {F('situation', L('Situation', 'Durum'))}
      {F('thought', L('Automatic thought', 'Otomatik düşünce'))}
      <div className="row wrap gap-s">{DISTORTIONS.map((d) => <label key={d.id} className="small row gap-s"><input type="checkbox" checked={r.distortions.includes(d.id)} onChange={(e) => setR({ ...r, distortions: e.target.checked ? [...r.distortions, d.id] : r.distortions.filter((x) => x !== d.id) })} />{t(d.name)}</label>)}</div>
      {F('forEv', L('Evidence for the thought', 'Düşüncenin lehine kanıt'))}
      {F('againstEv', L('Evidence against', 'Aleyhine kanıt'))}
      {F('balanced', L('A more balanced thought', 'Daha dengeli bir düşünce'))}
      <div className="row gap-s small">{t(L('Belief before / after (0–100)', 'Önce / sonra inanç (0–100)'))}<input className="input mono" type="number" value={r.before} onChange={(e) => setR({ ...r, before: +e.target.value })} style={{ width: 64 }} /><input className="input mono" type="number" value={r.after} onChange={(e) => setR({ ...r, after: +e.target.value })} style={{ width: 64 }} /></div>
      <button className="btn primary" disabled={!r.situation.trim() || !r.thought.trim()} onClick={save}>{t(L('Save record', 'Kaydı sakla'))}</button>
      {recs.length > 0 && <div className="col gap-s">{[...recs].reverse().slice(0, 20).map((x) => <div key={x.id} className="panel tight small"><b>{x.situation}</b><div className="muted">{x.thought} → {x.balanced || '—'}</div><div className="faint mono">{x.before} → {x.after}</div></div>)}</div>}
    </div>
  );
}

function DistortionDrill() {
  const t = useT();
  const [order] = useState(() => shuffle(DISTORTION_ITEMS.map((_, i) => i), new Rng(Rng.freshSeed())));
  const [i, setI] = useState(0); const [pick, setPick] = useState<string | null>(null); const [k, setK] = useState(0);
  if (i >= order.length) return <div className="col"><h3>{k}/{order.length}</h3><button className="btn" onClick={() => { setI(0); setK(0); }}>{t(L('Again', 'Tekrar'))}</button></div>;
  const it = DISTORTION_ITEMS[order[i]];
  const d = DISTORTIONS.find((x) => x.id === it.d)!;
  return (
    <div className="col">
      <div className="small muted">{t(L('Which thinking trap fits best? (Several can overlap; this is the closest.)', 'En çok hangi düşünce tuzağına uyuyor? (Birkaçı örtüşebilir; bu en yakını.)'))} · {i + 1}/{order.length}</div>
      <div className="panel">“{t(it.s)}”</div>
      <div className="row wrap gap-s">{DISTORTIONS.map((x) => <button key={x.id} className={`btn sm ${pick ? (x.id === it.d ? 'primary' : x.id === pick ? 'danger' : '') : ''}`} onClick={() => { if (!pick) { setPick(x.id); if (x.id === it.d) setK(k + 1); } }}>{t(x.name)}</button>)}</div>
      {pick && <><div className="small"><b>{t(d.name)}:</b> {t(d.def)}</div><button className="btn primary" autoFocus onClick={() => { setI(i + 1); setPick(null); }}>{t(L('Next', 'Sonraki'))}</button></>}
    </div>
  );
}

export function ResilienceAcademy(_: ScreenProps) {
  const t = useT();
  const [tab, setTab] = useState<'ladder' | 'record' | 'drill' | 'cards'>('ladder');
  return (
    <div className="col fade-in">
      <ModuleHeader id="resilience" />
      <div className="small faint">{t(NOTE)}</div>
      <div className="tabbar sticky">{([['ladder', L('Exposure ladder', 'Maruz kalma merdiveni')], ['record', L('Thought record', 'Düşünce kaydı')], ['drill', L('Thinking traps', 'Düşünce tuzakları')], ['cards', L('Concepts', 'Kavramlar')]] as const).map(([k, n]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t(n)}</button>)}</div>
      {tab === 'ladder' && <Ladder />}
      {tab === 'record' && <Records />}
      {tab === 'drill' && <DistortionDrill />}
      {tab === 'cards' && <Concepts items={RESIL_CONCEPTS} />}
    </div>
  );
}
