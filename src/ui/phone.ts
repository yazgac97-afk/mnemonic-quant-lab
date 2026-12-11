/**
 * Phone features:
 *  - daily reminder: on Android a real OS notification (works with the app closed), on desktop/web only while the app is open;
 *    the text says how many cards and mistake retries will be waiting at that hour.
 *  - home-screen widget (Android): the same numbers plus the streak, pushed to the native widget.
 *  - voice: questions read aloud (Android TTS / browser speech), answers spoken into the mic (Android only).
 */
import { registerPlugin } from '@capacitor/core';
import { getState, subscribe, type AppState } from '../core/store';
import { dueMistakes, streakDays } from '../core/daily';
import { isNativeApp, scheduleDailyReminder } from '../platform';
import { APP_NAME } from '../appKind';

// ───────────────────────── counts shared by the reminder and the widget
export interface DayCounts { cards: number; retries: number; streak: number }
export function countsAt(s: AppState, at: number): DayCounts {
  const srs = s.cards.filter((c) => !c.suspended && c.mem.due <= at).length;
  const mem = (s.memCards ? Object.values(s.memCards).filter((x) => x.due <= at).length : 0);
  return { cards: srs + mem, retries: dueMistakes(s.mistakes, at).length, streak: streakDays(s.sessions, Date.now()) };
}
const nextAt = (hour: number) => { const d = new Date(); d.setHours(hour, 0, 0, 0); if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1); return d.getTime(); };

export function reminderText(c: DayCounts, lang: 'en' | 'tr'): { title: string; body: string } {
  const tr = lang === 'tr';
  const parts: string[] = [];
  if (c.cards) parts.push(tr ? `${c.cards} kart` : `${c.cards} cards`);
  if (c.retries) parts.push(tr ? `${c.retries} hata tekrarı` : `${c.retries} mistake retries`);
  const body = (parts.length ? (tr ? `Seni bekleyen: ${parts.join(', ')}. ` : `Waiting for you: ${parts.join(', ')}. `) : (tr ? 'Bugünün antrenmanı hazır. ' : 'Today’s training is ready. '))
    + (c.streak > 0 ? (tr ? `Seri: ${c.streak} gün — bozma!` : `Streak: ${c.streak} days — keep it going!`) : (tr ? 'Bugün yeni bir seri başlat.' : 'Start a new streak today.'));
  return { title: tr ? 'Antrenman zamanı' : 'Training time', body };
}

// ───────────────────────── reminder
const REMINDER_ID = 7001;
type LN = typeof import('@capacitor/local-notifications').LocalNotifications;
let ln: Promise<LN> | null = null;
const local = () => (ln ??= import('@capacitor/local-notifications').then((m) => m.LocalNotifications));

export async function requestReminderPermission(): Promise<boolean> {
  if (isNativeApp()) {
    try { const p = await (await local()).requestPermissions(); return p.display === 'granted'; } catch { return false; }
  }
  if (typeof Notification === 'undefined') return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  return (await Notification.requestPermission()) === 'granted';
}

/** (Re)schedule the daily reminder with the numbers that will be due at that hour; cancels it when switched off. */
export async function refreshReminder(): Promise<void> {
  const s = getState();
  const { notifications, reminderHour, lang } = s.settings;
  const txt = reminderText(countsAt(s, nextAt(reminderHour)), lang === 'tr' ? 'tr' : 'en');
  if (!isNativeApp()) { if (notifications) scheduleDailyReminder(reminderHour, txt.title, txt.body); return; }
  try {
    const L = await local();
    await L.cancel({ notifications: [{ id: REMINDER_ID }] });
    if (!notifications) return;
    const perm = await L.checkPermissions();
    if (perm.display !== 'granted') return;
    await L.schedule({ notifications: [{ id: REMINDER_ID, title: txt.title, body: txt.body, schedule: { on: { hour: reminderHour, minute: 0 }, allowWhileIdle: true } }] });
  } catch { /* the reminder is best-effort */ }
}

// ───────────────────────── home-screen widget (Android)
interface WidgetBridgePlugin { update(o: { title: string; line1: string; line2: string }): Promise<void>; consumeRoute(): Promise<{ route: string }> }
const WidgetBridge = registerPlugin<WidgetBridgePlugin>('WidgetBridge');

