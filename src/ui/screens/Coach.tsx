import { useEffect, useRef, useState } from 'react';
import { setState, useAppState } from '../../core/store';
import { addCard } from '../../core/cards';
import { skillFrac, tier, tier20 } from '../../core/adaptive';
import { ANY_GEN } from '../../engines/registry';
import { askAI, aiConfigured, keyVerified, onAiConfigChange, parseExtraction, processCalcTags, verifyExerciseJson, type AiMode, type ChatMsg, type VerifiedExercise } from '../../ai/client';
import { L, Lf, UI, useLang, useT } from '../../i18n';
import { RichText } from '../components/kit';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { askAssistant } from '../components/aiBus';
import { GAMES } from './MemoryGym';

const MODES: { id: AiMode; name: L; desc: L }[] = [
  { id: 'tutor', name: L('Tutor', 'Öğretmen'), desc: L('Explains concepts: intuition → formal → example.', 'Kavramları açıklar: sezgi → resmi → örnek.') },
  { id: 'socratic', name: L('Socratic', 'Sokratik'), desc: L('Guides with questions; no spoilers.', 'Sorularla yönlendirir; cevabı hemen vermez.') },
  { id: 'examiner', name: L('Examiner', 'Sınav görevlisi'), desc: L('Rigorous timed assessment, strict grading.', 'Titiz süreli değerlendirme, katı notlama.') },
  { id: 'memory', name: L('Memory coach', 'Hafıza koçu'), desc: L('Personal mnemonics from your routes and people.', 'Güzergâhlarınızdan ve insanlarınızdan kişisel hafıza teknikleri.') },
  { id: 'mentalmath', name: L('Mental math coach', 'Zihinsel matematik koçu'), desc: L('Fastest reliable technique for any calculation.', 'Her hesap için en hızlı güvenilir teknik.') },
  { id: 'interviewer', name: L('Trading interviewer', 'Trading mülakatçısı'), desc: L('Simulates a quant trading interview with follow-ups.', 'Takip sorularıyla kantitatif trading mülakatı simüle eder.') },
  { id: 'formula', name: L('Formula tutor', 'Formül öğretmeni'), desc: L('Explain, derive, rearrange, test formulas.', 'Formülleri açıklar, türetir, düzenler, test eder.') },
  { id: 'planner', name: L('Study planner', 'Çalışma planlayıcı'), desc: L('Daily/weekly routine from your data.', 'Verilerinizden günlük/haftalık rutin.') },
];

export default function Coach({ go }: ScreenProps) {
  const t = useT();
  const [, forceAi] = useState(0);
  useEffect(() => onAiConfigChange(() => forceAi((n) => n + 1)), []);
  const configured = aiConfigured();
  const [mode, setMode] = useState<AiMode>('tutor');
  return (
    <div className="col fade-in">
      <ModuleHeader id="coach" chips={[{ k: t(L('AI key', 'YZ anahtarı')), v: configured ? (keyVerified() ? t(L('Verified', 'Doğrulandı')) : t(L('Added', 'Eklendi'))) : t(L('Missing', 'Yok')) }]} />
      {!configured && (
        <div className="panel" style={{ borderColor: 'var(--amber)' }}>
          <h3 className="amber">{t(L('AI key not added', 'YZ anahtarı eklenmedi'))}</h3>
          <p className="small">{t(L('The AI coach uses your own Anthropic API key, stored only on this device and sent only to api.anthropic.com — no server or local host needed. Add it in Settings → AI and tap “Test key”. Everything else in the app works fully offline; the deterministic planner below needs no AI.', 'YZ koçu kendi Anthropic API anahtarınla çalışır; anahtar sadece bu cihazda durur ve sadece api.anthropic.com’a gider — sunucu ya da yerel host gerekmez. Ayarlar → YZ’ye anahtarını gir ve “Anahtarı test et”e bas. Uygulamanın geri kalanı tamamen çevrimdışı çalışır; aşağıdaki deterministik planlayıcı YZ gerektirmez.'))}</p>
          <button className="btn sm mt" onClick={() => go('settings')}>{t(UI.settings)} →</button>
        </div>
      )}
      <div className="panel">
        <div className="row">{MODES.map((m) => <button key={m.id} className={`btn sm ${mode === m.id ? 'primary' : ''}`} onClick={() => setMode(m.id)} title={t(m.desc)}>{t(m.name)}</button>)}</div>
        <p className="small muted mt">{t(MODES.find((m) => m.id === mode)!.desc)} · {t(L('Every number the AI computes is re-evaluated by the app’s deterministic engine (shown underlined).', 'YZ’nin hesapladığı her sayı uygulamanın deterministik motoruyla yeniden hesaplanır (altı çizili gösterilir).'))}</p>
      </div>
      {/* 29 Dec 2026: the conversation happens in the AI panel (one history); this page picks the mode */}
      <div className="panel row between wrap gap-s">
        <span className="small">{t(L('Talk to the coach in the AI panel — it opens beside the page, in this mode.', 'Koçla YZ panelinde konuş — sayfanın yanında, bu modda açılır.'))}</span>
        <button className="btn primary" onClick={() => askAssistant({ mode })}>{t(L('Open in the AI panel', 'YZ panelinde aç'))} →</button>
      </div>
      <OldChat mode={mode} key={mode} />
      <div className="grid g2">
        <ExerciseGenerator enabled={configured} />
        <NotesImport enabled={configured} />
      </div>
      <DeterministicPlanner />
    </div>
  );
}

