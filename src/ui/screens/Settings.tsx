import { IS_GAMBLE_APP } from '../../appKind';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { getState, resetAll, setState, useAppState, type DailyBlock, type Settings as S } from '../../core/store';
import { L, Lf, useT } from '../../i18n';
import { isNativeApp } from '../../platform';
import { refreshReminder, requestReminderPermission, speak, voiceInAvailable, voiceOutAvailable } from '../phone';
import type { ScreenProps } from '../App';
import { THEMES } from '../App';
import { ModuleHeader } from '../components/visual';
import { MODULES } from '../modules';
import { ALL_ROUTES, type Route } from '../routes';
import { SyncPanel } from './settings/SyncPanel';
import { BackupPanel } from './settings/BackupPanel';
import { PROFILES, type ProfileId } from '../../core/planner';
import { DEFAULT_MODEL, deviceKey, deviceModel, maskKey, onAiConfigChange, setDeviceKey, setDeviceModel } from '../../ai/client';

const BLOCK_NAMES: Record<DailyBlock['key'], L> = {
  memory: L('Memory Gym', 'Hafıza Spor Salonu'), math: L('Quick Math Gym', 'Hızlı Matematik'), formula: L('Formula Recall', 'Formül Hatırlama'), arena: L('Trading Interview', 'Trading Mülakatı'), advmath: L('Advanced Mathematics', 'İleri Matematik'),
};

type Cat = { id: string; label: L; keywords: string; render: () => ReactNode };

