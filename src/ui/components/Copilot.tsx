/**
 * The AI assistant built into every page. A button in the corner opens a panel that becomes part of the page
 * (Dec 2026): on wide screens a column on the right and on phones a band at the bottom — the page shrinks
 * beside it instead of being covered, and the edge can be dragged to resize. Answers stream in as they are
 * written (Stop, Copy, Regenerate, follow-up chips), like Marginalia's AI. The panel stays open while you move between pages. Each question
 * is sent with the text of the page you are looking at, plus any screenshots you attach (file picker,
 * paste with Ctrl+V, or drag and drop). Numbers in answers go through the [[calc:]] engine.
 */
import { useExamLocked } from '../../core/examLock';
import React, { useCallback, useEffect, useRef, useState, type ClipboardEvent, type DragEvent } from 'react';
import { ArrowUp, ImagePlus, Loader2, Sparkles, SquarePen, X, Eye, EyeOff, KeyRound, Scale, Zap, Brain, ListChecks, Lightbulb, Square, Copy, RotateCcw, Crop, Quote } from 'lucide-react';
import { toShot, startSnip, ASK_EVENT, type AskDetail } from './aiBus';
import { moduleKnowledge, cleanPageText } from '../../ai/knowledge';
import { L, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { formatAiText } from '../../ai/format';
import { NoteActions } from './NoteActions';
import { askAI, aiConfigured, onAiConfigChange, setDeviceKey, testDeviceKey, type AiImage, type ChatMsg } from '../../ai/client';
import { APP_NAME } from '../../appKind';
import { Markdown } from './Markdown';
import './copilot.css';

type Shot = AiImage & { url: string };
type Msg = { role: 'user' | 'assistant'; text: string; shots?: string[]; page?: string };
const STORE = 'mql.copilot.v1';
/** One-tap questions: the topic is what you typed, or the page you are on. */
const QUICK = [
  { id: 'rules', icon: <Scale size={14} />, label: L('Rules', 'Kurallar'), ask: L('RULES — {t}: give me the rules and formulas, precisely, and when each one applies.', 'KURALLAR — {t}: kuralları ve formülleri net biçimde ver, hangisi ne zaman geçerli söyle.') },
  { id: 'shortcuts', icon: <Zap size={14} />, label: L('Shortcuts', 'Kısayollar'), ask: L('SHORTCUTS — {t}: quick mental tricks and approximations I can use at the table, and when they are exact or only approximate.', 'KISAYOLLAR — {t}: masada kullanabileceğim hızlı akıl yolları ve yaklaşık hesaplar; hangisi kesin, hangisi yaklaşık söyle.') },
  { id: 'memory', icon: <Brain size={14} />, label: L('Memory techniques', 'Hafıza teknikleri'), ask: L('MEMORY TECHNIQUES — {t}: how do I remember this for good? Use the app’s memory methods (image, story, contrast, chunking, pattern, rhyme, anchor, memory palace).', 'HAFIZA TEKNİKLERİ — {t}: bunu kalıcı olarak nasıl hatırlarım? Uygulamanın hafıza yöntemlerini kullan (imge, hikâye, karşıtlık, parçalama, örüntü, kafiye, çapa, hafıza sarayı).') },
  { id: 'examples', icon: <ListChecks size={14} />, label: L('Examples', 'Örnekler'), ask: L('EXAMPLES — {t}: two or three worked casino or poker examples, step by step, with the numbers.', 'ÖRNEKLER — {t}: kumarhane veya pokerden iki-üç çözümlü örnek, adım adım ve sayılarıyla.') },
  { id: 'intuition', icon: <Lightbulb size={14} />, label: L('Intuition', 'Sezgi'), ask: L('INTUITION — {t}: why is it true? Explain the intuition in plain words with a picture or a tiny case I can count by hand, before any formula.', 'SEZGİ — {t}: bu neden doğru? Formülden önce, sade kelimelerle, bir resim ya da elle sayabileceğim küçük bir örnekle sezgisini anlat.') },
];
const MAX_SHOTS = 5;

function loadMsgs(): Msg[] {
  try { return (JSON.parse(localStorage.getItem(STORE) || '[]') as Msg[]).slice(-40); } catch { return []; }
}
function saveMsgs(m: Msg[]) {
  // screenshots are not kept between sessions (size); only a marker that there were some
  try { localStorage.setItem(STORE, JSON.stringify(m.slice(-40).map((x) => ({ ...x, shots: x.shots?.length ? x.shots.map(() => '') : undefined, page: undefined })))); } catch { /* full or unavailable */ }
}

/** Visible text of the current page (28 Dec 2026: cleaned — no menus, buttons, inputs or panels; short). */
function pageText(): string {
  const crumb = ((document.querySelector('.mstrip-crumb') as HTMLElement | null)?.innerText ?? '').replace(/\s*\n\s*/g, ' ').trim();
  const body = cleanPageText();
  return `${crumb ? `Page: ${crumb}\n` : ''}${body}`;
}

/** Calc tags → numbers, LaTeX tidied (shared with every AI panel). */
const withCalc = formatAiText;

export function Copilot() {
  const examLocked = useExamLocked(); // closed during a test until the answers are submitted
  useEffect(() => { if (examLocked) setOpen(false); }, [examLocked]);
  const t = useT();
  const lang = useAppState((s) => s.settings.lang);
  const [, force] = useState(0);
  useEffect(() => onAiConfigChange(() => force((n) => n + 1)), []);
  const [open, setOpen] = useState(() => { try { return sessionStorage.getItem('mql.copilot.open') === '1'; } catch { return false; } });
  const [msgs, setMsgs] = useState<Msg[]>(loadMsgs);
  const [draft, setDraft] = useState('');
  const [shots, setShots] = useState<Shot[]>([]);
  // 28 Dec 2026: a passage selected on the page or inside an answer, asked about with the next question
  const [quote, setQuote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sharePage, setSharePage] = useState(true);
  const [drag, setDrag] = useState(false);
  const [keyDraft, setKeyDraft] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const ready = aiConfigured();
  const abortRef = useRef<AbortController | null>(null);
  const [copied, setCopied] = useState(-1);
  const phone = useNarrow();
  // panel size (drag the edge): width on wide screens, height on phones; kept on this device
  const [size, setSize] = useState(() => { try { const v = JSON.parse(localStorage.getItem('mql.copilot.size') || '{}'); return { w: +v.w || 460, h: +v.h || 0.5 }; } catch { return { w: 460, h: 0.5 }; } });
  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty('--cp-w', `${Math.round(Math.min(Math.max(size.w, 300), window.innerWidth * 0.6))}px`);
    r.setProperty('--cp-h', `calc(${Math.round(Math.min(Math.max(size.h, 0.3), 0.75) * 100)}dvh / var(--z, 1))`);
    try { localStorage.setItem('mql.copilot.size', JSON.stringify(size)); } catch { /* */ }
  }, [size]);
  const startResize = (e: React.PointerEvent) => {
    e.preventDefault();
    const move = (ev: PointerEvent) => setSize((z) => (phone ? { ...z, h: 1 - ev.clientY / window.innerHeight } : { ...z, w: window.innerWidth - ev.clientX }));
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); document.documentElement.classList.remove('cp-resizing'); };
    document.documentElement.classList.add('cp-resizing');
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('copilot-open', open);
    try { sessionStorage.setItem('mql.copilot.open', open ? '1' : '0'); } catch { /* */ }
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);
  useEffect(() => { saveMsgs(msgs); const el = listRef.current; if (el && (!busy || el.scrollHeight - el.scrollTop - el.clientHeight < 160)) el.scrollTo({ top: el.scrollHeight, behavior: busy ? 'auto' : 'smooth' }); }, [msgs, busy]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); setOpen((o) => !o); } };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    const onClose = () => setOpen(false);
    window.addEventListener('mql:copilot', onOpen);
    window.addEventListener('mql:copilot-close', onClose);
    const onToggle = () => setOpen((o) => !o);
    window.addEventListener('mql:copilot-toggle', onToggle);
    return () => { window.removeEventListener('mql:copilot-toggle', onToggle); window.removeEventListener('keydown', onKey); window.removeEventListener('mql:copilot', onOpen); window.removeEventListener('mql:copilot-close', onClose); };
  }, []);

  // asks from the page: selected text, a screen snip, preset questions — open, and send straight away when asked
  const sendRef = useRef<(text?: string, base?: Msg[], opt?: { images?: Shot[]; quote?: string }) => Promise<void>>(async () => undefined);
  useEffect(() => {
    const onAsk = (e: Event) => {
      const d = (e as CustomEvent<AskDetail>).detail ?? {};
      setOpen(true); setErr('');
      if (d.send && (d.prompt || d.image || d.quote)) {
        // wait one frame so the panel is mounted, then send with exactly this image / quote
        setTimeout(() => void sendRef.current(d.prompt ?? '', undefined, { images: d.image ? [d.image] : [], quote: d.quote ?? '' }), 30);
      } else {
        if (d.quote) setQuote(d.quote);
        if (d.image) setShots((x) => [...x, d.image!].slice(0, MAX_SHOTS));
        if (d.prompt) setDraft(d.prompt);
        setTimeout(() => inputRef.current?.focus(), 60);
      }
    };
    window.addEventListener(ASK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, []);

  const addFiles = useCallback(async (files: Iterable<File | Blob>) => {
    const imgs = [...files].filter((f) => f.type.startsWith('image/'));
    if (!imgs.length) return;
    try {
      const next = await Promise.all(imgs.map(toShot));
      setShots((s) => [...s, ...next].slice(0, MAX_SHOTS));
    } catch { setErr(t(L('That image could not be read.', 'Bu görsel okunamadı.'))); }
  }, [t]);

  const send = async (text = draft, base?: Msg[], opt?: { images?: Shot[]; quote?: string }) => {
    const useShots = opt?.images ?? shots;
    const useQuote = (opt?.quote ?? quote).trim();
    const q0 = text.trim() || (useShots.length ? (lang === 'tr' ? 'Bu ekran görüntüsünü açıkla ve içindeki soruyu adım adım çöz.' : 'Explain this screenshot and solve the question in it step by step.') : '');
    if (!q0 && !useQuote) return;
    // a selected passage goes in front of the question as a quote
    const q = useQuote ? `> ${useQuote.slice(0, 4000).replace(/\n/g, '\n> ')}\n\n${q0 || (lang === 'tr' ? 'Bu seçili kısmı açıkla.' : 'Explain this selected part.')}` : q0;
    if (!q || busy || !ready) return;
    const page = sharePage ? pageText() : '';
    const mine: Msg = { role: 'user', text: q, shots: useShots.map((s) => s.url), page };
    const next = [...(base ?? msgs), mine];
    setMsgs([...next, { role: 'assistant', text: '' }]); setDraft(''); setErr(''); setBusy(true);
    const images = useShots.map(({ mediaType, base64 }) => ({ mediaType, base64 }));
    setShots([]); setQuote('');
    const ac = new AbortController(); abortRef.current = ac;
    const put = (txt: string) => setMsgs((m) => { const c = m.slice(); c[c.length - 1] = { role: 'assistant', text: txt }; return c; });
    try {
      const history: ChatMsg[] = next.slice(-20).map((m) => ({ role: m.role, content: m.text }));
      const reply = await askAI('copilot', history, { includeRecentSessions: false, images, page, app: APP_NAME, knowledge: moduleKnowledge(lang), onDelta: put, signal: ac.signal });
      put(reply || (ac.signal.aborted ? t(L('(stopped)', '(durduruldu)')) : ''));
    } catch (e) {
      setMsgs((m) => (m.length && m[m.length - 1].role === 'assistant' && !m[m.length - 1].text ? m.slice(0, -1) : m));
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); abortRef.current = null; }
  };
  sendRef.current = send;
  const stop = () => abortRef.current?.abort();
  /** ask the last question again (drops the last answer) */
  const regenerate = () => {
    if (busy) return;
    let k = msgs.length - 1; while (k >= 0 && msgs[k].role !== 'user') k--;
    if (k < 0) return;
    void send(msgs[k].text, msgs.slice(0, k));
  };
  const copy = (i: number, txt: string) => { void navigator.clipboard?.writeText(withCalc(txt)).then(() => { setCopied(i); setTimeout(() => setCopied(-1), 1400); }); };
  // 28 Dec 2026: "Shorter" / "More detail" first — they change the answer length without retyping
  const FOLLOW = [
    L('Shorter, please — key result and steps only', 'Daha kısa — sadece sonuç ve adımlar'), L('More detail, step by step', 'Daha detaylı, adım adım'),
    L('Simpler, please', 'Daha basit anlat'), L('Give a numerical example', 'Sayısal bir örnek ver'),
    L('What is the intuition?', 'Sezgisi ne?'), L('Test me with one question', 'Bana bir soru sor'),
  ];

  const onPaste = (e: ClipboardEvent) => {
    const files = [...e.clipboardData.items].filter((i) => i.type.startsWith('image/')).map((i) => i.getAsFile()).filter((f): f is File => !!f);
    if (files.length) { e.preventDefault(); void addFiles(files); }
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDrag(false); void addFiles(e.dataTransfer.files); };

  const suggestions = [
    L('Explain this page to me simply', 'Bu sayfayı bana basitçe anlat'),
    L('Solve the question on this page step by step', 'Bu sayfadaki soruyu adım adım çöz'),
    L('I don’t understand — start from zero', 'Anlamadım, sıfırdan anlat'),
  ];

  return (
    <>
      {!open && !examLocked && (
        <button className="cp-fab" onClick={() => setOpen(true)} aria-label={t(L('Open the AI assistant', 'Yapay zekâ asistanını aç'))} title="Ctrl+J">
          <Sparkles size={20} />
          <span>{t(L('Ask AI', 'YZ’ye sor'))}</span>
        </button>
      )}
      {open && (
        <aside className={`cp-panel ${drag ? 'drag' : ''}`} aria-label={t(L('AI assistant', 'Yapay zekâ asistanı'))}
          onDragOver={(e) => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); setDrag(true); } }}
          onDragLeave={(e) => { if (e.currentTarget === e.target) setDrag(false); }}
          onDrop={onDrop}
          onPaste={onPaste}>
          <div className="cp-resize" onPointerDown={startResize} role="separator" aria-orientation={phone ? 'horizontal' : 'vertical'} aria-label={t(L('Drag to resize', 'Boyutlandırmak için sürükle'))} title={t(L('Drag to resize', 'Boyutlandırmak için sürükle'))} />
          <header className="cp-head">
            <Sparkles size={16} className="cp-spark" />
            <strong>{t(L('AI assistant', 'YZ asistanı'))}</strong>
            <span className="cp-sp" />
            <button className={`btn sm ghost ${sharePage ? 'on' : ''}`} onClick={() => setSharePage((v) => !v)} title={t(sharePage ? L('The AI sees this page. Click to stop.', 'YZ bu sayfayı görüyor. Kapatmak için tıkla.') : L('The AI does not see this page. Click to share it.', 'YZ bu sayfayı görmüyor. Paylaşmak için tıkla.'))} aria-pressed={sharePage}>
              {sharePage ? <Eye size={15} /> : <EyeOff size={15} />}<span className="cp-hide-s">{t(L('Page', 'Sayfa'))}</span>
            </button>
            <button className="btn sm ghost" onClick={() => { setMsgs([]); setErr(''); setShots([]); }} title={t(L('New chat', 'Yeni sohbet'))} aria-label={t(L('New chat', 'Yeni sohbet'))}><SquarePen size={15} /></button>
            <button className="btn sm ghost" onClick={() => setOpen(false)} aria-label={t(L('Close', 'Kapat'))} title="Ctrl+J"><X size={16} /></button>
          </header>

          {!ready ? (
            <div className="cp-setup">
              <KeyRound size={22} />
              <p>{t(L('To use the assistant, paste your Anthropic API key once. It is kept only on this device: never exported, backed up or synced, and sent only to Anthropic.', 'Asistanı kullanmak için Anthropic API anahtarını bir kez yapıştır. Anahtar sadece bu cihazda kalır: dışa aktarılmaz, yedeğe girmez, senkronlanmaz ve yalnızca Anthropic’e gönderilir.'))}</p>
              <form onSubmit={(e) => { e.preventDefault(); if (keyDraft.trim().startsWith('sk-')) { setDeviceKey(keyDraft); setKeyDraft(''); void testDeviceKey().then((r) => { if (!r.ok) setErr(r.error); }); } else setErr(t(L('That does not look like an Anthropic key (it starts with sk-ant-).', 'Bu bir Anthropic anahtarına benzemiyor (sk-ant- ile başlar).'))); }}>
                <input className="input mono" type="password" autoComplete="off" placeholder="sk-ant-…" value={keyDraft} onChange={(e) => setKeyDraft(e.target.value)} aria-label={t(L('Anthropic API key', 'Anthropic API anahtarı'))} />
                <button className="btn primary" disabled={!keyDraft.trim()}>{t(L('Save', 'Kaydet'))}</button>
              </form>
              <p className="small muted">{t(L('It is checked once with a tiny test request. Change or remove it any time in Settings → AI.', 'Küçük bir test isteğiyle bir kez doğrulanır. İstediğin zaman Ayarlar → YZ bölümünden değiştirip silebilirsin.'))}</p>
              {err && <div className="cp-err">{err}</div>}
            </div>
          ) : (
            <>
              <div className="cp-list" ref={listRef}>
                {msgs.length === 0 && (
                  <div className="cp-empty">
                    <p>{t(L('Ask anything about the page you are on — the assistant sees it and knows the courses. Tap Rules, Shortcuts, Memory techniques, Examples or Intuition below (type a topic first, or leave it empty for this page). You can also add a screenshot with the picture button, paste one with Ctrl+V, or drag it here.', 'Bulunduğun sayfayla ilgili her şeyi sor; asistan sayfayı görüyor ve kursları biliyor. Alttaki Kurallar, Kısayollar, Hafıza teknikleri, Örnekler ya da Sezgi düğmelerine dokun (önce bir konu yaz ya da boş bırakırsan bu sayfa için sorar). Ekran görüntüsü de ekleyebilirsin: resim düğmesiyle seç, Ctrl+V ile yapıştır ya da buraya sürükle.'))}</p>
                    <div className="cp-sugs">{suggestions.map((s) => <button key={s.en} className="cp-sug" onClick={() => send(t(s))}>{t(s)}</button>)}</div>
                  </div>
                )}
                {msgs.map((m, i) => {
                  const last = i === msgs.length - 1;
                  const streaming = busy && last && m.role === 'assistant';
                  return (
                    <div key={i} className={`cp-msg ${m.role}`}>
                      {m.shots && m.shots.length > 0 && (
                        <div className="cp-shots">{m.shots.map((u, j) => (u ? <img key={j} src={u} alt="" /> : <span key={j} className="cp-shot-gone">🖼</span>))}</div>
                      )}
                      {m.role === 'user' ? <div className="cp-bubble">{m.text.startsWith('> ') ? <Markdown text={m.text} /> : m.text}</div> : (
                        streaming && !m.text ? <div className="cp-thinking"><Loader2 size={15} className="spin" />{t(L('Thinking…', 'Düşünüyor…'))}</div> : (
                          <div className={`cp-answer ${streaming ? 'live' : ''}`}><Markdown text={withCalc(m.text)} /></div>
                        )
                      )}
                      {m.role === 'assistant' && !streaming && m.text && (
                        <div className="cp-acts">
                          <button className="cp-act" onClick={() => copy(i, m.text)}><Copy size={13} />{copied === i ? t(L('Copied', 'Kopyalandı')) : t(L('Copy', 'Kopyala'))}</button>
                          {last && <button className="cp-act" onClick={regenerate}><RotateCcw size={13} />{t(L('Regenerate', 'Yeniden yaz'))}</button>}
                          <NoteActions text={withCalc(m.text)} question={[...msgs.slice(0, i)].reverse().find((x) => x.role === 'user')?.text} source="ai" />
                        </div>
                      )}
                      {m.role === 'assistant' && last && !busy && m.text && (
                        <div className="cp-follow">{FOLLOW.map((f) => <button key={f.en} className="cp-chip" onClick={() => send(t(f))}>{t(f)}</button>)}</div>
                      )}
                    </div>
                  );
                })}
                {err && <div className="cp-err">{err}</div>}
              </div>

              <form className="cp-compose" onSubmit={(e) => { e.preventDefault(); void send(); }}>
                <div className="cp-quick" role="group" aria-label={t(L('Quick questions', 'Hızlı sorular'))}>
                  {QUICK.map((q) => (
                    <button key={q.id} type="button" className="cp-chip" disabled={busy}
                      title={t(L('About what you typed, or about this page', 'Yazdığın konu ya da bu sayfa hakkında'))}
                      onClick={() => send(t(q.ask).replace('{t}', draft.trim() || t(L('the topic on this page', 'bu sayfadaki konu'))))}>
                      {q.icon}{t(q.label)}
                    </button>
                  ))}
                </div>
                {quote && (
                  <div className="cp-quote"><Quote size={13} /><span>{quote.length > 220 ? `${quote.slice(0, 220)}…` : quote}</span><button type="button" onClick={() => setQuote('')} aria-label={t(L('Remove the quote', 'Alıntıyı kaldır'))}><X size={12} /></button></div>
                )}
                {shots.length > 0 && (
                  <div className="cp-pending">
                    {shots.map((s, i) => (
                      <span key={i} className="cp-thumb"><img src={s.url} alt="" /><button type="button" onClick={() => setShots((x) => x.filter((_, j) => j !== i))} aria-label={t(L('Remove image', 'Görseli kaldır'))}><X size={12} /></button></span>
                    ))}
                  </div>
                )}
                <div className="cp-row">
                  <button type="button" className="btn ghost cp-attach" onClick={() => startSnip()} disabled={busy} aria-label={t(L('Select a part of the screen (S)', 'Ekrandan bölüm seç (S)'))} title={t(L('Select a part of the screen and ask about it (S)', 'Ekrandan bir bölüm seç ve onu sor (S)'))}><Crop size={18} /></button>
                  <button type="button" className="btn ghost cp-attach" onClick={() => fileRef.current?.click()} disabled={shots.length >= MAX_SHOTS} aria-label={t(L('Attach a screenshot', 'Ekran görüntüsü ekle'))} title={t(L('Attach a screenshot', 'Ekran görüntüsü ekle'))}><ImagePlus size={18} /></button>
                  <textarea ref={inputRef} className="input" rows={1} value={draft} placeholder={t(L('Ask about this page…', 'Bu sayfayla ilgili sor…'))}
                    onChange={(e) => { setDraft(e.target.value); e.target.style.height = 'auto'; e.target.style.height = `${Math.min(140, e.target.scrollHeight)}px`; }}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }} />
                  {busy ? <button type="button" className="btn cp-send cp-stop" onClick={stop} aria-label={t(L('Stop', 'Durdur'))} title={t(L('Stop', 'Durdur'))}><Square size={14} fill="currentColor" /></button>
                    : <button className="btn primary cp-send" disabled={!draft.trim() && !shots.length && !quote} aria-label={t(L('Send', 'Gönder'))}><ArrowUp size={18} /></button>}
                </div>
                <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) void addFiles(e.target.files); e.target.value = ''; }} />
              </form>
            </>
          )}
          {drag && <div className="cp-drop">{t(L('Drop the screenshot here', 'Ekran görüntüsünü buraya bırak'))}</div>}
        </aside>
      )}
    </>
  );
}

/** phones (portrait cover screen): the panel docks at the bottom instead of the right */
function useNarrow(): boolean {
  const q = '(max-width: 700px)';
  const [n, setN] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(q).matches);
  useEffect(() => { const m = matchMedia(q); const f = () => setN(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return n;
}
