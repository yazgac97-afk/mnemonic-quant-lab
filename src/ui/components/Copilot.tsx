/**
 * The AI assistant built into every page — the app's only AI conversation (29 Dec 2026).
 * Every entry point opens this one panel and writes into this one history: the corner button / top bar, text
 * selected on a page or in an answer, a screen snip, the AI buttons of lessons and exercises ("Explain the
 * intuition", "Ask about this question"), and the AI coach's modes (chosen in the panel header).
 * The panel becomes part of the page (a column on the right, a band at the bottom on phones); the page shrinks
 * beside it instead of being covered, and the edge can be dragged to resize. Answers stream in (Stop, Copy,
 * Regenerate, three follow-ups). Above the input the panel shows exactly what goes with the question (page text,
 * the module's sheet, an exercise, a quote, images); the key is never part of it. Numbers in answers go through
 * the [[calc:]] engine.
 */
import { useExamLocked } from '../../core/examLock';
import React, { useCallback, useEffect, useRef, useState, type ClipboardEvent, type DragEvent } from 'react';
import { ArrowUp, ImagePlus, Loader2, Sparkles, SquarePen, X, KeyRound, Square, Copy, RotateCcw, Crop, Quote, Check, Paperclip } from 'lucide-react';
import { toShot, startSnip, ASK_EVENT, type AskDetail } from './aiBus';
import { moduleKnowledge, cleanPageText } from '../../ai/knowledge';
import { L, Lf, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { formatAiText } from '../../ai/format';
import { NoteActions } from './NoteActions';
import { askAI, aiConfigured, onAiConfigChange, setDeviceKey, testDeviceKey, type AiImage, type AiMode, type ChatMsg } from '../../ai/client';
import { PANEL_MODES, NEEDS_PERFORMANCE, STYLES, withMaterial } from '../../ai/modes';
import { APP_NAME } from '../../appKind';
import { Markdown } from './Markdown';
import { fitMath } from './fitMath';
import './copilot.css';

type Shot = AiImage & { url: string };
type Msg = {
  role: 'user' | 'assistant'; text: string; shots?: string[];
  /** what the model received for this turn when it differs from what is shown (exercise / lesson material) */
  model?: string; mode?: AiMode;
  /** labels of what went with the question (shown under it) */
  sent?: string[]; ctxLabel?: string;
};
const STORE = 'mql.copilot.v1';
const MAX_SHOTS = 5;

function loadMsgs(): Msg[] {
  try { return (JSON.parse(localStorage.getItem(STORE) || '[]') as Msg[]).slice(-40); } catch { return []; }
}
function saveMsgs(m: Msg[]) {
  // screenshots and attached material are not kept between sessions (size); only markers that there were some
  try { localStorage.setItem(STORE, JSON.stringify(m.slice(-40).map((x) => ({ ...x, shots: x.shots?.length ? x.shots.map(() => '') : undefined, model: undefined })))); } catch { /* full or unavailable */ }
}

/** Visible text of the current page (cleaned — no menus, buttons, inputs or panels; short). */
function pageText(): string {
  const crumb = ((document.querySelector('.mstrip-crumb') as HTMLElement | null)?.innerText ?? '').replace(/\s*\n\s*/g, ' ').trim();
  const body = cleanPageText();
  return `${crumb ? `Page: ${crumb}\n` : ''}${body}`;
}

const withCalc = formatAiText;

/** a friendlier line for the errors people actually meet, plus what to do */
function errorKind(msg: string): 'key' | 'net' | 'busy' | 'other' {
  if (/401|anahtar|api key|not set up|kurulmadı/i.test(msg)) return 'key';
  if (/ulaşılamadı|could not reach|network|bağlantı/i.test(msg)) return 'net';
  if (/429|529|overloaded|5\d\d|kota|quota|rate/i.test(msg)) return 'busy';
  return 'other';
}

export function Copilot() {
  const examLocked = useExamLocked(); // closed during a test until the answers are submitted
  const lockedRef = useRef(examLocked);
  lockedRef.current = examLocked;
  useEffect(() => { if (examLocked) setOpen(false); }, [examLocked]);
  const t = useT();
  const lang = useAppState((s) => s.settings.lang);
  const [, force] = useState(0);
  useEffect(() => onAiConfigChange(() => force((n) => n + 1)), []);
  const [open, setOpen] = useState(() => { try { return sessionStorage.getItem('mql.copilot.open') === '1'; } catch { return false; } });
  const [msgs, setMsgs] = useState<Msg[]>(loadMsgs);
  const [draft, setDraft] = useState('');
  const [shots, setShots] = useState<Shot[]>([]);
  const [quote, setQuote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sharePage, setSharePage] = useState(true);
  const [shareSheet, setShareSheet] = useState(true);
  const [mode, setMode] = useState<AiMode>('copilot');
  const [style, setStyle] = useState('');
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
  useEffect(() => {
    saveMsgs(msgs);
    const el = listRef.current;
    if (el && (!busy || el.scrollHeight - el.scrollTop - el.clientHeight < 160)) el.scrollTo({ top: el.scrollHeight, behavior: busy ? 'auto' : 'smooth' });
    const id = requestAnimationFrame(() => fitMath(listRef.current));
    return () => cancelAnimationFrame(id);
  }, [msgs, busy, size]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); if (!lockedRef.current) setOpen((o) => !o); } };
    const onOpen = () => { if (!lockedRef.current) setOpen(true); };
    const onClose = () => setOpen(false);
    const onToggle = () => { if (!lockedRef.current) setOpen((o) => !o); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mql:copilot', onOpen);
    window.addEventListener('mql:copilot-close', onClose);
    window.addEventListener('mql:copilot-toggle', onToggle);
    return () => { window.removeEventListener('mql:copilot-toggle', onToggle); window.removeEventListener('keydown', onKey); window.removeEventListener('mql:copilot', onOpen); window.removeEventListener('mql:copilot-close', onClose); };
  }, []);

  type SendOpt = { images?: Shot[]; quote?: string; context?: string; contextLabel?: string; mode?: AiMode };
  const sendRef = useRef<(text?: string, base?: Msg[], opt?: SendOpt) => Promise<void>>(async () => undefined);
  useEffect(() => {
    const onAsk = (e: Event) => {
      if (lockedRef.current) return;
      const d = (e as CustomEvent<AskDetail>).detail ?? {};
      setOpen(true); setErr('');
      if (d.mode && !d.context) setMode(d.mode);
      if (d.send && (d.prompt || d.image || d.quote)) {
        // wait one frame so the panel is mounted, then send with exactly this image / quote / material
        setTimeout(() => void sendRef.current(d.prompt ?? '', undefined, { images: d.image ? [d.image] : [], quote: d.quote ?? '', context: d.context, contextLabel: d.contextLabel, mode: d.mode }), 30);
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

  const send = async (text = draft, base?: Msg[], opt?: SendOpt) => {
    const useShots = opt?.images ?? shots;
    const useQuote = (opt?.quote ?? quote).trim();
    // an answer style turns the typed topic (or this page) into the style's request
    const st = !opt && style ? STYLES.find((x) => x.id === style) : undefined;
    const typed = text.trim();
    const q0 = st ? t(st.ask).replace('{t}', typed || t(L('the topic on this page', 'bu sayfadaki konu')))
      : typed || (useShots.length ? (lang === 'tr' ? 'Bu ekran görüntüsünü açıkla ve içindeki soruyu adım adım çöz.' : 'Explain this screenshot and solve the question in it step by step.') : '');
    if (!q0 && !useQuote) return;
    const q = useQuote ? `> ${useQuote.slice(0, 4000).replace(/\n/g, '\n> ')}\n\n${q0 || (lang === 'tr' ? 'Bu seçili kısmı açıkla.' : 'Explain this selected part.')}` : q0;
    if (!q || busy || !ready) return;
    const m: AiMode = opt?.mode ?? (opt?.context ? 'tutor' : mode);
    const page = sharePage ? pageText() : '';
    const knowledge = shareSheet ? moduleKnowledge(lang) : '';
    const sent: string[] = [];
    if (opt?.contextLabel || opt?.context) sent.push(opt?.contextLabel ?? t(L('this exercise', 'bu alıştırma')));
    if (page.trim()) sent.push(t(L('page', 'sayfa')));
    if (knowledge.trim()) sent.push(t(L('module sheet', 'modül kartı')));
    if (useQuote) sent.push(t(L('quote', 'alıntı')));
    if (useShots.length) sent.push(t(Lf('{0} image(s)', '{0} görsel', useShots.length)));
    if (NEEDS_PERFORMANCE.has(m)) sent.push(t(L('your statistics', 'istatistiklerin')));
    const mine: Msg = { role: 'user', text: q, shots: useShots.map((s) => s.url), model: opt?.context ? withMaterial(opt.contextLabel ?? 'exercise', opt.context, q) : undefined, mode: m, sent, ctxLabel: opt?.contextLabel };
    const next = [...(base ?? msgs), mine];
    setMsgs([...next, { role: 'assistant', text: '' }]); setDraft(''); setErr(''); setBusy(true); setStyle('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
    const images = useShots.map(({ mediaType, base64 }) => ({ mediaType, base64 }));
    setShots([]); setQuote('');
    const ac = new AbortController(); abortRef.current = ac;
    const put = (txt: string) => setMsgs((mm) => { const c = mm.slice(); c[c.length - 1] = { role: 'assistant', text: txt }; return c; });
    try {
      const history: ChatMsg[] = next.slice(-20).map((x) => ({ role: x.role, content: x.model ?? x.text }));
      const reply = await askAI(m, history, { includeRecentSessions: NEEDS_PERFORMANCE.has(m), images, page, app: APP_NAME, knowledge, onDelta: put, signal: ac.signal });
      put(reply || (ac.signal.aborted ? t(L('(stopped)', '(durduruldu)')) : ''));
    } catch (e) {
      setMsgs((mm) => (mm.length && mm[mm.length - 1].role === 'assistant' && !mm[mm.length - 1].text ? mm.slice(0, -1) : mm));
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); abortRef.current = null; }
  };
  sendRef.current = send;
  const stop = () => abortRef.current?.abort();
  /** ask the last question again (drops the last answer; also "Try again" after an error) */
  const regenerate = () => {
    if (busy) return;
    let k = msgs.length - 1; while (k >= 0 && msgs[k].role !== 'user') k--;
    if (k < 0) return;
    const u = msgs[k];
    const material = u.model?.match(/^Here is the material I am studying \((.*?)\), with its verified worked solution where there is one\.\n\n([\s\S]*)\n\n---\nMy question: /);
    void send(u.text, msgs.slice(0, k), { images: [], quote: '', mode: u.mode, context: material?.[2], contextLabel: material?.[1] ?? u.ctxLabel });
  };
  const copy = (i: number, txt: string) => { void navigator.clipboard?.writeText(withCalc(txt)).then(() => { setCopied(i); setTimeout(() => setCopied(-1), 1400); }); };
  // 29 Dec 2026: three follow-ups (shorter / more detail / an example); the answer styles moved next to the input
  const FOLLOW = [
    L('Shorter, please — key result and steps only', 'Daha kısa — sadece sonuç ve adımlar'),
    L('More detail, step by step', 'Daha detaylı, adım adım'),
    L('Give a numerical example', 'Sayısal bir örnek ver'),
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
  const kind = err ? errorKind(err) : null;
  const modeInfo = PANEL_MODES.find((x) => x.id === mode) ?? PANEL_MODES[0];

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
            <select className="cp-mode" value={mode} onChange={(e) => setMode(e.target.value as AiMode)} aria-label={t(L('Mode', 'Mod'))} title={t(modeInfo.desc)}>
              {PANEL_MODES.map((x) => <option key={x.id} value={x.id}>{t(x.name)}</option>)}
            </select>
            <span className="cp-sp" />
            <button className="btn sm ghost" onClick={() => { setMsgs([]); setErr(''); setShots([]); setQuote(''); }} title={t(L('New chat', 'Yeni sohbet'))} aria-label={t(L('New chat', 'Yeni sohbet'))}><SquarePen size={15} /></button>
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
                    <p>{mode === 'copilot'
                      ? t(L('Ask about the page you are on — the assistant sees it and knows this module. Select text on the page, press S to cut out part of the screen, or add a picture.', 'Bulunduğun sayfayla ilgili sor — asistan sayfayı görüyor ve bu modülü biliyor. Sayfada bir metni seçebilir, S ile ekrandan bir bölüm kesebilir ya da resim ekleyebilirsin.'))
                      : `${t(modeInfo.name)}: ${t(modeInfo.desc)}`}</p>
                    {mode === 'copilot' && <div className="cp-sugs">{suggestions.map((s) => <button key={s.en} className="cp-sug" onClick={() => send(t(s))}>{t(s)}</button>)}</div>}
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
                      {m.role === 'user' ? (
                        <>
                          <div className="cp-bubble">{m.text.startsWith('> ') ? <Markdown text={m.text} /> : m.text}</div>
                          {m.sent && m.sent.length > 0 && <div className="cp-sent" title={t(L('Sent with this question', 'Bu soruyla gönderilenler'))}><Paperclip size={11} />{m.sent.join(' · ')}{m.mode && m.mode !== 'copilot' ? ` · ${t((PANEL_MODES.find((x) => x.id === m.mode) ?? PANEL_MODES[0]).name)}` : ''}</div>}
                        </>
                      ) : (
                        streaming && !m.text ? <div className="cp-thinking"><Loader2 size={15} className="spin" />{t(L('Thinking…', 'Düşünüyor…'))}</div> : (
                          <div className={`cp-answer ${streaming ? 'live' : ''}`}><Markdown text={withCalc(m.text)} /></div>
                        )
                      )}
                      {m.role === 'assistant' && !streaming && m.text && (
                        <div className="cp-acts">
                          <button className="cp-act" onClick={() => copy(i, m.text)} title={t(L('Copy', 'Kopyala'))}>{copied === i ? <Check size={13} /> : <Copy size={13} />}{copied === i ? t(L('Copied', 'Kopyalandı')) : t(L('Copy', 'Kopyala'))}</button>
                          <NoteActions text={withCalc(m.text)} question={[...msgs.slice(0, i)].reverse().find((x) => x.role === 'user')?.text} source="ai" />
                          {last && <button className="cp-act" onClick={regenerate} title={t(L('Regenerate', 'Yeniden yaz'))} aria-label={t(L('Regenerate', 'Yeniden yaz'))}><RotateCcw size={13} /></button>}
                        </div>
                      )}
                      {m.role === 'assistant' && last && !busy && m.text && (
                        <div className="cp-follow">{FOLLOW.map((f) => <button key={f.en} className="cp-chip" onClick={() => send(t(f))}>{t(f)}</button>)}</div>
                      )}
                    </div>
                  );
                })}
                {err && (
                  <div className="cp-err">
                    <div>{kind === 'key' ? t(L('The key did not work.', 'Anahtar çalışmadı.')) : kind === 'net' ? t(L('No connection to Anthropic.', 'Anthropic’e bağlanılamadı.')) : kind === 'busy' ? t(L('The service is busy right now.', 'Servis şu an yoğun.')) : t(L('Something went wrong.', 'Bir şey ters gitti.'))}</div>
                    <div className="tiny">{err}</div>
                    <div className="row gap-s">
                      {msgs.some((x) => x.role === 'user') && kind !== 'key' && <button className="btn sm" onClick={regenerate}><RotateCcw size={13} />{t(L('Try again', 'Tekrar dene'))}</button>}
                      {kind === 'key' && <button className="btn sm" onClick={() => { location.hash = '/settings/ai'; }}>{t(L('Open Settings → AI', 'Ayarlar → YZ’yi aç'))}</button>}
                    </div>
                  </div>
                )}
              </div>

              <form className="cp-compose" onSubmit={(e) => { e.preventDefault(); void send(); }}>
                <div className="cp-ctx" role="group" aria-label={t(L('Sent with your question', 'Sorunla birlikte gidenler'))}>
                  <span className="tiny muted">{t(L('Sent:', 'Gider:'))}</span>
                  <button type="button" className={`cp-tog ${sharePage ? 'on' : ''}`} aria-pressed={sharePage} onClick={() => setSharePage((v) => !v)} title={t(L('The text of this page', 'Bu sayfanın metni'))}>{sharePage ? '✓ ' : ''}{t(L('Page', 'Sayfa'))}</button>
                  <button type="button" className={`cp-tog ${shareSheet ? 'on' : ''}`} aria-pressed={shareSheet} onClick={() => setShareSheet((v) => !v)} title={t(L('The module’s “What you must know” sheet', 'Modülün “Bilmen gerekenler” kartı'))}>{shareSheet ? '✓ ' : ''}{t(L('Module sheet', 'Modül kartı'))}</button>
                  <select className="cp-style" value={style} onChange={(e) => setStyle(e.target.value)} aria-label={t(L('Answer style', 'Cevap tarzı'))}>
                    <option value="">{t(L('Answer style: free', 'Cevap tarzı: serbest'))}</option>
                    {STYLES.map((x) => <option key={x.id} value={x.id}>{t(x.label)}</option>)}
                  </select>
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
                  <textarea ref={inputRef} className="input" rows={1} value={draft} placeholder={style ? t(L('Topic (empty = this page)…', 'Konu (boş = bu sayfa)…')) : t(L('Ask about this page…', 'Bu sayfayla ilgili sor…'))}
                    onChange={(e) => { setDraft(e.target.value); e.target.style.height = 'auto'; e.target.style.height = `${Math.min(140, e.target.scrollHeight)}px`; }}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }} />
                  {busy ? <button type="button" className="btn cp-send cp-stop" onClick={stop} aria-label={t(L('Stop', 'Durdur'))} title={t(L('Stop', 'Durdur'))}><Square size={14} fill="currentColor" /></button>
                    : <button className="btn primary cp-send" disabled={!draft.trim() && !shots.length && !quote && !style} aria-label={t(L('Send', 'Gönder'))}><ArrowUp size={18} /></button>}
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
