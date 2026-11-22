import { useRef, useState } from 'react';
import { exportJson, getState, importJson, resetAll, setState, useAppState, type DailyBlock } from '../../core/store';
import { L, Lf, useT } from '../../i18n';
import { downloadText, requestNotificationPermission, scheduleDailyReminder } from '../../platform';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';

const BLOCK_NAMES: Record<DailyBlock['key'], L> = {
  memory: L('Memory Gym', 'Hafıza Spor Salonu'), math: L('Quick Math Gym', 'Hızlı Matematik'), formula: L('Formula Recall', 'Formül Hatırlama'), arena: L('Trading Interview', 'Trading Mülakatı'), advmath: L('Advanced Mathematics', 'İleri Matematik'),
};

export default function SettingsScreen(_: ScreenProps) {
  const t = useT();
  const s = useAppState((x) => x.settings);
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const [health, setHealth] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const set = <K extends keyof typeof s>(k: K, v: (typeof s)[K]) => setState((st) => void (st.settings[k] = v));

  const testBackend = async () => {
    try {
      const r = await fetch(`${s.aiEndpoint === 'same-origin' ? '' : s.aiEndpoint.replace(/\/$/, '')}/api/health`);
      const j = await r.json();
      setHealth(j.ai ? t(Lf('Connected · model {0}', 'Bağlı · model {0}', j.model)) : t(L('Server reachable, but ANTHROPIC_API_KEY is not set on it.', 'Sunucuya ulaşıldı ama üzerinde ANTHROPIC_API_KEY ayarlı değil.')));
    } catch (e) {
      setHealth(String((e as Error).message));
    }
  };
  const sync = async (dir: 'push' | 'pull') => {
    const base = s.syncEndpoint.replace(/\/$/, '');
    try {
      if (dir === 'push') {
        const r = await fetch(`${base}/api/sync/${s.syncToken}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: exportJson() });
        if (!r.ok) throw new Error(await r.text());
        setMsg(t(L('Uploaded to sync server.', 'Senkron sunucusuna yüklendi.')));
      } else {
        const r = await fetch(`${base}/api/sync/${s.syncToken}`);
        if (!r.ok) throw new Error(await r.text());
        const j = await r.json();
        const keep = { syncEndpoint: s.syncEndpoint, syncToken: s.syncToken, aiEndpoint: s.aiEndpoint };
        importJson(JSON.stringify(j.state));
        setState((st) => void Object.assign(st.settings, keep));
        setMsg(t(Lf('Downloaded snapshot from {0}.', '{0} tarihli anlık görüntü indirildi.', new Date(j.savedAt).toLocaleString())));
      }
    } catch (e) {
      setMsg(String((e as Error).message));
    }
  };

  return (
    <div className="col fade-in">
      <ModuleHeader id="settings" />
      <div className="grid g2">
        <div className="panel">
          <h3>{t(L('Language & appearance', 'Dil ve görünüm'))}</h3>
          <div className="col mt">
            <div className="row"><span style={{ width: 140 }}>{t(L('Language', 'Dil'))}</span><div className="seg"><button className={s.lang === 'en' ? 'on' : ''} onClick={() => set('lang', 'en')}>English</button><button className={s.lang === 'tr' ? 'on' : ''} onClick={() => set('lang', 'tr')}>Türkçe</button></div></div>
            <div className="row"><span style={{ width: 140 }}>{t(L('Theme', 'Tema'))}</span><div className="seg"><button className={s.theme === 'dark' ? 'on' : ''} onClick={() => set('theme', 'dark')}>{t(L('Dark', 'Koyu'))}</button><button className={s.theme === 'light' ? 'on' : ''} onClick={() => set('theme', 'light')}>{t(L('Light', 'Açık'))}</button></div></div>
            <label className="row"><span style={{ width: 140 }}>{t(L('Text size', 'Yazı boyutu'))}</span><input type="range" min={0.85} max={1.4} step={0.05} value={s.fontScale} onChange={(e) => set('fontScale', +e.target.value)} /><span className="mono">{Math.round(s.fontScale * 100)}%</span></label>
            <label className="row"><input type="checkbox" checked={s.reduceMotion} onChange={(e) => set('reduceMotion', e.target.checked)} />{t(L('Reduce motion', 'Hareketi azalt'))}</label>
          </div>
        </div>
        <div className="panel">
          <h3>{t(L('Daily routine (minutes)', 'Günlük rutin (dakika)'))}</h3>
          <div className="col mt">
            {s.dailyPlan.map((b, i) => (
              <div key={b.key} className="row">
                <span style={{ width: 190 }}>{t(BLOCK_NAMES[b.key])}</span>
                <input className="input mono" type="number" min={0} max={180} style={{ width: 80 }} value={b.minutes} onChange={(e) => setState((st) => void (st.settings.dailyPlan[i].minutes = Math.max(0, +e.target.value)))} />
                <button className="btn sm ghost" disabled={i === 0} onClick={() => setState((st) => { const p = st.settings.dailyPlan; [p[i - 1], p[i]] = [p[i], p[i - 1]]; })}>↑</button>
              </div>
            ))}
            <div className="small faint">{t(Lf('Total {0} min/day', 'Toplam {0} dk/gün', s.dailyPlan.reduce((a, b) => a + b.minutes, 0)))}</div>
          </div>
        </div>
        <div className="panel">
          <h3>{t(L('AI backend', 'YZ arka ucu'))}</h3>
          <p className="small muted">{t(L('URL of your Mnemonic Quant Lab server (it holds the Anthropic key). Never paste an API key here.', 'Mnemonic Quant Lab sunucunuzun URL’si (Anthropic anahtarını o tutar). Buraya asla API anahtarı yapıştırmayın.'))}</p>
          <div className="row mt">
            <input className="input" style={{ flex: 1 }} placeholder="http://localhost:8787" value={s.aiEndpoint} onChange={(e) => { const v = e.target.value; if (/sk-ant-/i.test(v)) { setMsg(t(L('That looks like an API key — it was not saved. Put it in the server’s ANTHROPIC_API_KEY environment variable.', 'Bu bir API anahtarına benziyor — kaydedilmedi. Sunucunun ANTHROPIC_API_KEY ortam değişkenine koyun.'))); return; } set('aiEndpoint', v); }} />
            <button className="btn" onClick={testBackend} disabled={!s.aiEndpoint}>{t(L('Test', 'Test et'))}</button>
          </div>
          {health && <div className="small mt">{health}</div>}
        </div>
        <div className="panel">
          <h3>{t(L('Spaced repetition', 'Aralıklı tekrar'))}</h3>
          <label className="row mt"><span style={{ width: 160 }}>{t(L('Target retention', 'Hedef kalıcılık'))}</span><input type="range" min={0.8} max={0.97} step={0.01} value={s.requestRetention} onChange={(e) => set('requestRetention', +e.target.value)} /><span className="mono">{Math.round(s.requestRetention * 100)}%</span></label>
          <p className="small faint">{t(L('Higher retention = shorter intervals = more reviews.', 'Daha yüksek kalıcılık = daha kısa aralık = daha çok tekrar.'))}</p>
          <h3 className="mt">{t(L('Notifications', 'Bildirimler'))}</h3>
          <div className="row mt">
            <label className="row"><input type="checkbox" checked={s.notifications} onChange={async (e) => { const on = e.target.checked && (await requestNotificationPermission()); set('notifications', on); if (on) scheduleDailyReminder(s.reminderHour, t(L('Training time', 'Antrenman zamanı')), t(L('Your daily routine and review queue are waiting.', 'Günlük rutininiz ve tekrar kuyruğunuz bekliyor.'))); }} />{t(L('Daily reminder at', 'Günlük hatırlatma saati'))}</label>
            <input className="input mono" type="number" min={0} max={23} style={{ width: 70 }} value={s.reminderHour} onChange={(e) => set('reminderHour', Math.min(23, Math.max(0, +e.target.value)))} />:00
          </div>
        </div>
        <div className="panel">
          <h3>{t(L('Data: export, import, sync', 'Veri: dışa aktar, içe aktar, senkron'))}</h3>
          <div className="row mt">
            <button className="btn" onClick={() => downloadText(`mnemonic-quant-lab-${new Date().toISOString().slice(0, 10)}.json`, exportJson())}>{t(L('Export JSON', 'JSON dışa aktar'))}</button>
            <button className="btn" onClick={() => downloadText('sessions.csv', toCsv(), 'text/csv')}>{t(L('Export sessions CSV', 'Oturum CSV dışa aktar'))}</button>
            <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { importJson(await f.text()); setMsg(t(L('Imported.', 'İçe aktarıldı.'))); } catch (err) { setMsg(String((err as Error).message)); } }} />
            <button className="btn" onClick={() => fileRef.current?.click()}>{t(L('Import JSON', 'JSON içe aktar'))}</button>
          </div>
          <div className="row mt">
            <input className="input" placeholder={t(L('Sync server URL', 'Senkron sunucu URL'))} value={s.syncEndpoint} onChange={(e) => set('syncEndpoint', e.target.value)} />
            <input className="input mono" placeholder={t(L('Sync token (≥16 chars)', 'Senkron anahtarı (≥16 karakter)'))} value={s.syncToken} onChange={(e) => set('syncToken', e.target.value)} />
            <button className="btn sm" onClick={() => set('syncToken', Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 32))}>{t(L('Generate', 'Üret'))}</button>
          </div>
          <div className="row mt">
            <button className="btn" disabled={!s.syncEndpoint || s.syncToken.length < 16} onClick={() => sync('push')}>↑ {t(L('Upload', 'Yükle'))}</button>
            <button className="btn" disabled={!s.syncEndpoint || s.syncToken.length < 16} onClick={() => sync('pull')}>↓ {t(L('Download', 'İndir'))}</button>
          </div>
          <p className="small faint">{t(L('Use the same token on every device. Last write wins.', 'Her cihazda aynı anahtarı kullanın. Son yazan kazanır.'))}</p>
          {msg && <div className="small mt">{msg}</div>}
        </div>
        <div className="panel">
          <h3>{t(L('Keyboard shortcuts', 'Klavye kısayolları'))}</h3>
          <table className="t mt"><tbody>
            {[['Alt + 1…0, -, =', L('Switch module', 'Modül değiştir')], ['Ctrl + L', L('Toggle EN/TR', 'EN/TR değiştir')], ['Enter', L('Submit / next', 'Gönder / sonraki')], ['Esc', L('End session', 'Oturumu bitir')], ['Space', L('Show card answer', 'Kart cevabını göster')], ['1–4', L('Grade card (Again…Easy)', 'Kartı notla (Tekrar…Kolay)')]].map(([k, v]) => <tr key={k as string}><td><span className="kbd">{k as string}</span></td><td>{t(v as L)}</td></tr>)}
          </tbody></table>
          <hr className="sep" />
          {confirmReset ? (
            <div className="row"><span className="small red">{t(L('Delete ALL local data? Export first if unsure.', 'TÜM yerel veriler silinsin mi? Emin değilseniz önce dışa aktarın.'))}</span><button className="btn danger" onClick={() => { resetAll(); setConfirmReset(false); }}>{t(L('Yes, delete', 'Evet, sil'))}</button><button className="btn" onClick={() => setConfirmReset(false)}>{t(L('Cancel', 'İptal'))}</button></div>
          ) : <button className="btn danger" onClick={() => setConfirmReset(true)}>{t(L('Reset all data', 'Tüm verileri sıfırla'))}</button>}
        </div>
      </div>
    </div>
  );
}

function toCsv(): string {
  const rows = [['session_id', 'module', 'game', 'mode', 'started_at', 'prompt', 'answer', 'given', 'correct', 'ms', 'category', 'difficulty', 'error']];
  for (const s of getState().sessions) for (const i of s.items) rows.push([s.id, s.module, s.game, s.mode ?? '', new Date(s.startedAt).toISOString(), i.prompt, i.answer, i.given, String(i.correct), String(Math.round(i.ms)), i.category, String(i.difficulty), i.errorTag ?? '']);
  return rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n');
}
