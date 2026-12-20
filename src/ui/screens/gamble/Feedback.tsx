/** Answer feedback for gambling questions: your answer · correct answer · what kind of slip · worked steps · why. */
import { L, useT } from '../../../i18n';
import { gAnswerText, gDiagnose, type GQ } from '../../../engines/gamble/questions';
import { Markdown } from '../../components/Markdown';
import { MathText } from '../../mathText';
import './exam.css';
import { DiceGrid } from '../../components/DiceGrid';

/** Feedback block used after an answer: your answer · correct answer · worked steps · why · common mistake. */
export function Feedback({ q, given, ok, steps = true }: { q: GQ; given: string; ok: boolean; steps?: boolean }) {
  const t = useT();
  const diag = !ok && q.answer.kind === 'num' && given !== '—' ? gDiagnose(q, given) : null;
  return (
    <div className="ex-fb">
      <div className="ex-fb-row"><span className="k">{t(L('Your answer', 'Senin cevabın'))}</span><span className="mono">{given}</span></div>
      <div className="ex-fb-row"><span className="k">{t(L('Correct answer', 'Doğru cevap'))}</span><span className="mono"><MathText text={gAnswerText(q)} /></span></div>
      {diag === 'rounding' && <div className="ex-fb-note warn">{t(L('Close, but outside the accepted rounding for this question type.', 'Yakın, ama bu soru türünde kabul edilen yuvarlamanın dışında.'))}</div>}
      {diag === 'ratio-swap' && <div className="ex-fb-note warn">{t(L('Your ratio is upside down: odds against are losing : winning, written x : 1.', 'Oranın ters: aleyhte oran kaybeden : kazanan olur ve x : 1 diye yazılır.'))}</div>}
      {diag === 'pct-scale' && <div className="ex-fb-note warn">{t(L('Your number is off by a factor of 100 — check percent vs decimal.', 'Sayın 100 kat farklı — yüzde ile ondalığı kontrol et.'))}</div>}
      {!ok && diceTotalOf(q) != null && <DiceGrid id={`practice:${diceTotalOf(q)}`} total={diceTotalOf(q)!} given={given} />}
      {steps && <div className="ex-fb-steps">
        <div className="small muted">{t(L('Solution steps', 'Çözüm adımları'))}</div>
        <ol>{q.solution.map((s, j) => <li key={j}><Markdown text={s} /></li>)}</ol>
      </div>}
      {steps && <div className="small"><b>{t(L('Why', 'Neden'))}:</b> <Markdown text={q.rationale} /></div>}
    </div>
  );
}


/** "Two fair dice … the total is **8**?" → 8 (the plain single-total question) */
function diceTotalOf(q: GQ): number | null {
  if (q.topic !== 'dice-sum') return null;
  const m = /the total is \*\*(\d+)\*\*\?/.exec(q.prompt) ?? /Toplamın \*\*(\d+)\*\* olma/.exec(q.prompt);
  return m ? Number(m[1]) : null;
}
