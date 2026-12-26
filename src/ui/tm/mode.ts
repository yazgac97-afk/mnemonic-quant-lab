/**
 * Gambling Math Lab navigation (Dec 2026): the Trader Math layout — left menu (Dashboard · Practice · Library ·
 * Progress), hubs with search, bookmarks and category filters, a game page with settings and statistics,
 * a 3-2-1 countdown, a menu-free round and a result page. The previous interface stays available from Settings.
 * The choice is a display preference kept on this device; no stored progress depends on it.
 */
import { IS_GAMBLE_APP } from '../../appKind';

// one switch per app (Mnemonic Quant Lab got the same navigation on 26 Dec 2026)
const KEY = IS_GAMBLE_APP ? 'mql.gamble.classicNav' : 'mql.classicNav';
const readClassic = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
/** true = Trader Math navigation (default in both apps) */
export const TM_NAV: boolean = !readClassic();
export function setClassicNav(on: boolean): void {
  try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  location.hash = '';
  location.reload();
}
