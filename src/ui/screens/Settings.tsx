import { APP_NAME, IS_GAMBLE_APP } from '../../appKind';
import { catalog, MQL_AREAS } from '../../core/curriculum';
import { setSkipped, setAreaHidden } from '../../core/modprogress';
import { ZoomControl } from '../components/ZoomControl';
import { TM_NAV, setClassicNav } from '../tm/mode';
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
import { keyStore } from '../../ai/secureKey';
import { DEFAULT_MODEL, deviceKey, deviceModel, keyVerified, maskKey, onAiConfigChange, setDeviceKey, setDeviceModel, testDeviceKey } from '../../ai/client';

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
    setHealth(t(L('Testing…', 'Test ediliyor…')));
    const r = await testDeviceKey();
    setHealth(r.ok ? t(Lf('Key works · model {0} · verified on this device', 'Anahtar çalışıyor · model {0} · bu cihazda doğrulandı', r.model)) : r.error === 'no key' ? t(L('Add a key first.', 'Önce bir anahtar ekle.')) : r.error);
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
        <Row label={L('Zoom', 'Yakınlaştırma')} hint={L('Zoom the whole app in or out. Shortcuts: Ctrl + / Ctrl − / Ctrl 0, Ctrl + mouse wheel, or pinch with two fingers on a phone.', 'Tüm uygulamayı yakınlaştır ya da uzaklaştır. Kısayollar: Ctrl + / Ctrl − / Ctrl 0, Ctrl + fare tekerleği, telefonda iki parmakla sıkıştır.')}><ZoomControl /></Row>
        <Row label={L('Continue card on the dashboard', 'Kontrol panelinde “Kaldığın yerden devam” kartı')}><ResumeToggle /></Row>
        <Row label={IS_GAMBLE_APP ? L('Modules I don’t want to see', 'Görmek istemediğim modüller') : L('Areas I don’t want to see', 'Göstermek istemediğim bölümler')} hint={IS_GAMBLE_APP ? L('Ticked modules are skipped: out of the plan and suggestions. Nothing is deleted; untick to bring them back.', 'İşaretli modüller atlanır: plana ve önerilere girmez. Hiçbir şey silinmez; işareti kaldırınca geri gelir.') : L('Ticked areas leave the menu, the hubs and the plan. Nothing is deleted; untick to bring them back.', 'İşaretli alanlar menüden, merkezlerden ve plandan çıkar. Hiçbir şey silinmez; işareti kaldırınca geri gelir.')}><HideList /></Row>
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
        <p className="mono small">{APP_NAME} {__APP_VERSION__} · schema v{getState().version}</p>
        <p className="small faint">{t(L('All data is stored on this device. Nothing leaves it unless you connect a sync server or use the AI with your own key (then only the question goes to api.anthropic.com).', 'Tüm veriler bu cihazda tutulur. Senkron sunucusu bağlamadıkça ya da kendi anahtarınla YZ kullanmadıkça (o zaman sadece soru api.anthropic.com’a gider) hiçbir şey cihazdan çıkmaz.'))}</p>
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
  // both apps (26 Dec 2026): Trader Math navigation or the classic interface
  cats.push({ id: 'interface', label: L('Interface', 'Arayüz'), keywords: 'navigation menu interface classic trader math sidebar gezinme menü arayüz klasik', render: () => (
    <>
      <p className="small muted">{t(L('Trader Math navigation: a left menu (Dashboard · Practice · Library · Progress), hubs with search and bookmarks, topic pages with settings and statistics, a countdown and a result page. The classic interface has the tab bar and bottom tabs. Your progress is the same in both.', 'Trader Math gezinmesi: solda menü (Kontrol paneli · Çalışma · Kütüphane · İlerleme), arama ve yer imli merkez sayfalar, ayar ve istatistikli konu sayfaları, geri sayım ve sonuç sayfası. Klasik arayüzde sekme çubuğu ve alt sekmeler var. İlerlemen ikisinde de aynıdır.'))}</p>
      <div className="row wrap gap-s">
        <button className={`btn ${TM_NAV ? 'primary' : ''}`} aria-pressed={TM_NAV} onClick={() => { if (!TM_NAV) setClassicNav(false); }}>{t(L('Trader Math navigation', 'Trader Math gezinmesi'))}</button>
        <button className={`btn ${!TM_NAV ? 'primary' : ''}`} aria-pressed={!TM_NAV} onClick={() => { if (TM_NAV) setClassicNav(true); }}>{t(L('Classic interface', 'Klasik arayüz'))}</button>
      </div>
    </>
  ) });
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


