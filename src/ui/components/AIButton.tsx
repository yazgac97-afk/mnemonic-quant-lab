/**
 * A contextual AI entry point: a labelled button (✦). Since 29 Dec 2026 pressing it asks straight away in the
 * assistant panel (its first suggestion, or the button's own words) with this material attached. Without a key it
 * opens the app's own explanation here instead.
 */
import { useState } from 'react';
import { useT } from '../../i18n';
import type { L } from '../../i18n/core';
import { aiConfigured } from '../../ai/client';
import { askAssistant } from './aiBus';
import { AskAI, contextLabel } from './AskAI';

export function AIButton({ label, context, suggestions = [], local }: { label: L; context: string; suggestions?: string[]; local?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  const click = () => {
    if (aiConfigured() && online) askAssistant({ prompt: suggestions[0] ?? t(label), context, contextLabel: contextLabel(context), send: true });
    else setOpen(!open);
  };
  return (
    <div className="col" style={{ gap: 6 }}>
      <button className="btn sm bk-ai" style={{ alignSelf: 'flex-start' }} aria-expanded={open} onClick={click}>✦ {t(label)}</button>
      {open && <AskAI context={context} suggestions={suggestions.slice(1)} local={local} />}
    </div>
  );
}