export function widgetLines(c: DayCounts, lang: 'en' | 'tr'): { title: string; line1: string; line2: string } {
  const tr = lang === 'tr';
  return {
    title: APP_NAME,
    line1: tr ? `Bugün: ${c.cards} kart · ${c.retries} hata tekrarı` : `Today: ${c.cards} cards · ${c.retries} retries`,
    line2: c.streak > 0 ? (tr ? `🔥 Seri ${c.streak} gün · dokun ve başla` : `🔥 ${c.streak}-day streak · tap to start`) : (tr ? 'Dokun, bugünün antrenmanını başlat' : 'Tap to start today’s training'),
  };
}

export async function refreshWidget(): Promise<void> {
  if (!isNativeApp()) return;
  const s = getState();
  try { await WidgetBridge.update(widgetLines(countsAt(s, Date.now()), s.settings.lang === 'tr' ? 'tr' : 'en')); } catch { /* older APK without the widget */ }
}

/** Keep reminder and widget current: at start, when the app goes to the background, and (throttled) after changes. */
export function startPhoneServices(): void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastSig = '';
  const run = () => {
    const s = getState();
    const c = countsAt(s, Date.now());
    const sig = `${c.cards}|${c.retries}|${c.streak}|${s.settings.notifications}|${s.settings.reminderHour}|${s.settings.lang}`;
    if (sig === lastSig) return;
    lastSig = sig;
    void refreshWidget();
    void refreshReminder();
  };
  setTimeout(run, 1500);
  if (isNativeApp()) {
    // a tap on the widget opens Today's training
    const consume = async () => { try { const { route } = await WidgetBridge.consumeRoute(); if (route === 'today') location.hash = '#/today'; } catch { /* older APK */ } };
    void consume();
    void import('@capacitor/app').then(({ App }) => App.addListener('resume', () => { void consume(); lastSig = ''; run(); }));
  }
  subscribe(() => { if (timer) clearTimeout(timer); timer = setTimeout(run, 4000); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { lastSig = ''; run(); } });
}

