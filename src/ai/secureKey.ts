/**
 * Where the user's Anthropic key lives (Dec 2026):
 *  - Android app: Android Keystore (AES-GCM key that never leaves the keystore; only the ciphertext is in app prefs)
 *  - Windows app: Electron safeStorage (Windows DPAPI), a small encrypted file in the app's own folder
 *  - browser / PWA: this site's localStorage (a browser has no platform key store)
 * The key is kept out of state, backups, sync, logs and model input; it is only read to authenticate requests
 * to api.anthropic.com. A key found in localStorage from an older version is moved into the secure store once.
 */
import { Capacitor, registerPlugin } from '@capacitor/core';

const LEGACY = 'mql.ai.deviceKey';
interface SecureKeyPlugin { get(): Promise<{ value: string }>; set(o: { value: string }): Promise<void>; remove(): Promise<void> }
interface ElectronSecure { available(): boolean; get(): string; set(v: string): boolean; remove(): void }
declare global { interface Window { mqlSecure?: ElectronSecure } }

const native = (() => { try { return Capacitor.isNativePlatform() ? registerPlugin<SecureKeyPlugin>('SecureKey') : null; } catch { return null; } })();
const electron = (): ElectronSecure | null => { try { return typeof window !== 'undefined' && window.mqlSecure?.available() ? window.mqlSecure : null; } catch { return null; } };

let cache: string | null = null; // native: loaded once at start
export type KeyStore = 'android-keystore' | 'windows-safestorage' | 'browser';
export const keyStore = (): KeyStore => (native ? 'android-keystore' : electron() ? 'windows-safestorage' : 'browser');

const legacyGet = () => { try { return localStorage.getItem(LEGACY) ?? ''; } catch { return ''; } };
const legacyDel = () => { try { localStorage.removeItem(LEGACY); } catch { /* */ } };

/** Load the key from the secure store (and move a legacy key there). Call once at start. */
export async function initSecureKey(): Promise<void> {
  const old = legacyGet();
  if (native) {
    try {
      if (old) { await native.set({ value: old }); legacyDel(); cache = old; return; }
      cache = (await native.get()).value ?? '';
    } catch { cache = old; /* plugin missing (older shell): keep working from localStorage */ }
    return;
  }
  const e = electron();
  if (e && old && e.set(old)) legacyDel();
}

export function readKey(): string {
  if (native) return cache ?? legacyGet();
  const e = electron();
  if (e) { try { return e.get() || legacyGet(); } catch { return legacyGet(); } }
  return legacyGet();
}

export function writeKey(k: string): void {
  const v = k.trim();
  if (native) {
    cache = v;
    void (v ? native.set({ value: v }) : native.remove()).then(legacyDel, () => { try { if (v) localStorage.setItem(LEGACY, v); else legacyDel(); } catch { /* */ } });
    return;
  }
  const e = electron();
  if (e) { const ok = v ? e.set(v) : (e.remove(), true); if (ok) { legacyDel(); return; } }
  try { if (v) localStorage.setItem(LEGACY, v); else legacyDel(); } catch { /* storage unavailable */ }
}
