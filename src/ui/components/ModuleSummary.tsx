/**
 * "Module summary" (27 Dec 2026): one AI button per module that writes the main topics, what has to be learned,
 * the formulas (LaTeX) and worked examples — built only from that module's own material. The summary is kept, so a
 * finished module can be re-read later without asking again; it can be saved to the notebook or copied for OneNote.
 */
import { useEffect, useRef, useState } from 'react';
import { Sparkles, RotateCcw, X, Loader2, Square } from 'lucide-react';
import { L, useLang, useT } from '../../i18n';
import { setState, useAppState } from '../../core/store';
import { askAI } from '../../ai/client';
import { formatAiText } from '../../ai/format';
import { Markdown } from './Markdown';
import { NoteActions } from './NoteActions';
import { COURSES } from '../../data/course';
import { LESSONS } from '../../data/lessons';
import { TOPIC_BY_ID, genGQ, gAnswerText, type GTopic } from '../../engines/gamble/questions';
import { TOPIC_GUIDE } from '../../engines/gamble/guides';
import { setGLang } from '../../engines/gamble/lang';

/** the module's own material, as plain text the AI may use */
export function moduleMaterial(key: string, lang: 'en' | 'tr'): string {
  const pick = (x: unknown) => (x && typeof x === 'object' && 'en' in (x as object) ? (x as { en: string; tr: string })[lang] : typeof x === 'string' ? x : '');
  const [kind, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
  if (kind === 'course') {
    for (const c of COURSES) {
      const l = c.lessons.find((x) => x.id === id);
      if (l) return [`${pick(c.title)} — ${pick(l.title)}`, pick(l.goal), ...l.steps.map((s) => {
        const st = s as unknown as { k: string; md?: unknown; why?: unknown; choices?: unknown[]; correct?: number; value?: number };
        const extra = st.k === 'ask' && st.choices ? ` [answer: ${pick(st.choices[st.correct ?? 0])}]` : st.k === 'num' ? ` [answer: ${st.value}]` : '';
        return `${pick(st.md)}${extra}${st.why ? ` (${pick(st.why)})` : ''}`;
      })].filter(Boolean).join('\n\n');
    }
  }
  if (kind === 'academy' || kind === 'lesson') {
    const l = LESSONS.find((x) => x.id === id);
    if (l) return [pick(l.title), pick(l.tagline), pick(l.science), pick(l.intuition), ...l.examples.map(pick), ...l.guided.map(pick), ...l.cards.map((c) => `${pick(c.front)} — ${pick(c.back)}`)].filter(Boolean).join('\n\n');
  }
  if (kind === 'topic') {
    const tp = TOPIC_BY_ID[id as GTopic];
    if (tp) {
      setGLang(lang);
      const ex = [7_771_001, 7_771_002].map((seed) => { const q = genGQ(tp.id, seed); return `${q.prompt}\nAnswer: ${gAnswerText(q)}\n${q.solution.join('\n')}\n${q.rationale}`; });
      const g = TOPIC_GUIDE[tp.id];
      return [lang === 'tr' ? tp.tr : tp.en, g ? g[lang] : '', ...ex].filter(Boolean).join('\n\n');
    }
  }
  return '';
}

export function ModuleSummary({ moduleKey, title, compact, getMaterial, autoOpen, onClose, scope = 'module' }: { moduleKey: string; title: string; compact?: boolean; getMaterial?: () => string; autoOpen?: boolean; onClose?: () => void; scope?: 'module' | 'lesson' | 'drill' }) {
  // 29 Dec 2026: a lesson or a drill has its own summary, named as such (the module summary is in the module header's ⋯ menu)
  const NAME = scope === 'lesson' ? L('Lesson summary', 'Ders özeti') : scope === 'drill' ? L('Drill summary', 'Alıştırma özeti') : L('Module summary', 'Modül özeti');
  const t = useT();
  const lang = useLang();
  const cached = useAppState((s) => s.summaries?.[moduleKey]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState('');
  const [err, setErr] = useState('');
  const ac = useRef<AbortController | null>(null);

  const run = async () => {
    setOpen(true); setErr(''); setLive('');
    const material = getMaterial ? getMaterial() : moduleMaterial(moduleKey, lang);
    if (!material.trim()) { setErr(t(L('Open this page and press “Module summary” there — the summary is written from what the page shows.', 'Bu sayfayı açıp oradaki “Modül özeti” tuşuna bas — özet sayfanın gösterdiklerinden yazılır.'))); return; }
    setBusy(true);
    const c = new AbortController(); ac.current = c;
    const ask = lang === 'tr'
      ? `“${title}” modülü için düzgün bir modül özeti yaz. Bölümler (## başlıklarla): 1) Ana konular, 2) Öğrenilmesi gerekenler (madde madde), 3) Formüller — her biri ayrı satırda büyük formül ($$…$$) ve sembollerin anlamı, 4) Çözümlü örnekler — her biri adım adım, 5) Sık yapılan hatalar, 6) Kendini sına: 3 kısa soru ve cevapları. Yalnızca aşağıdaki modül materyaline dayan; materyalde olmayan sayı ya da kaynak uydurma.\n\nMODÜL MATERYALİ:\n${material}`
      : `Write a proper module summary for “${title}”. Sections (## headings): 1) Main topics, 2) What you must learn (bullets), 3) Formulas — each as a display formula ($$…$$) on its own line with what every symbol means, 4) Worked examples — each step by step, 5) Common mistakes, 6) Test yourself: 3 short questions with answers. Use only the module material below; do not invent numbers or sources that are not in it.\n\nMODULE MATERIAL:\n${material}`;
    try {
      const text = await askAI('tutor', [{ role: 'user', content: ask }], { includeRecentSessions: false, onDelta: setLive, signal: c.signal, maxTokens: 6000 });
      if (text.trim()) setState((s) => { s.summaries = { ...(s.summaries ?? {}), [moduleKey]: { t: Date.now(), text, lang } }; });
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); setLive(''); ac.current = null; }
  };
  const show = () => {
    if (cached) { setOpen(true); return; }
    void run();
  };
  const text = busy ? live : cached?.text ?? '';
  // opened from a menu: show (or write) the summary at once
  useEffect(() => { if (autoOpen) show(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="msum">
      {!open && !autoOpen && (
        <button className={compact ? 'cp-act' : 'btn sm'} onClick={show}>
          <Sparkles size={14} />{cached ? t(NAME) : `${t(NAME)} (${t(L('AI', 'YZ'))})`}
        </button>
      )}
      {open && (
        <div className="panel msum-panel">
          <div className="row between">
            <b>{t(NAME)} · {title}</b>
            <span className="row gap-s">
              {busy ? <button className="cp-act" onClick={() => ac.current?.abort()}><Square size={12} fill="currentColor" />{t(L('Stop', 'Durdur'))}</button>
                : <button className="cp-act" onClick={() => void run()}><RotateCcw size={13} />{t(L('Write again', 'Yeniden yaz'))}</button>}
              <button className="cp-act" onClick={() => { ac.current?.abort(); setOpen(false); onClose?.(); }} aria-label={t(L('Close', 'Kapat'))}><X size={14} /></button>
            </span>
          </div>
          {err && <div className="small" style={{ color: 'var(--status-negative)' }}>{err}</div>}
          {busy && !text && <div className="small muted row gap-s"><Loader2 size={14} className="spin" />{t(L('Writing the summary…', 'Özet yazılıyor…'))}</div>}
          {text && <div className="ai-msg assistant"><Markdown text={formatAiText(text)} /></div>}
          {!busy && cached && (
            <div className="cp-acts">
              <span className="tiny muted">{new Date(cached.t).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB')}</span>
              <NoteActions text={formatAiText(cached.text)} question={`${t(L('Module summary', 'Modül özeti'))}: ${title}`} source="summary" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