function Rendered({ text }: { text: string }) {
  const t = useT();
  const segs = processCalcTags(text);
  return (
    <>
      {segs.map((s, i) =>
        s.kind === 'text' ? <RichText key={i} text={s.text} /> : (
          <span key={i} className={`calc ${s.mismatch || s.error ? 'bad' : ''}`} title={s.error ? s.error : `${s.expr}${s.mismatch ? ` — ${t(L('model claimed', 'model iddiası'))} ${s.claimed}` : ''}`}>{s.text}{s.mismatch ? ' ⚠' : ''}</span>
        )
      )}
    </>
  );
}

/** conversations kept from before 29 Dec 2026 (read and clear only; new ones are in the AI panel) */
function OldChat({ mode }: { mode: AiMode }) {
  const t = useT();
  const log = useAppState((s) => s.aiLog.filter((m) => m.mode === mode));
  if (!log.length) return null;
  return (
    <details className="panel">
      <summary className="small">{t(L('Earlier conversation in this mode', 'Bu moddaki eski sohbet'))} · {log.length}</summary>
      <div className="chat mt" style={{ maxHeight: 460, overflowY: 'auto' }}>
        {log.map((m, i) => <div key={i} className={`msg ${m.role}`}>{m.role === 'assistant' ? <Rendered text={m.text} /> : m.text}</div>)}
      </div>
      <button type="button" className="btn sm ghost mt" onClick={() => setState((s) => { s.aiLog = s.aiLog.filter((m) => m.mode !== mode); })}>{t(L('Clear', 'Temizle'))}</button>
    </details>
  );
}

