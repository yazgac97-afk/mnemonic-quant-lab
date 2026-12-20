/**
 * "Hatayı anla" for symmetric multiplications (47 × 53): the answer, one sentence, a square picture
 * (m² with a d × d corner taken away), steps that open one at a time, the one error hypothesis that matches
 * the entered number (dismissable), and "Solve a similar one" as the main action.
 */
import { useState } from 'react';
import { L, useT } from '../../i18n';
import type { MulDiagnosis } from '../../engines/math/diagnose';

export function SquarePicture({ m, d }: { m: number; d: number }) {
  const t = useT();
  const S = 180, pad = 22;
  // keep the cut-out visible even when d is tiny compared with m
  const c = Math.max(S * 0.14, Math.min(S * 0.45, (S * d) / m));
  return (
    <svg className="mul-sq" viewBox={`0 0 ${S + pad * 2} ${S + pad * 2}`} role="img"
      aria-label={t(L(`A ${m} by ${m} square with a ${d} by ${d} corner removed: ${m}² − ${d}².`, `${m} × ${m} kare, ${d} × ${d} köşesi çıkarılmış: ${m}² − ${d}².`))}>
      <rect x={pad} y={pad} width={S} height={S} className="sq-main" />
      <rect x={pad + S - c} y={pad + S - c} width={c} height={c} className="sq-cut" />
      <line x1={pad + S - c} y1={pad + S - c} x2={pad + S} y2={pad + S} className="sq-x" />
      <line x1={pad + S} y1={pad + S - c} x2={pad + S - c} y2={pad + S} className="sq-x" />
      <text x={pad + S / 2} y={pad - 7} textAnchor="middle" className="sq-lab">{m}</text>
      <text x={pad - 7} y={pad + S / 2} textAnchor="end" dominantBaseline="middle" className="sq-lab">{m}</text>
      <text x={pad + (S - c) / 2} y={pad + (S - c) / 2} textAnchor="middle" dominantBaseline="middle" className="sq-big">{m}²</text>
      <text x={pad + S - c / 2} y={pad + S + 15} textAnchor="middle" className="sq-lab cut">{d}</text>
      <text x={pad + S + 6} y={pad + S - c / 2} dominantBaseline="middle" className="sq-lab cut">{d}</text>
    </svg>
  );
}

export function MulDiagnosisPanel({ dx, onSimilar }: { dx: MulDiagnosis; onSimilar?: () => void }) {
  const t = useT();
  const [open, setOpen] = useState(0);
  const [noHyp, setNoHyp] = useState(false);
  return (
    <div className="mul-dx" data-testid="mul-diagnosis">
      <div className="mul-dx-ans"><span className="muted small">{t(L('Correct answer', 'Doğru cevap'))}</span> <b className="mono">{dx.product.toLocaleString('en-US')}</b></div>
      <p className="mul-dx-s">{t(dx.sentence)}</p>
      {dx.hypothesis && !noHyp && (
        <div className="mul-dx-h" role="note">
          <span>{t(L('Possible slip', 'Olası hata'))}: {t(dx.hypothesis)}</span>
          <button className="btn sm ghost" onClick={() => setNoHyp(true)}>{t(L('Not that', 'Bu değil'))}</button>
        </div>
      )}
      <div className="mul-dx-body">
        <SquarePicture m={dx.m} d={dx.d} />
        <ol className="mul-dx-steps">
          {dx.steps.map((s, i) => (
            <li key={i} className={i < open ? 'on' : ''}>
              {i < open ? t(s) : i === open ? <button className="btn sm" onClick={() => setOpen(i + 1)}>{t(L(`Show step ${i + 1}`, `${i + 1}. adımı göster`))}</button> : <span className="faint">…</span>}
            </li>
          ))}
        </ol>
      </div>
      {onSimilar && <button className="btn primary mul-dx-go" onClick={onSimilar} autoFocus>{t(L('Solve a similar one', 'Benzerini çöz'))} →</button>}
    </div>
  );
}