export default function SettingsScreen({ sub }: ScreenProps) {
  const t = useT();
  const s = useAppState((x) => x.settings);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(sub || 'general');
  const [health, setHealth] = useState('');
  const [msg, setMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const set = <K extends keyof S>(k: K, v: S[K]) => setState((st) => void (st.settings[k] = v));
  const setFin = <K extends keyof S['fin']>(k: K, v: S['fin'][K]) => setState((st) => void (st.settings.fin[k] = v));

  const testBackend = async () => {
    try {
      const r = await fetch(`${s.aiEndpoint === 'same-origin' ? '' : s.aiEndpoint.replace(/\/$/, '')}/api/health`, { signal: AbortSignal.timeout?.(8000) });
      const j = await r.json();
      setHealth(j.ai ? t(Lf('Connected · model {0}', 'Bağlı · model {0}', j.model)) : t(L('Server reachable, but ANTHROPIC_API_KEY is not set on it.', 'Sunucuya ulaşıldı ama üzerinde ANTHROPIC_API_KEY ayarlı değil.')));
    } catch (e) {
      setHealth(String((e as Error).message));
    }
  };

  const Row = ({ label, children, hint }: { label: L; children: ReactNode; hint?: L }) => (
    <div className="set-row">
      <div className="set-label">{t(label)}{hint && <div className="small faint">{t(hint)}</div>}</div>
      <div className="set-ctl">{children}</div>
    </div>
  );
  const Scale = ({ k, label }: { k: 'fontScale' | 'fontScaleQuestion' | 'fontScaleTable' | 'fontScaleReading' | 'fontScaleFormula'; label: L }) => (
    <Row label={label}>
      <input type="range" min={0.8} max={1.6} step={0.05} value={s[k]} onChange={(e) => set(k, +e.target.value)} aria-label={t(label)} />
      <span className="mono" style={{ width: 48 }}>{Math.round(s[k] * 100)}%</span>
    </Row>
  );

  const cats: Cat[] = [
    { id: 'general', label: L('General & language', 'Genel ve dil'), keywords: 'language dil english türkçe question explanation', render: () => (
      <>
        <Row label={L('Interface language', 'Arayüz dili')}><div className="seg"><button className={s.lang === 'en' ? 'on' : ''} onClick={() => set('lang', 'en')}>English</button><button className={s.lang === 'tr' ? 'on' : ''} onClick={() => set('lang', 'tr')}>Türkçe</button></div></Row>
        <Row label={L('Question language', 'Soru dili')} hint={L('Train in one language while the interface stays in another.', 'Arayüz bir dilde kalırken başka dilde çalışın.')}>
          <select className="input" value={s.questionLang ?? ''} onChange={(e) => set('questionLang', (e.target.value || null) as S['questionLang'])}><option value="">{t(L('Same as interface', 'Arayüzle aynı'))}</option><option value="en">English</option><option value="tr">Türkçe</option></select>
        </Row>
        <Row label={L('Explanation language', 'Açıklama dili')}>
          <select className="input" value={s.explainLang ?? ''} onChange={(e) => set('explainLang', (e.target.value || null) as S['explainLang'])}><option value="">{t(L('Same as interface', 'Arayüzle aynı'))}</option><option value="en">English</option><option value="tr">Türkçe</option></select>
        </Row>
        <p className="small faint">{t(L('One app for both languages: switching here (or in the menu) applies instantly and keeps all progress.', 'İki dil için tek uygulama: burada (veya menüde) değiştirmek anında uygulanır ve tüm ilerleme korunur.'))}</p>
      </>
    ) },
    { id: 'appearance', label: L('Appearance', 'Görünüm'), keywords: 'theme tema dark light contrast amoled motion bid ask colour renk colorblind', render: () => (
      <>
        <Row label={L('Market-side colours (bid / ask)', 'Piyasa tarafı renkleri (alış / satış)')}>
          <select value={s.bidAskPalette ?? 'green-red'} onChange={(e) => set('bidAskPalette', e.target.value as typeof s.bidAskPalette)}>
            <option value="green-red">{t(L('Green bid / red ask', 'Yeşil alış / kırmızı satış'))}</option>
            <option value="blue-orange">{t(L('Blue bid / orange ask', 'Mavi alış / turuncu satış'))}</option>
            <option value="contrast">{t(L('High-contrast, colour-blind friendly', 'Yüksek kontrast, renk körlüğüne uygun'))}</option>
          </select>
        </Row>
        <div className="small faint">
          <span className="bid-txt" style={{ fontWeight: 600 }}>{t(L('BID 101.25', 'ALIŞ 101.25'))}</span> · <span className="ask-txt" style={{ fontWeight: 600 }}>{t(L('ASK 101.30', 'SATIŞ 101.30'))}</span> — {t(L('Labels are always shown; colour never carries the meaning alone. Profit and loss use their own colours.', 'Etiketler her zaman gösterilir; anlam hiçbir zaman yalnızca renkle verilmez. Kâr ve zarar kendi renklerini kullanır.'))}
        </div>
        <div className="theme-grid" role="radiogroup" aria-label={t(L('Theme', 'Tema'))}>
          {THEMES.map((th) => (
            <button key={th.id} role="radio" aria-checked={s.theme === th.id} className={`theme-card ${s.theme === th.id ? 'on' : ''}`} onClick={() => set('theme', th.id)}>
              <span className={`theme-swatch big t-${th.id}`} aria-hidden="true" />
              <span>{t(th.label)}</span>
            </button>
          ))}
        </div>
        <Row label={L('Reduce motion', 'Hareketi azalt')}><input type="checkbox" checked={s.reduceMotion} onChange={(e) => set('reduceMotion', e.target.checked)} /></Row>
      </>
    ) },
    { id: 'typography', label: L('Typography', 'Tipografi'), keywords: 'font yazı size boyut serif plex mono', render: () => (
      <>
        <Row label={L('Interface font', 'Arayüz yazı tipi')}><div className="seg"><button className={s.uiFont === 'inter' ? 'on' : ''} onClick={() => set('uiFont', 'inter')}>Inter</button><button className={s.uiFont === 'plex' ? 'on' : ''} onClick={() => set('uiFont', 'plex')}>IBM Plex Sans</button></div></Row>
        <Row label={L('Numbers', 'Sayılar')} hint={L('Training numerals vs all financial values.', 'Antrenman rakamları ve tüm finansal değerler.')}>
          <select className="input" value={s.numFont} onChange={(e) => set('numFont', e.target.value as S['numFont'])}>
            <option value="jetbrains">JetBrains Mono</option>
            <option value="plex">{t(L('IBM Plex Mono for training', 'Antrenmanda IBM Plex Mono'))}</option>
            <option value="plex-all">{t(L('IBM Plex Mono everywhere', 'Her yerde IBM Plex Mono'))}</option>
          </select>
        </Row>
        <Row label={L('Serif for long reading', 'Uzun okumada serif')}><input type="checkbox" checked={s.readingSerif} onChange={(e) => set('readingSerif', e.target.checked)} /></Row>
        <Scale k="fontScale" label={L('Interface size', 'Arayüz boyutu')} />
        <Scale k="fontScaleQuestion" label={L('Question size', 'Soru boyutu')} />
        <Scale k="fontScaleTable" label={L('Financial tables', 'Finansal tablolar')} />
        <Scale k="fontScaleReading" label={L('Reading material', 'Okuma metni')} />
        <Scale k="fontScaleFormula" label={L('Formulas', 'Formüller')} />
      </>
    ) },
    { id: 'navigation', label: L('Navigation', 'Gezinme'), keywords: 'mobile tabs alt menü favorites sidebar', render: () => (
      <>
        <p className="small muted">{t(L('Four primary phone tabs (the fifth is always “More”).', 'Telefonda dört ana sekme (beşincisi her zaman “Diğer”).'))}</p>
        {[0, 1, 2, 3].map((i) => (
          <Row key={i} label={Lf('Tab {0}', 'Sekme {0}', i + 1)}>
            <select className="input" value={s.mobileTabs[i] ?? ''} onChange={(e) => setState((st) => { st.settings.mobileTabs[i] = e.target.value; })}>
              {ALL_ROUTES.map((r) => <option key={r} value={r}>{t(MODULES[r as Route].label)}</option>)}
            </select>
          </Row>
        ))}
        <Row label={L('Collapsed sidebar', 'Daraltılmış yan menü')}><input type="checkbox" checked={s.sidebarCollapsed} onChange={(e) => set('sidebarCollapsed', e.target.checked)} /></Row>
        <button className="btn sm" onClick={() => setState((st) => { st.settings.favorites = []; st.settings.recents = []; st.settings.collapsedGroups = []; })}>{t(L('Reset favorites, recents and groups', 'Favori, son kullanılan ve grupları sıfırla'))}</button>
      </>
    ) },
    { id: 'routine', label: L('Daily routine & planner', 'Günlük rutin ve planlayıcı'), keywords: 'routine rutin minutes dakika plan profile', render: () => (
      <>
        <Row label={L('Training profile (Command Center plan)', 'Antrenman profili (Komuta Merkezi planı)')}>
          <select value={s.trainingProfile} onChange={(e) => set('trainingProfile', e.target.value)}>
            {(Object.keys(PROFILES) as ProfileId[]).map((k) => <option key={k} value={k}>{t(PROFILES[k].name)}</option>)}
          </select>
        </Row>
        <div className="small faint">{t(PROFILES[(s.trainingProfile in PROFILES ? s.trainingProfile : 'balanced') as ProfileId].desc)}</div>
        <Row label={L('Planned session length (minutes)', 'Planlanan oturum süresi (dakika)')}>
          <input className="input mono" type="number" min={5} max={240} style={{ width: 80 }} value={s.sessionMinutes} onChange={(e) => set('sessionMinutes', Math.max(5, Math.min(240, Math.round(+e.target.value || 30))))} />
        </Row>
        <div className="small faint mb">{t(L('Below: the fixed daily routine from v0.2 (still tracked on the Command Center).', 'Aşağıda: v0.2’deki sabit günlük rutin (Komuta Merkezi’nde takip edilmeye devam eder).'))}</div>
        {s.dailyPlan.map((b, i) => (
          <Row key={b.key} label={BLOCK_NAMES[b.key]}>
            <input className="input mono" type="number" min={0} max={180} style={{ width: 80 }} value={b.minutes} onChange={(e) => setState((st) => void (st.settings.dailyPlan[i].minutes = Math.max(0, +e.target.value)))} aria-label={t(BLOCK_NAMES[b.key])} />
            <button className="btn sm ghost" disabled={i === 0} aria-label={t(L('Move up', 'Yukarı taşı'))} onClick={() => setState((st) => { const p = st.settings.dailyPlan; [p[i - 1], p[i]] = [p[i], p[i - 1]]; })}>↑</button>
          </Row>
        ))}
        <div className="small faint">{t(Lf('Total {0} min/day', 'Toplam {0} dk/gün', s.dailyPlan.reduce((a, b) => a + b.minutes, 0)))}</div>
      </>
    ) },
    { id: 'math', label: L('Mental mathematics', 'Zihinsel matematik'), keywords: 'keypad tuş method yöntem', render: () => (
      <>
        <Row label={L('On-screen keypad', 'Ekran tuş takımı')}><div className="seg">{(['auto', 'always', 'never'] as const).map((k) => <button key={k} className={s.keypad === k ? 'on' : ''} onClick={() => set('keypad', k)}>{t({ auto: L('Auto (touch)', 'Otomatik (dokunmatik)'), always: L('Always', 'Her zaman'), never: L('Never', 'Asla') }[k])}</button>)}</div></Row>
        <Row label={L('Show method after a correct answer', 'Doğru cevaptan sonra yöntemi göster')}><input type="checkbox" checked={s.showMethodAfterCorrect} onChange={(e) => set('showMethodAfterCorrect', e.target.checked)} /></Row>
      </>
    ) },
    { id: 'finance', label: L('Financial conventions', 'Finansal konvansiyonlar'), keywords: 'day basis gün bazı annualization yıllıklandırma currency decimal', render: () => (
      <>
        <p className="small muted">{t(L('Defaults pre-fill calculators. Every calculator still shows the convention it is using and lets you change it — nothing is applied silently.', 'Varsayılanlar hesaplayıcıları önceden doldurur. Her hesaplayıcı yine de kullandığı konvansiyonu gösterir ve değiştirmenize izin verir — hiçbir şey sessizce uygulanmaz.'))}</p>
        <Row label={L('Preferred currency', 'Tercih edilen para birimi')}><input className="input mono" style={{ width: 90 }} value={s.fin.currency} maxLength={3} onChange={(e) => setFin('currency', e.target.value.toUpperCase())} /></Row>
        <Row label={L('Default day basis', 'Varsayılan gün bazı')}><div className="seg">{([365, 360] as const).map((d) => <button key={d} className={s.fin.dayBasis === d ? 'on' : ''} onClick={() => setFin('dayBasis', d)}>ACT/{d}</button>)}</div></Row>
        <Row label={L('Default annualization', 'Varsayılan yıllıklandırma')}><div className="seg">{(['simple', 'effective', 'continuous'] as const).map((k) => <button key={k} className={s.fin.annualization === k ? 'on' : ''} onClick={() => setFin('annualization', k)}>{t({ simple: L('Simple', 'Basit'), effective: L('Effective', 'Efektif'), continuous: L('Continuous', 'Sürekli') }[k])}</button>)}</div></Row>
        <Row label={L('Decimals shown', 'Gösterilen ondalık')}><input className="input mono" type="number" min={0} max={10} style={{ width: 70 }} value={s.fin.decimals} onChange={(e) => setFin('decimals', Math.min(10, Math.max(0, +e.target.value)))} /></Row>
        <Row label={L('Decimal separator', 'Ondalık ayırıcı')}><div className="seg">{(['auto', '.', ','] as const).map((k) => <button key={k} className={s.fin.decimalSep === k ? 'on' : ''} onClick={() => setFin('decimalSep', k)}>{k === 'auto' ? t(L('Default (.)', 'Varsayılan (.)')) : k}</button>)}</div></Row>
        <Row label={L('Rate changes shown as', 'Oran değişimleri')}><div className="seg"><button className={s.fin.bpFormat === 'bp' ? 'on' : ''} onClick={() => setFin('bpFormat', 'bp')}>bp</button><button className={s.fin.bpFormat === 'pct' ? 'on' : ''} onClick={() => setFin('bpFormat', 'pct')}>%</button></div></Row>
        <Row label={L('Default contract multiplier', 'Varsayılan kontrat çarpanı')}><input className="input mono" type="number" min={1} style={{ width: 100 }} value={s.fin.multiplier} onChange={(e) => setFin('multiplier', Math.max(1, +e.target.value))} /></Row>
      </>
    ) },
    { id: 'ai', label: L('AI', 'YZ'), keywords: 'ai claude anthropic api key anahtar server sunucu asistan', render: () => <AiSettings testBackend={testBackend} health={health} msg={msg} setMsg={setMsg} /> },
    { id: 'srs', label: L('Spaced repetition', 'Aralıklı tekrar'), keywords: 'fsrs retention kalıcılık', render: () => (
      <>
        <Row label={L('Target retention', 'Hedef kalıcılık')}><input type="range" min={0.8} max={0.97} step={0.01} value={s.requestRetention} onChange={(e) => set('requestRetention', +e.target.value)} aria-label={t(L('Target retention', 'Hedef kalıcılık'))} /><span className="mono">{Math.round(s.requestRetention * 100)}%</span></Row>
        <p className="small faint">{t(L('Higher retention = shorter intervals = more reviews.', 'Daha yüksek kalıcılık = daha kısa aralık = daha çok tekrar.'))}</p>
      </>
    ) },
    { id: 'notifications', label: L('Notifications & voice', 'Bildirimler ve ses'), keywords: 'reminder hatırlatma widget voice ses sesli mikrofon', render: () => (
      <>
        <Row label={L('Daily reminder at', 'Günlük hatırlatma saati')}>
          <input type="checkbox" checked={s.notifications} aria-label={t(L('Daily reminder', 'Günlük hatırlatma'))} onChange={async (e) => { const on = e.target.checked && (await requestReminderPermission()); set('notifications', on); setTimeout(() => void refreshReminder(), 50); }} />
          <input className="input mono" type="number" min={0} max={23} style={{ width: 70 }} value={s.reminderHour} onChange={(e) => { set('reminderHour', Math.min(23, Math.max(0, +e.target.value))); setTimeout(() => void refreshReminder(), 50); }} />:00
        </Row>
        <p className="small faint">{isNativeApp()
          ? t(L('On the phone the reminder is a system notification and arrives even when the app is closed. It says how many cards and mistake retries will be waiting at that hour.', 'Telefonda hatırlatma bir sistem bildirimidir ve uygulama kapalıyken de gelir. O saatte seni kaç kart ve kaç hata tekrarının beklediğini söyler.'))
          : t(L('On the computer the reminder only appears while the app is open.', 'Bilgisayarda hatırlatma yalnızca uygulama açıkken görünür.'))}</p>
        <Row label={L('Voice mode', 'Sesli mod')}>
          <input type="checkbox" checked={!!s.voice} disabled={!voiceOutAvailable()} aria-label={t(L('Voice mode', 'Sesli mod'))} onChange={(e) => set('voice', e.target.checked)} />
          <button className="btn sm ghost" disabled={!voiceOutAvailable()} onClick={() => void speak(t(L('What is 3/8 as a percentage?', '3/8 yüzde kaçtır?')), s.lang === 'tr' ? 'tr' : 'en')}>{t(L('Test', 'Dene'))}</button>
        </Row>
        <p className="small faint">{voiceInAvailable()
          ? t(L('Each question is read aloud. Tap the microphone next to the answer box and say your answer (e.g. “yüzde 37.5”, “3 bölü 8”).', 'Her soru sesli okunur. Cevap kutusunun yanındaki mikrofona dokun ve cevabını söyle (örn. “yüzde 37.5”, “3 bölü 8”).'))
          : t(L('Each question is read aloud. Spoken answers (microphone) are available in the Android app.', 'Her soru sesli okunur. Sesle cevap verme (mikrofon) Android uygulamasında var.'))}</p>
        {isNativeApp() && <p className="small faint">{t(L('Home-screen widget: long-press the home screen → Widgets → this app. It shows today’s cards, mistake retries and your streak; tap it to open the app.', 'Ana ekran widget’ı: ana ekrana uzun bas → Widget’lar → bu uygulama. Bugünkü kartları, hata tekrarlarını ve serini gösterir; dokununca uygulama açılır.'))}</p>}
      </>
    ) },
    { id: 'data', label: L('Data & backup', 'Veri ve yedek'), keywords: 'export import json csv backup yedek restore', render: () => <BackupPanel /> },
    { id: 'sync', label: L('Synchronization', 'Senkronizasyon'), keywords: 'sync senkron server token', render: () => <SyncPanel /> },
    { id: 'shortcuts', label: L('Keyboard shortcuts', 'Klavye kısayolları'), keywords: 'keyboard klavye shortcut', render: () => (
      <table className="t"><tbody>
        {[['Ctrl + K', L('Search / command palette', 'Arama / komut paleti')], ['Alt + 1…0, -, =', L('Switch module (v0.2 order)', 'Modül değiştir (v0.2 sırası)')], ['Ctrl + L', L('Toggle EN/TR', 'EN/TR değiştir')], ['Ctrl + \\', L('Collapse sidebar', 'Yan menüyü daralt')], ['Ctrl + .', L('Focus mode', 'Odak modu')], ['Enter', L('Submit / next', 'Gönder / sonraki')], ['Esc', L('End session / exit focus', 'Oturumu bitir / odaktan çık')], ['Space', L('Show card answer', 'Kart cevabını göster')], ['1–4', L('Grade card (Again…Easy)', 'Kartı notla (Tekrar…Kolay)')]].map(([k, v]) => <tr key={k as string}><td><span className="kbd">{k as string}</span></td><td>{t(v as L)}</td></tr>)}
      </tbody></table>
    ) },
    { id: 'about', label: L('About & reset', 'Hakkında ve sıfırlama'), keywords: 'version sürüm reset sıfırla', render: () => (
      <>
        <p className="mono small">Mnemonic Quant Lab {__APP_VERSION__} · schema v{getState().version}</p>
        <p className="small faint">{t(L('All data is stored on this device. Nothing leaves it unless you connect a sync server or the AI backend.', 'Tüm veriler bu cihazda tutulur. Senkron sunucusu veya YZ arka ucu bağlamadıkça hiçbir şey cihazdan çıkmaz.'))}</p>
        <hr className="sep" />
        {confirmReset ? (
          <div className="row"><span className="small red">{t(L('Delete ALL local data? Export first if unsure.', 'TÜM yerel veriler silinsin mi? Emin değilseniz önce dışa aktarın.'))}</span><button className="btn danger" onClick={() => { resetAll(); setConfirmReset(false); }}>{t(L('Yes, delete', 'Evet, sil'))}</button><button className="btn" onClick={() => setConfirmReset(false)}>{t(L('Cancel', 'İptal'))}</button></div>
        ) : <button className="btn danger" onClick={() => setConfirmReset(true)}>{t(L('Reset all data', 'Tüm verileri sıfırla'))}</button>}
      </>
    ) },
  ];

  // Gambling Math Lab: the brief's twelve sections — no mental-maths keypad or financial-convention pages there
  if (IS_GAMBLE_APP) {
    for (let i = cats.length - 1; i >= 0; i--) if (cats[i].id === 'math' || cats[i].id === 'finance') cats.splice(i, 1);
    const ai = cats.find((c) => c.id === 'ai'); if (ai) ai.label = L('AI assistant', 'YZ Asistanı');
    const r = cats.find((c) => c.id === 'routine'); if (r) r.label = L('Daily routine', 'Günlük Rutin');
  }
  const ql = q.trim().toLocaleLowerCase(s.lang);
  const shown = useMemo(() => (ql ? cats.filter((c) => `${c.label.en} ${c.label.tr} ${c.keywords}`.toLocaleLowerCase(s.lang).includes(ql)) : cats), [ql, s]);
  const active = ql ? shown : shown.filter((c) => c.id === cat);

  return (
    <div className="col fade-in">
      <ModuleHeader id="settings" />
      <div className="settings-layout">
        <aside className="settings-nav">
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(L('Search settings', 'Ayarlarda ara'))} aria-label={t(L('Search settings', 'Ayarlarda ara'))} />
          <nav aria-label={t(L('Settings categories', 'Ayar kategorileri'))}>
            {cats.map((c) => <button key={c.id} className={!ql && cat === c.id ? 'on' : ''} disabled={!!ql && !shown.includes(c)} onClick={() => { setQ(''); setCat(c.id); }}>{t(c.label)}</button>)}
          </nav>
        </aside>
        <div className="col">
          {active.map((c) => (
            <section className="panel" key={c.id} aria-labelledby={`set-${c.id}`}>
              <h3 id={`set-${c.id}`}>{t(c.label)}</h3>
              <div className="col mt">{c.render()}</div>
            </section>
          ))}
          {!active.length && <div className="panel faint">{t(L('No matching setting.', 'Eşleşen ayar yok.'))}</div>}
        </div>
      </div>
    </div>
  );
}


