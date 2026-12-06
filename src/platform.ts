/** Platform services: offline service worker, notifications, speech. Each degrades gracefully. */
import type { Lang } from './i18n/core';

/** true inside the Capacitor Android app */
export function isNativeApp(): boolean {
  const cap = (globalThis as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return !!cap?.isNativePlatform?.();
}

/** Native app: remove any service worker and its caches left by older builds, then reload once. */
async function cleanNativeServiceWorkers() {
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    if (!regs.length) return;
    await Promise.all(regs.map((r) => r.unregister()));
    if ('caches' in globalThis) for (const k of await caches.keys()) await caches.delete(k);
    if (!sessionStorage.getItem('mql-sw-cleaned')) { sessionStorage.setItem('mql-sw-cleaned', '1'); location.reload(); }
  } catch { /* nothing to clean */ }
}

export function registerServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  if (isNativeApp()) { void cleanNativeServiceWorkers(); return; }
  if (!/^https?:$/.test(location.protocol) || location.hostname.endsWith('claudeusercontent.com')) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(() => warmPortraitCache())
      .catch(() => {});
  });
}

/** Subscribe to "a new release has been downloaded" notices from the service worker. */
export function onAppUpdate(cb: () => void): () => void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || isNativeApp()) return () => {};
  const h = (e: MessageEvent) => { if (e.data?.type === 'mql-update-available') cb(); };
  navigator.serviceWorker.addEventListener('message', h);
  navigator.serviceWorker.startMessages();
  navigator.serviceWorker.ready.then((r) => r.active?.postMessage({ type: 'mql-update-query' })).catch(() => {});
  return () => navigator.serviceWorker.removeEventListener('message', h);
}

/** Pre-fetch the Higgsfield portraits through the service worker so they are available offline. */
async function warmPortraitCache() {
  if (!navigator.onLine) return;
  const { PORTRAITS } = await import('./data/portraits');
  for (const p of PORTRAITS) {
    try {
      await fetch(p.url, { mode: 'no-cors', referrerPolicy: 'no-referrer' });
    } catch {
      /* offline or blocked — the procedural portrait is used instead */
    }
  }
}

export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/** Speak a list of tokens at a fixed rate; resolves when finished. */
export function speakSequence(tokens: string[], lang: Lang, intervalMs: number, onToken?: (i: number) => void): { promise: Promise<void>; cancel: () => void } {
  let cancelled = false;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const promise = new Promise<void>((resolve) => {
    if (!speechSupported()) return resolve();
    window.speechSynthesis.cancel();
    tokens.forEach((tok, i) => {
      timers.push(
        setTimeout(() => {
          if (cancelled) return;
          const u = new SpeechSynthesisUtterance(tok);
          u.lang = lang === 'tr' ? 'tr-TR' : 'en-US';
          u.rate = 1.1;
          window.speechSynthesis.speak(u);
          onToken?.(i);
        }, i * intervalMs)
      );
    });
    timers.push(setTimeout(resolve, tokens.length * intervalMs + 400));
  });
  return {
    promise,
    cancel: () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      if (speechSupported()) window.speechSynthesis.cancel();
    },
  };
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof Notification === 'undefined') return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  return (await Notification.requestPermission()) === 'granted';
}

let reminderTimer: ReturnType<typeof setTimeout> | null = null;
/** Schedules the next daily reminder while the app is open (native wrappers can replace this with OS scheduling). */
export function scheduleDailyReminder(hour: number, title: string, body: string) {
  if (reminderTimer) clearTimeout(reminderTimer);
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  const now = new Date();
  const next = new Date(now);
  next.setHours(hour, 0, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  reminderTimer = setTimeout(() => {
    try {
      new Notification(title, { body });
    } catch {
      /* some WebViews disallow constructor notifications */
    }
    scheduleDailyReminder(hour, title, body);
  }, next.getTime() - now.getTime());
}

export function downloadText(filename: string, text: string, mime = 'application/json') {
  const blob = new Blob([text], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