export function LegacyChat({ mode, enabled }: { mode: AiMode; enabled: boolean }) {
  const t = useT();
  const log = useAppState((s) => s.aiLog.filter((m) => m.mode === mode));
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const send = async () => {
    if (!input.trim() || busy) return;
    const msg: ChatMsg = { role: 'user', content: input };
    setState((s) => void s.aiLog.push({ t: Date.now(), role: 'user', text: input, mode }));
    setInput('');
    setBusy(true);
    setErr('');
    try {
      const history: ChatMsg[] = [...log.map((m) => ({ role: m.role, content: m.text })), msg];
      const reply = await askAI(mode, history);
      setState((s) => {
        s.aiLog.push({ t: Date.now(), role: 'assistant', text: reply, mode });
        if (s.aiLog.length > 400) s.aiLog = s.aiLog.slice(-400);
      });
    } catch (e) {
      setErr(String((e as Error).message));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="panel">
      <div className="chat" style={{ maxHeight: 460, overflowY: 'auto' }}>
        {log.length === 0 && <div className="empty small">{t(L('No messages yet in this mode.', 'Bu modda henüz mesaj yok.'))}</div>}
        {log.map((m, i) => <div key={i} className={`msg ${m.role}`}>{m.role === 'assistant' ? <Rendered text={m.text} /> : m.text}</div>)}
        {busy && <div className="msg assistant faint">…</div>}
      </div>
      {err && <div className="red small mt">{err}</div>}
      <form className="row mt" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input className="input" style={{ flex: 1 }} value={input} onChange={(e) => setInput(e.target.value)} disabled={!enabled} placeholder={enabled ? t(L('Ask in English or Turkish…', 'Türkçe veya İngilizce sorun…')) : t(L('Add your API key in Settings → AI', 'API anahtarını Ayarlar → YZ’ye ekle'))} />
        <button className="btn primary" disabled={!enabled || busy}>{t(UI.submit)}</button>
        <button type="button" className="btn ghost" onClick={() => setState((s) => { s.aiLog = s.aiLog.filter((m) => m.mode !== mode); })}>{t(L('Clear', 'Temizle'))}</button>
      </form>
    </div>
  );
}

function ExerciseGenerator({ enabled }: { enabled: boolean }) {
  const t = useT();
  const lang = useLang();
  const [topic, setTopic] = useState('');
  const [list, setList] = useState<VerifiedExercise[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const gen = async () => {
    setBusy(true);
    setErr('');
    try {
      const raw = await askAI('exercise', [{ role: 'user', content: `Topic: ${topic || 'my weakest areas from the context'}` }]);
      const v = verifyExerciseJson(raw);
      if (!v.length) throw new Error(t(L('No exercise passed deterministic verification.', 'Hiçbir alıştırma deterministik doğrulamadan geçmedi.')));
      setList(v);
      setAnswers({});
    } catch (e) {
      setErr(String((e as Error).message));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="panel">
      <h3>{t(L('AI-generated exercises (engine-verified)', 'YZ üretimi alıştırmalar (motorla doğrulanmış)'))}</h3>
      <div className="row mt"><input className="input" style={{ flex: 1 }} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={t(L('Topic, e.g. FX forward points', 'Konu, örn. forward puanları'))} /><button className="btn" disabled={!enabled || busy} onClick={gen}>{busy ? '…' : t(L('Generate', 'Üret'))}</button></div>
      {err && <div className="red small mt">{err}</div>}
      {list.map((x, i) => {
        const g = parseFloat((answers[i] ?? '').replace(',', '.'));
        const ok = Number.isFinite(g) ? Math.abs(g - x.answer) <= x.tolerance * Math.max(1, Math.abs(x.answer)) : null;
        return (
          <div key={i} className="panel tight mt">
            <div>{lang === 'tr' ? x.promptTr : x.promptEn}</div>
            <div className="row mt"><input className="input mono" style={{ width: 160 }} value={answers[i] ?? ''} onChange={(e) => setAnswers({ ...answers, [i]: e.target.value })} />{ok != null && <span className={ok ? 'green' : 'red'}>{ok ? '✓' : `✗ ${x.answer.toPrecision(8)}`}</span>}</div>
            {x.modelDisagreed && <div className="small amber mt">{t(Lf('The model’s own answer ({0}) disagreed with the engine; the engine value is used.', 'Modelin kendi cevabı ({0}) motorla çelişti; motor değeri kullanılıyor.', String(x.modelAnswer)))}</div>}
            <div className="small faint mono">{x.expression}</div>
          </div>
        );
      })}
    </div>
  );
}

function NotesImport({ enabled }: { enabled: boolean }) {
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const run = async (file: File) => {
    setBusy(true);
    setStatus('');
    try {
      const buf = await file.arrayBuffer();
      if (buf.byteLength > 20 * 1024 * 1024) throw new Error('File > 20 MB');
      let bin = '';
      const bytes = new Uint8Array(buf);
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      const raw = await askAI('extract', [{ role: 'user', content: `Extract a lesson, atomic flashcards and verifiable exercises from "${file.name}".` }], { attachment: { name: file.name, mediaType: isPdf ? 'application/pdf' : 'text/plain', base64: btoa(bin) } });
      const pack = parseExtraction(raw);
      let n = 0;
      pack.flashcards.forEach((c, i) => { if (addCard(`import:${file.name}`, c.front, c.back, `import:${file.name}:${i}:${c.front.slice(0, 40)}`)) n++; });
      setStatus(t(Lf('Imported {0} flashcards and {1} verified exercises from {2}.', '{2} dosyasından {0} kart ve {1} doğrulanmış alıştırma içe aktarıldı.', n, pack.exercises.length, file.name)) + (pack.lessonSummary ? `\n\n${pack.lessonTitle ?? ''}\n${pack.lessonSummary}` : ''));
    } catch (e) {
      setStatus(String((e as Error).message));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="panel">
      <h3>{t(L('Upload notes or PDFs', 'Not veya PDF yükleyin'))}</h3>
      <p className="small muted">{t(L('Extracts a lesson summary, atomic flashcards (into Spaced Repetition) and exercises whose answers are recomputed by the engine.', 'Bir ders özeti, atomik kartlar (Aralıklı Tekrar’a) ve cevapları motor tarafından yeniden hesaplanan alıştırmalar çıkarır.'))}</p>
      <input ref={fileRef} type="file" accept=".pdf,.txt,.md" style={{ display: 'none' }} onChange={(e) => e.target.files?.[0] && run(e.target.files[0])} />
      <button className="btn mt" disabled={!enabled || busy} onClick={() => fileRef.current?.click()}>{busy ? '…' : t(L('Choose file', 'Dosya seç'))}</button>
      {status && <div className="small mt" style={{ whiteSpace: 'pre-wrap' }}>{status}</div>}
    </div>
  );
}

/** Offline study planner: allocates the daily plan to the weakest skills, interleaved. */
function DeterministicPlanner() {
  const t = useT();
  const skills = useAppState((s) => s.skills);
  const plan = useAppState((s) => s.settings.dailyPlan);
  const due = useAppState((s) => s.cards.filter((c) => c.mem.due <= Date.now()).length);
  const ranked = Object.entries(skills).filter(([, v]) => v.n >= 3).sort((a, b) => skillFrac(a[0], a[1].level) - skillFrac(b[0], b[1].level));
  const weakMath = ranked.filter(([k]) => k.startsWith('math:')).slice(0, 3);
  const weakMem = ranked.filter(([k]) => k.startsWith('mem:')).slice(0, 2);
  const name = (k: string) => { const id = k.split(':')[1]; const g = GAMES.find((x) => x.id === id); return g ? t(g.name) : ANY_GEN[id] ? t(ANY_GEN[id].name) : id; };
  return (
    <div className="panel">
      <h3>{t(L('Today’s plan (deterministic, offline)', 'Bugünün planı (deterministik, çevrimdışı)'))}</h3>
      <ol className="mt">
        {plan.map((b) => (
          <li key={b.key} className="mt">
            <strong>{b.minutes} min · </strong>
            {b.key === 'memory' && (weakMem.length ? t(Lf('Memory Gym: {0} (your lowest levels)', 'Hafıza Salonu: {0} (en düşük seviyeleriniz)', weakMem.map(([k, v]) => `${name(k)} L${tier(v.level)}`).join(', '))) : t(L('Memory Gym: Digit Span and Ordered Words to calibrate levels', 'Hafıza Salonu: seviyeleri kalibre etmek için Rakam Dizisi ve Sıralı Kelime')))}
            {b.key === 'math' && (weakMath.length ? t(Lf('Quick Math Unlimited on {0}, then one 60-second Sprint', 'Hızlı Matematik Sınırsız: {0}, ardından bir 60 sn Sprint', weakMath.map(([k, v]) => `${name(k)} (L${tier20(v.level)})`).join(', '))) : t(L('Quick Math: Mixed Mathematics to discover weak drills', 'Hızlı Matematik: zayıf alıştırmaları bulmak için Karışık Matematik')))}
            {b.key === 'formula' && t(Lf('Spaced Repetition queue ({0} due), then Formula Reconstruction', 'Aralıklı Tekrar kuyruğu ({0} vadeli), ardından Formül Yeniden Kurma', due))}
            {b.key === 'arena' && t(L('Arena: one market-making game + probability drills', 'Arena: bir piyasa yapıcılık oyunu + olasılık alıştırmaları'))}
            {b.key === 'advmath' && t(L('Advanced Mathematics: one topic, read derivation, practise at your level', 'İleri Matematik: bir konu, türetmeyi okuyun, seviyenizde pratik yapın'))}
          </li>
        ))}
      </ol>
      {!aiConfigured() && <p className="small faint">{t(L('Add your API key for a richer weekly plan from the Study Planner mode.', 'Çalışma Planlayıcı modundan daha zengin bir haftalık plan için API anahtarını ekle.'))}</p>}
    </div>
  );
}
