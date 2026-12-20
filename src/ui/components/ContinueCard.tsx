/** "Continue · Multiplication · 12/50" — the main action whenever a session was left unfinished. */
import { L, Lf, useLang, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { progressText, remainingMs, requestResume, resumableSessions } from '../../core/resume';
import { sessionName } from '../../core/sessionNames';
import { Play, ChevronRight } from 'lucide-react';

export function ContinueCard() {
  const t = useT();
  const lang = useLang();
  const s = useAppState((st) => resumableSessions(st.sessions)[0]);
  if (!s) return null;
  const left = remainingMs(s);
  const ok = s.items.filter((i) => i.correct).length;
  const mins = left != null ? Math.max(1, Math.round(left / 60000)) : null;
  return (
    <button className="bx-home bx-continue" onClick={() => requestResume(s.id)} data-testid="continue-card">
      <Play size={26} color="var(--accent-primary)" />
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <span className="bx-home-t">{t(L('Continue', 'Devam et'))} · {t(sessionName(s))} · <span className="mono">{progressText(s)}</span></span>
        <span className="bx-home-s">
          {t(Lf('{0} correct so far', 'Şimdiye kadar {0} doğru', ok))}
          {mins != null ? ` · ${t(Lf('{0} min left', '{0} dk kaldı', mins))}` : ''}
          {' · '}{new Date(s.startedAt + s.durationMs).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}
        </span>
      </span>
      <span className="bx-home-cta">{t(L('Continue', 'Devam et'))}<ChevronRight size={16} /></span>
    </button>
  );
}
