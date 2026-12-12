/** A contextual AI entry point: a labelled button (✦) that opens the AI panel inline with an explicit context. */
import { useState } from 'react';
import { useT } from '../../i18n';
import type { L } from '../../i18n/core';
import { AskAI } from './AskAI';

export function AIButton({ label, context, suggestions = [], local }: { label: L; context: string; suggestions?: string[]; local?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <div className="col" style={{ gap: 6 }}>
      <button className="btn sm bk-ai" style={{ alignSelf: 'flex-start' }} aria-expanded={open} onClick={() => setOpen(!open)}>✦ {t(label)}</button>
      {open && <AskAI context={context} suggestions={suggestions} local={local} />}
    </div>
  );
}