// ───────────────────────── voice
/** Turn a question (Markdown/LaTeX or plain maths) into something a speech engine reads well. */
export function toSpeech(text: string, lang: 'en' | 'tr'): string {
  const tr = lang === 'tr';
  let s = text
    .replace(/\$\$?([^$]+)\$\$?/g, ' $1 ')
    .replace(/\\[dt]?frac\{([^{}]+)\}\{([^{}]+)\}/g, tr ? ' $1 bölü $2 ' : ' $1 over $2 ')
    .replace(/\\binom\{([^{}]+)\}\{([^{}]+)\}/g, tr ? ' $1 içinden $2 ' : ' $1 choose $2 ')
    .replace(/\\sqrt\{([^{}]+)\}/g, tr ? ' karekök $1 ' : ' square root of $1 ')
    .replace(/\^\{([^{}]+)\}/g, tr ? ' üssü $1 ' : ' to the power $1 ')
    .replace(/\^(\d+)/g, tr ? ' üssü $1 ' : ' to the power $1 ')
    .replace(/\\times|×/g, tr ? ' çarpı ' : ' times ')
    .replace(/\\div|÷/g, tr ? ' bölü ' : ' divided by ')
    .replace(/\\cdot|·/g, tr ? ' çarpı ' : ' times ')
    .replace(/\\(?:left|right|text|mathrm|,|;|!|quad)/g, ' ')
    .replace(/[{}\\]/g, ' ')
    .replace(/\*\*|__|`|#+/g, '')
    .replace(/(\d)\s*\/\s*(\d)/g, tr ? '$1 bölü $2' : '$1 over $2')
    .replace(/%(\d+(?:\.\d+)?)/g, tr ? 'yüzde $1' : '$1 percent')
    .replace(/(\d+(?:\.\d+)?)%/g, tr ? 'yüzde $1' : '$1 percent')
    .replace(/≈/g, tr ? ' yaklaşık ' : ' approximately ')
    .replace(/−/g, '-');
  if (tr) s = s.replace(/(\d)\.(\d)/g, '$1 nokta $2');
  return s.replace(/\s+/g, ' ').trim();
}

interface TTSPlugin { speak(o: { text: string; lang?: string; rate?: number }): Promise<void>; stop(): Promise<void> }
let tts: Promise<TTSPlugin> | null = null;
const nativeTTS = () => (tts ??= import('@capacitor-community/text-to-speech').then((m) => m.TextToSpeech as unknown as TTSPlugin));

export function voiceOutAvailable(): boolean {
  return isNativeApp() || (typeof window !== 'undefined' && 'speechSynthesis' in window);
}

export async function speak(text: string, lang: 'en' | 'tr'): Promise<void> {
  const say = toSpeech(text, lang);
  if (!say) return;
  const code = lang === 'tr' ? 'tr-TR' : 'en-US';
  if (isNativeApp()) {
    try { const T = await nativeTTS(); await T.stop(); await T.speak({ text: say, lang: code, rate: 1.0 }); return; } catch { /* fall through */ }
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(say);
  u.lang = code;
  u.rate = 1.0;
  window.speechSynthesis.speak(u);
}
export async function stopSpeaking(): Promise<void> {
  if (isNativeApp()) { try { await (await nativeTTS()).stop(); } catch { /* ignore */ } }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}

/** Spoken answers need the Android speech recogniser; desktop builds have no recogniser, so the mic is hidden there. */
export const voiceInAvailable = (): boolean => isNativeApp();

type SR = typeof import('@capacitor-community/speech-recognition').SpeechRecognition;
let sr: Promise<SR> | null = null;
const recog = () => (sr ??= import('@capacitor-community/speech-recognition').then((m) => m.SpeechRecognition));

/** Listen once and return what was heard (best match), already turned into a number-friendly string. */
export async function listen(lang: 'en' | 'tr'): Promise<string> {
  const S = await recog();
  const ok = await S.available();
  if (!ok.available) throw new Error(lang === 'tr' ? 'Bu cihazda konuşma tanıma yok.' : 'Speech recognition is not available on this device.');
  const perm = await S.checkPermissions();
  if (perm.speechRecognition !== 'granted') {
    const p = await S.requestPermissions();
    if (p.speechRecognition !== 'granted') throw new Error(lang === 'tr' ? 'Mikrofon izni verilmedi.' : 'Microphone permission was not granted.');
  }
  const r = await S.start({ language: lang === 'tr' ? 'tr-TR' : 'en-US', maxResults: 3, partialResults: false, popup: true });
  const heard = (r.matches ?? [])[0] ?? '';
  return spokenToAnswer(heard, lang);
}

const WORDS: Record<string, number> = {
  sıfır: 0, bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90,
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};
/**
 * The recogniser usually returns digits already ("37", "0.25", "3/8"); this also handles the common spoken forms:
 * "yüzde 25" / "25 percent" → 25%, "3 bölü 8" / "3 over 8" → 3/8, "sıfır virgül iki beş" → 0.25, "eksi" / "minus".
 */
export function spokenToAnswer(raw: string, lang: 'en' | 'tr'): string {
  let s = ` ${raw.toLowerCase()} `
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\s(virgül|nokta|point|dot)\s/g, ' . ')
    .replace(/\s(bölü|over|divided by|out of)\s/g, ' / ')
    .replace(/\s(eksi|minus|negative)\s/g, ' - ');
  // single number words → digits (keeps "yirmi beş" → "20 5" → combined below)
  s = s.replace(/[a-zçğıöşü]+/g, (w) => (w in WORDS ? String(WORDS[w]) : w));
  s = s.replace(/\b(\d0) (\d)\b/g, (_, a, b) => String(+a + +b));
  const pct = /(yüzde|percent|%)/.test(s);
  s = s.replace(/yüzde|percent|%/g, ' ');
  // "0 . 2 5" → "0.25"
  s = s.replace(/(\d)\s*\.\s*((?:\d\s*)+)/g, (_, a, b) => `${a}.${String(b).replace(/\s/g, '')}`);
  const m = /-?\s*\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?/.exec(s);
  if (!m) return raw.trim();
  const v = m[0].replace(/\s+/g, '');
  void lang;
  return pct ? `${v}%` : v;
}
