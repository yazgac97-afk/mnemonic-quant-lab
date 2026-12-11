/** Voice mode controls: read the question aloud (automatically when voice mode is on) and answer by speaking (Android). */
import { useEffect, useState } from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { L, useLang, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { listen, speak, stopSpeaking, voiceInAvailable, voiceOutAvailable } from '../phone';

/** Speak `text` each time `key` changes while voice mode is on. */
export function useReadAloud(text: string, key: string | number, enabled = true) {
  const on = useAppState((s) => !!s.settings.voice);
  const lang = useLang();
  useEffect(() => {
    if (!on || !enabled || !text) return;
    void speak(text, lang);
    return () => { void stopSpeaking(); };
  }, [on, enabled, key, lang]);
}

export function SpeakButton({ text }: { text: string }) {
  const t = useT();
  const lang = useLang();
  if (!voiceOutAvailable()) return null;
  return <button type="button" className="btn sm ghost" onClick={() => void speak(text, lang)} aria-label={t(L('Read the question aloud', 'Soruyu sesli oku'))} title={t(L('Read aloud', 'Sesli oku'))}><Volume2 size={15} /></button>;
}

/** Microphone: listens once and passes the recognised answer (digits, %, a/b) to onText. Shown only in voice mode on Android. */
export function MicButton({ onText, disabled }: { onText: (v: string) => void; disabled?: boolean }) {
  const t = useT();
  const lang = useLang();
  const on = useAppState((s) => !!s.settings.voice);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (!on || !voiceInAvailable()) return null;
  return (
    <>
      <button type="button" className={`btn ${busy ? 'primary' : 'ghost'} mic-btn`} disabled={disabled || busy} aria-label={t(L('Answer by voice', 'Sesle cevapla'))}
        onClick={async () => { setBusy(true); setErr(''); try { await stopSpeaking(); onText(await listen(lang)); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); } }}>
        <Mic size={18} />
      </button>
      {err && <span className="small" style={{ color: 'var(--red)' }}>{err}</span>}
    </>
  );
}