/** AI: your own Anthropic key on this device (simplest; works on the phone), or a backend URL. */
function AiSettings({ testBackend, health, msg, setMsg }: { testBackend: () => void; health: string; msg: string; setMsg: (m: string) => void }) {
  const t = useT();
  const s = useAppState((x) => x.settings);
  const [, force] = useState(0);
  useEffect(() => onAiConfigChange(() => force((n) => n + 1)), []);
  const [k, setK] = useState('');
  const [m, setM] = useState(deviceModel());
  const key = deviceKey();
  return (
    <>
      <h3 className="small" style={{ margin: '0 0 6px' }}>{t(L('Your Anthropic API key (this device only)', 'Anthropic API anahtarın (sadece bu cihaz)'))}</h3>
      <p className="small muted">{t(L('The AI assistant (the “Ask AI” button on every page) and the tutors use it. It is stored only on this device, outside the app data: never exported, backed up or synced, and sent only to api.anthropic.com.', 'Yapay zekâ asistanı (her sayfadaki “YZ’ye sor” düğmesi) ve eğitmenler bunu kullanır. Anahtar sadece bu cihazda, uygulama verisinin dışında tutulur: dışa aktarılmaz, yedeğe girmez, senkronlanmaz ve yalnızca api.anthropic.com’a gönderilir.'))}</p>
      {key ? (
        <div className="row mt" style={{ alignItems: 'center' }}>
          <span className="mono">{maskKey(key)}</span>
          <button className="btn sm" onClick={() => setDeviceKey('')}>{t(L('Remove', 'Sil'))}</button>
        </div>
      ) : (
        <form className="row mt" onSubmit={(e) => { e.preventDefault(); if (!k.trim().startsWith('sk-')) { setMsg(t(L('That does not look like an Anthropic key (it starts with sk-ant-).', 'Bu bir Anthropic anahtarına benzemiyor (sk-ant- ile başlar).'))); return; } setDeviceKey(k); setK(''); setMsg(''); }}>
          <input className="input mono" style={{ flex: 1 }} type="password" autoComplete="off" placeholder="sk-ant-…" value={k} onChange={(e) => setK(e.target.value)} aria-label={t(L('Anthropic API key', 'Anthropic API anahtarı'))} />
          <button className="btn primary" disabled={!k.trim()}>{t(L('Save', 'Kaydet'))}</button>
        </form>
      )}
      <div className="row mt" style={{ alignItems: 'center' }}>
        <span className="small muted">{t(L('Model', 'Model'))}</span>
        <input className="input mono" style={{ flex: 1 }} value={m} placeholder={DEFAULT_MODEL} onChange={(e) => setM(e.target.value)} onBlur={() => setDeviceModel(m)} aria-label={t(L('Model', 'Model'))} />
      </div>
      <h3 className="small" style={{ margin: '18px 0 6px' }}>{t(L('Or: your own AI backend', 'Ya da: kendi YZ sunucun'))}</h3>
      <p className="small muted">{t(L('URL of a Mnemonic Quant Lab server that holds the key itself. When set, it is used instead of the key above. Never paste an API key into this field.', 'Anahtarı kendisi tutan bir Mnemonic Quant Lab sunucusunun adresi. Doluysa yukarıdaki anahtar yerine bu kullanılır. Bu alana asla API anahtarı yapıştırma.'))}</p>
      <div className="row mt">
        <input className="input" style={{ flex: 1 }} placeholder="http://localhost:8787" value={s.aiEndpoint} aria-label={t(L('AI backend URL', 'YZ arka uç URL'))} onChange={(e) => { const v = e.target.value; if (/sk-ant-|sk-[a-z0-9]{20,}/i.test(v)) { setMsg(t(L('That looks like an API key — it was not saved here. Put it in the key field above.', 'Bu bir API anahtarına benziyor — buraya kaydedilmedi. Yukarıdaki anahtar alanına koy.'))); return; } setState((st) => void (st.settings.aiEndpoint = v)); }} />
        <button className="btn" onClick={testBackend} disabled={!s.aiEndpoint}>{t(L('Test', 'Test et'))}</button>
      </div>
      {health && <div className="small mt" role="status">{health}</div>}
      {msg && <div className="small mt red">{msg}</div>}
    </>
  );
}
