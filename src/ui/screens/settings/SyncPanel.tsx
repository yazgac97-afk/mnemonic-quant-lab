import { useState } from 'react';
import { exportJson, getState, importJson, migrate, setState, useAppState } from '../../../core/store';
import { mergeStates, pullV2, pushV2, seal, unseal } from '../../../core/sync';
import { L, Lf, useT } from '../../../i18n';

/** Encrypted, revisioned sync (v2) with automatic merge on conflict. */
export function SyncPanel() {
  const t = useT();
  const s = useAppState((x) => x.settings);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: 'syncEndpoint' | 'syncToken', v: string) => setState((st) => void (st.settings[k] = v));
  const ready = !!s.syncEndpoint && /^[A-Za-z0-9_-]{16,128}$/.test(s.syncToken);
  const revKey = `mql.sync.rev.${s.syncEndpoint}`;

  /** Pull → merge → push, retrying once on a revision conflict. Nothing local is ever dropped. */
  const syncNow = async () => {
    setBusy(true);
    setMsg('');
    try {
      const keep = { syncEndpoint: s.syncEndpoint, syncToken: s.syncToken, aiEndpoint: s.aiEndpoint };
      for (let attempt = 0; attempt < 3; attempt++) {
        const remote = await pullV2(s.syncEndpoint, s.syncToken);
        let baseRev = 0;
        let report = { sessionsAdded: 0, cardsAdded: 0, cardsUpdated: 0, mistakesAdded: 0 };
        if (remote) {
          baseRev = remote.rev;
          const remoteState = migrate(JSON.parse(await unseal(s.syncToken, remote.blob)));
          const merged = mergeStates(getState(), remoteState);
          report = merged.report;
          importJson(JSON.stringify(merged.state));
          setState((st) => void Object.assign(st.settings, keep));
        }
        const res = await pushV2(s.syncEndpoint, s.syncToken, baseRev, await seal(s.syncToken, exportJson()));
        if (res.ok) {
          try { localStorage.setItem(revKey, String(res.rev)); } catch { /* ignore */ }
          setMsg(t(Lf('Synced (revision {0}). From the other device: +{1} sessions, +{2} cards, {3} cards with newer reviews.', 'Senkronlandı (revizyon {0}). Diğer cihazdan: +{1} oturum, +{2} kart, {3} kartta daha yeni tekrar.', res.rev, report.sessionsAdded, report.cardsAdded, report.cardsUpdated)));
          return;
        }
        // 409: someone wrote in between → loop: pull again, merge again.
      }
      setMsg(t(L('Another device kept writing at the same time; try again in a moment.', 'Başka bir cihaz aynı anda yazmaya devam etti; birazdan tekrar deneyin.')));
    } catch (e) {
      const m = String((e as Error).message);
      setMsg(/OperationError|decrypt/i.test(m) ? t(L('Could not decrypt the server copy — the token differs from the one used to upload it.', 'Sunucudaki kopya çözülemedi — anahtar, yüklerken kullanılandan farklı.')) : m);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <p className="small muted">{t(L('End-to-end encrypted: the server stores ciphertext and never receives your token. Each sync merges both sides (sessions, cards, reviews, mistakes, dictionaries) — nothing is overwritten. Settings stay per device.', 'Uçtan uca şifreli: sunucu şifreli metni saklar ve anahtarınızı hiç görmez. Her senkron iki tarafı birleştirir (oturumlar, kartlar, tekrarlar, hatalar, sözlükler) — hiçbir şeyin üzerine yazılmaz. Ayarlar cihaza özeldir.'))}</p>
      <div className="row mt">
        <input className="input" style={{ flex: 1, minWidth: 200 }} placeholder={t(L('Sync server URL (https://…)', 'Senkron sunucu URL (https://…)'))} value={s.syncEndpoint} onChange={(e) => set('syncEndpoint', e.target.value)} aria-label={t(L('Sync server URL', 'Senkron sunucu URL'))} />
      </div>
      <div className="row">
        <input className="input mono" style={{ flex: 1, minWidth: 200 }} type="password" autoComplete="off" placeholder={t(L('Sync token (≥16 chars, treat as a password)', 'Senkron anahtarı (≥16 karakter, şifre gibi saklayın)'))} value={s.syncToken} onChange={(e) => set('syncToken', e.target.value)} aria-label={t(L('Sync token', 'Senkron anahtarı'))} />
        <button className="btn sm" onClick={() => set('syncToken', Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 32))}>{t(L('Generate', 'Üret'))}</button>
        <button className="btn sm ghost" disabled={!s.syncToken} onClick={() => navigator.clipboard?.writeText(s.syncToken).then(() => setMsg(t(L('Token copied.', 'Anahtar kopyalandı.'))))}>{t(L('Copy', 'Kopyala'))}</button>
      </div>
      <div className="row mt">
        <button className="btn primary" disabled={!ready || busy} onClick={syncNow}>⇅ {t(L('Sync now', 'Şimdi senkronla'))}</button>
        {s.syncEndpoint.startsWith('http://') && !/localhost|127\.0\.0\.1/.test(s.syncEndpoint) && <span className="small amber">{t(L('Plain HTTP to a remote host: use HTTPS.', 'Uzak sunucuya düz HTTP: HTTPS kullanın.'))}</span>}
      </div>
      {msg && <div className="small mt" role="status">{msg}</div>}
    </>
  );
}
