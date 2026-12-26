/**
 * Durable copy of the app state in IndexedDB (26 Dec 2026).
 *
 * localStorage holds about 5 MB per app. A long practice history (every answered question is kept) plus a
 * pre-upgrade backup copy can pass that; from then on writes fail silently, and the next start — typically
 * after installing a new version — comes back with the last state that still fitted, so recently completed
 * topics looked forgotten. IndexedDB has room for far more, survives app updates on Android, Windows and the
 * web, and is now the primary copy. localStorage keeps a copy too (trimmed if needed) so start-up stays
 * instant.
 */
const DB = 'mql-durable';
const STORE = 'kv';

function open(): Promise<IDBDatabase | null> {
  return new Promise((res) => {
    try {
      if (typeof indexedDB === 'undefined') return res(null);
      const rq = indexedDB.open(DB, 1);
      rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains(STORE)) rq.result.createObjectStore(STORE); };
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => res(null);
      rq.onblocked = () => res(null);
    } catch { res(null); }
  });
}

let dbp: Promise<IDBDatabase | null> | null = null;
const db = () => (dbp ??= open());

export async function idbGet<T = unknown>(key: string): Promise<T | undefined> {
  const d = await db();
  if (!d) return undefined;
  return new Promise((res) => {
    try {
      const rq = d.transaction(STORE, 'readonly').objectStore(STORE).get(key);
      rq.onsuccess = () => res(rq.result as T | undefined);
      rq.onerror = () => res(undefined);
    } catch { res(undefined); }
  });
}

export async function idbSet(key: string, value: unknown): Promise<boolean> {
  const d = await db();
  if (!d) return false;
  return new Promise((res) => {
    try {
      const tx = d.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => res(true);
      tx.onerror = () => res(false);
      tx.onabort = () => res(false);
    } catch { res(false); }
  });
}

/** Ask the browser not to evict this app's storage under pressure (no prompt on Android/desktop apps). */
export function requestPersistence(): void {
  try { void navigator.storage?.persist?.(); } catch { /* not available */ }
}
