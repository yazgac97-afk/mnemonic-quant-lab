/** Opens an unfinished session where it stopped (requested from Home, Today or Results). */
import { useMemo } from 'react';
import { useAppState } from '../../core/store';
import { requestResume } from '../../core/resume';
import { QuestionRunner, type RunnerProps } from '../components/QuestionRunner';
import { Runner } from './optlab/Runner';
import { checkGQ, gAnswerText, TOPICS, TOPIC_BY_ID, type GQ, type GTopic } from '../../engines/gamble/questions';
import { varietyMaker } from '../../engines/gamble/plan';
import { ACCENT, rebuildGQ } from './gamble/rebuild';

export default function ResumeHost({ id }: { id: string }) {
  const rec = useAppState((s) => s.sessions.find((x) => x.id === id));
  // the record is read once: later writes (new answers) must not restart the runner
  const snap = useMemo(() => rec, []); // eslint-disable-line react-hooks/exhaustive-deps
  const exit = () => requestResume(null);
  const p = (snap?.resume?.props ?? {}) as Record<string, unknown>;
  const topics = (Array.isArray(p.topics) && p.topics.length ? p.topics : TOPICS.map((x) => x.id)) as GTopic[];
  const make = useMemo(() => varietyMaker(topics, 3), []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!snap?.resume) { exit(); return null; }
  if (snap.resume.kind === 'gamble') {
    const kind = p.kind === 'test' ? 'test' : 'practice';
    const name = (x: string): [string, string] => { const d = TOPIC_BY_ID[x as GTopic]; return d ? [d.en, d.tr] : [x, x]; };
    return <Runner<GQ> title={String(p.title ?? '')} make={make} count={typeof p.count === 'number' ? p.count : kind === 'test' ? 20 : undefined} timed={kind === 'test'} game={typeof p.game === 'string' ? p.game : kind} prefix="gamble" accent={ACCENT}
      check={checkGQ} answerOf={gAnswerText} topicName={name} resumeProps={p} resume={snap} rebuild={rebuildGQ} onExit={exit} />;
  }
  const props = p as unknown as Omit<RunnerProps, 'onExit'>;
  return <QuestionRunner {...props} resume={snap} onExit={exit} />;
}
