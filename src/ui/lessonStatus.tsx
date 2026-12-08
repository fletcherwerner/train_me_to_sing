import { Badge, type BadgeStatus } from './components/kit/Badge';
import { isDue } from '../core/progress/review';
import { usesMastery } from '../content/mastery';
import type { Lesson } from '../content/types';
import type { fit } from '../core/exercise/fit';
import type { ProgressEntry as LessonProgress } from '../storage/schema';

const LEVEL_TEXT = { learn: 'Learn', practise: 'Practise', prove: 'Prove' } as const;

export type Fit = ReturnType<typeof fit> | null;

interface Status {
  kind: BadgeStatus;
  text: string;
  /** Passed lessons whose review is due also get a second badge. */
  reviewDue: boolean;
}

/** What to say about a lesson's progress. The wording is relied on by Today, Lessons and the tests. */
export function lessonStatus(lesson: Lesson, p: LessonProgress | undefined, today: string): Status {
  if (!p || p.attempts === 0) return { kind: 'new', text: 'Not started', reviewDue: false };
  // Best accuracy, not the notes-hit score. Older data has none: show the status without a percentage.
  const acc = p.bestAccuracy === undefined ? null : `${Math.round(p.bestAccuracy * 100)}%`;
  if (p.passed) {
    return { kind: 'passed', text: `Passed${acc ? ` · ${acc}` : ''}`, reviewDue: isDue(p.review, today) };
  }
  if (usesMastery(lesson) && p.proofs.length > 0) {
    return {
      kind: 'progress',
      text: `Passed once${acc ? ` · ${acc}` : ''} — come back tomorrow in a new key`,
      reviewDue: false,
    };
  }
  // Lessons with levels show the level reached.
  const levelText = lesson.levels ? `${LEVEL_TEXT[p.level ?? 'learn']} · ` : '';
  return { kind: 'progress', text: `${levelText}${acc ? `Best ${acc}` : 'Started'}`, reviewDue: false };
}

/** The status of one lesson as badges (icon + word). Unavailable lessons say why (UR-19). */
export function LessonStatusBadges({
  lesson,
  fitResult,
  progress,
  today,
}: {
  lesson: Lesson;
  fitResult: Fit;
  progress: LessonProgress | undefined;
  today: string;
}) {
  const testId = `status-${lesson.id}`;
  if (fitResult == null) {
    return (
      <Badge status="unavailable" data-testid={testId}>
        Find your range first
      </Badge>
    );
  }
  if (!fitResult.ok) {
    return (
      <Badge status="unavailable" data-testid={testId}>
        Doesn&apos;t fit: needs {fitResult.neededSemitones} semitones; your range is {fitResult.haveSemitones}
      </Badge>
    );
  }
  const st = lessonStatus(lesson, progress, today);
  return (
    <span className="status" data-testid={testId}>
      <Badge status={st.kind}>{st.text}</Badge>
      {st.reviewDue ? <Badge status="due">Review due</Badge> : null}
    </span>
  );
}