/** AI: your own Anthropic key on this device only — direct to api.anthropic.com, no backend. */
function AiSettings({ testBackend, health, msg, setMsg }: { testBackend: () => void; health: string; msg: string; setMsg: (m: string) => void }) {
  const t = useT();
  const [, force] = useState(0);
  useEffect(() => onAiConfigChange(() => force((n) => n + 1)), []);
  const [k, setK] = useState('');
  const [m, setM] = useState(deviceModel());
  const key = deviceKey();
  const [changing, setChanging] = useState(false);
  const where = keyStore();
  return (
    <>
      <h3 className="small" style={{ margin: '0 0 6px' }}>{t(L('Your Anthropic API key (this device only)', 'Anthropic API anahtarın (sadece bu cihaz)'))}</h3>
      <p className="small muted">{t(L('The AI assistant (the “Ask AI” button on every page) and the tutors use it. It is stored only on this device, outside the app data: never exported, backed up or synced, and sent only to api.anthropic.com.', 'Yapay zekâ asistanı (her sayfadaki “YZ’ye sor” düğmesi) ve eğitmenler bunu kullanır. Anahtar sadece bu cihazda, uygulama verisinin dışında tutulur: dışa aktarılmaz, yedeğe girmez, senkronlanmaz ve yalnızca api.anthropic.com’a gönderilir.'))}</p>
      <p className="small mt"><b>{t(L('Stored in', 'Saklandığı yer'))}:</b> {where === 'android-keystore' ? t(L('Android Keystore (encrypted on this phone)', 'Android Keystore (bu telefonda şifreli)')) : where === 'windows-safestorage' ? t(L('Windows secure storage (DPAPI, encrypted for your Windows user)', 'Windows güvenli depolama (DPAPI, Windows kullanıcına şifreli)')) : t(L('This browser’s site storage (a browser has no system key store; use the Android or Windows app for encrypted storage)', 'Bu tarayıcının site deposu (tarayıcıda sistem anahtar deposu yok; şifreli saklama için Android ya da Windows uygulamasını kullan)'))}</p>
      {key && !changing ? (
        <div className="row mt" style={{ alignItems: 'center' }}>
          <span className="mono">{maskKey(key)}</span>
          <span className={`small ${keyVerified() ? 'green' : 'amber'}`}>{keyVerified() ? '✓ ' + t(L('Verified', 'Doğrulandı')) : t(L('Not tested yet', 'Henüz test edilmedi'))}</span>
          <button className="btn sm primary" onClick={testBackend}>{t(L('Test key', 'Anahtarı test et'))}</button>
          <button className="btn sm" onClick={() => setChanging(true)}>{t(L('Change', 'Değiştir'))}</button>
          <button className="btn sm" onClick={() => { setDeviceKey(''); }}>{t(L('Remove', 'Sil'))}</button>
        </div>
      ) : (
        <form className="row mt" onSubmit={(e) => { e.preventDefault(); if (!k.trim().startsWith('sk-')) { setMsg(t(L('That does not look like an Anthropic key (it starts with sk-ant-).', 'Bu bir Anthropic anahtarına benzemiyor (sk-ant- ile başlar).'))); return; } setDeviceKey(k); setK(''); setMsg(''); setChanging(false); void testBackend(); }}>
          <input className="input mono" style={{ flex: 1 }} type="password" autoComplete="off" placeholder="sk-ant-…" value={k} onChange={(e) => setK(e.target.value)} aria-label={t(L('Anthropic API key', 'Anthropic API anahtarı'))} />
          <button className="btn primary" disabled={!k.trim()}>{t(L('Save', 'Kaydet'))}</button>
          {changing && <button type="button" className="btn" onClick={() => { setChanging(false); setK(''); }}>{t(L('Cancel', 'Vazgeç'))}</button>}
        </form>
      )}
      <p className="small muted mt">{t(L('Direct connection: this device → https://api.anthropic.com only. No server, proxy or local host is used.', 'Doğrudan bağlantı: bu cihaz → yalnızca https://api.anthropic.com. Sunucu, proxy ya da yerel host kullanılmaz.'))}</p>
      <div className="row mt" style={{ alignItems: 'center' }}>
        <span className="small muted">{t(L('Model', 'Model'))}</span>
        <input className="input mono" style={{ flex: 1 }} value={m} placeholder={DEFAULT_MODEL} onChange={(e) => setM(e.target.value)} onBlur={() => setDeviceModel(m)} aria-label={t(L('Model', 'Model'))} />
      </div>
      {health && <div className="small mt" role="status">{health}</div>}
      {msg && <div className="small mt red">{msg}</div>}
    </>
  );
}

/** 28 Dec 2026: hide areas (MQL) / skip modules (gambling app) */
function HideList() {
  const t = useT();
  const hidden = useAppState((s) => s.hiddenAreas ?? []);
  const skipped = useAppState((s) => s.skipped ?? {});
  if (IS_GAMBLE_APP) {
    return <div className="col" style={{ gap: 4 }}>{catalog().map((m) => (
      <label key={m.id} className="row gap-s small"><input type="checkbox" checked={!!skipped[m.id]} onChange={(e) => setSkipped(m.id, e.target.checked)} />{t(m.title)}</label>
    ))}</div>;
  }
  return <div className="col" style={{ gap: 4 }}>{MQL_AREAS.map((a) => (
    <label key={a.id} className="row gap-s small"><input type="checkbox" checked={hidden.includes(a.id)} onChange={(e) => setAreaHidden(a.id, e.target.checked)} />{t(a.label)}</label>
  ))}</div>;
}
function ResumeToggle() {
  const [on, setOn] = useState(() => { try { return localStorage.getItem('mql.resume.hide') !== '1'; } catch { return true; } });
  return <input type="checkbox" checked={on} onChange={(e) => { setOn(e.target.checked); try { localStorage.setItem('mql.resume.hide', e.target.checked ? '0' : '1'); } catch { /* */ } }} />;
}
