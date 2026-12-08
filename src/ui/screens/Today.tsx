import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppStore } from '../../storage/store';
import { todayString } from '../../storage/today';
import { hasPassedMicCheck } from '../../storage/micCheck';
import { dueReviews } from '../../core/progress/review';
import { nextLesson } from '../../core/progress/next';
import { describePlan, planToday } from '../../core/session/practicePlan';
import { midiToName } from '../../core/music/notes';
import { getAllLessons } from '../../content/registry';
import { fit } from '../../core/exercise/fit';
import { useProfileStatus } from '../../storage/profiles';
import {
  dismissFileUnreadableNotice,
  dismissStage1Notice,
  FILE_UNREADABLE_TEXT,
  STAGE1_NOTICE_TEXT,
  useNotices,
} from '../../storage/notices';
import { WEEKLY_GOAL_DAYS, weekSummary } from '../../core/insights/activity';
import { EMPTY_HISTORY } from '../../core/insights/types';
import { WeekRing } from '../components/WeekRing';
import { Button, ButtonLink, Card, EmptyState, Icon, ListRow } from '../components/kit';
import { LessonStatusBadges } from '../lessonStatus';
import '../components/WeekRing.css';
import './Today.css';

export function Today() {
  const range = useAppStore((s) => s.range);
  const progress = useAppStore((s) => s.progress);
  const history = useAppStore((s) => s.history) ?? EMPTY_HISTORY;
  const importedRaw = useAppStore((s) => s.importedLessons);
  void importedRaw; // the catalog changes when songs are added or removed
  const profileName = useProfileStatus((s) => s.activeName);
  const stage1Notice = useNotices((s) => s.stage1Rebuilt);
  const fileNotice = useNotices((s) => s.fileUnreadable);
  const { search } = useLocation();
  const today = todayString();
  const weekCount = useMemo(() => weekSummary(history, today).count, [history, today]);

  const all = getAllLessons().map((lesson) => ({ lesson, fitResult: range ? fit(lesson.exercise, range) : null }));
  const builtin = all.filter((l) => l.lesson.source !== 'imported');
  const plan = useMemo(
    () =>
      range
        ? planToday(
            builtin.filter((l) => l.fitResult?.ok).map((l) => l.lesson),
            progress,
            today,
            Math.random,
          )
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [range, progress, today],
  );
  const titleOf = (id: string) => all.find((l) => l.lesson.id === id)?.lesson.title ?? id;
  const pitchPart = plan.find((p) => p.kind === 'pitch');
  // The same rule as "Next lesson" on the results screen (UR-20).
  const next = range
    ? nextLesson(
        builtin.map((l) => l.lesson),
        progress,
        range,
      )
    : null;
  const due = range ? dueReviews(progress, today).slice(0, 3) : [];
  // No next lesson can also mean the unpassed ones do not fit this voice: that is not "every lesson passed".
  const allPassed = builtin.every((l) => progress[l.lesson.id]?.passed === true);
  const showMicHint = range !== null && !hasPassedMicCheck();

  return (
    <div className="stack today">
      <h1>Today</h1>
      <p className="today__greeting">
        {profileName ? (
          <>
            Hello, <strong>{profileName}</strong>.{' '}
          </>
        ) : null}
        {range ? 'Ready to sing a little?' : 'Welcome.'}
      </p>

      {stage1Notice ? (
        <div className="today__notice" data-testid="stage1-notice" role="status">
          <p>{STAGE1_NOTICE_TEXT}</p>
          <Button onClick={dismissStage1Notice} data-testid="stage1-notice-dismiss">
            OK
          </Button>
        </div>
      ) : null}
      {fileNotice ? (
        <div className="today__notice" data-testid="file-unreadable-notice" role="status">
          <p>{FILE_UNREADABLE_TEXT}</p>
          <Button onClick={dismissFileUnreadableNotice} data-testid="file-unreadable-dismiss">
            OK
          </Button>
        </div>
      ) : null}

      {!range ? (
        <Card data-testid="setup-card" className="today__setup">
          <EmptyState
            icon="mic"
            action={
              <div className="today__setup-actions">
                <ButtonLink variant="primary" size="lg" to={{ pathname: '/range', search }}>
                  Find my range
                </ButtonLink>
                <ButtonLink to={{ pathname: '/settings', search }}>Load a profile</ButtonLink>
              </div>
            }
          >
            Train Me To Sing teaches you to find a note and hold it, one short lesson at a time. First, find your vocal range so
            every lesson fits your voice. It takes about a minute.
          </EmptyState>
        </Card>
      ) : null}

      {range ? (
        <>
          <div className="today__top">
            <Link
              to={{ pathname: '/progress', search }}
              className="today__week"
              data-testid="home-week-ring"
              aria-label={`${weekCount} of ${WEEKLY_GOAL_DAYS} days this week`}
            >
              <WeekRing count={weekCount} size={56} />
              <span>
                {weekCount} of {WEEKLY_GOAL_DAYS} days this week
              </span>
            </Link>
            <p className="today__range muted" data-testid="home-range">
              Your range:{' '}
              <strong>
                {midiToName(range.lowMidi)} – {midiToName(range.highMidi)}
              </strong>
            </p>
          </div>

          {next ? (
            <Card className="today__continue" data-testid="continue-card" tone="accent">
              <p className="today__eyebrow">Continue</p>
              <h2 className="today__lesson">{next.title}</h2>
              <p className="today__goal">{next.goal}</p>
              <p>
                <LessonStatusBadges lesson={next} fitResult={fit(next.exercise, range)} progress={progress[next.id]} today={today} />
              </p>
              <ButtonLink
                variant="primary"
                size="lg"
                to={{ pathname: `/lesson/${next.id}`, search }}
                className="today__cta"
                icon="play"
                data-testid="continue-lesson"
              >
                Continue
              </ButtonLink>
            </Card>
          ) : (
            <Card
              className="today__continue"
              data-testid="continue-card"
              title={allPassed ? 'Every lesson passed' : 'Every lesson that fits your range is passed'}
            >
              <p>
                {allPassed
                  ? 'Nice work. Review any lesson, or practise freely.'
                  : 'The others need more notes than your range has now. Review a lesson, or redo the range test as your voice grows.'}
              </p>
              <p className="row-wrap">
                <ButtonLink to={{ pathname: '/lessons', search }} data-testid="continue-review">
                  Review a lesson
                </ButtonLink>
                {allPassed ? null : (
                  <ButtonLink to={{ pathname: '/range', search }} data-testid="continue-range">
                    Redo range test
                  </ButtonLink>
                )}
              </p>
            </Card>
          )}

          <Card title="Today’s practice" data-testid="practice-card">
            <p data-testid="practice-summary">{describePlan(plan, titleOf)}</p>
            {pitchPart ? <p>Pitch finding: {titleOf((pitchPart as { lessonId: string }).lessonId)}</p> : null}
            <p className="muted">About 12–15 minutes.</p>
            <ButtonLink
              variant={next ? 'secondary' : 'primary'}
              size={next ? 'md' : 'lg'}
              to={{ pathname: '/practice', search }}
              data-testid="start-practice"
            >
              Start today&apos;s practice
            </ButtonLink>
          </Card>

          {due.length > 0 ? (
            <section aria-labelledby="today-reviews" data-testid="reviews-due">
              <h2 id="today-reviews" className="today__h2">
                Reviews due
              </h2>
              <ul className="today__list">
                {due.map((d) => {
                  const l = all.find((x) => x.lesson.id === d.lessonId)?.lesson;
                  if (!l) return null;
                  const f = fit(l.exercise, range);
                  return (
                    <li key={d.lessonId}>
                      <ListRow
                        title={l.title}
                        trailing={<LessonStatusBadges lesson={l} fitResult={f} progress={progress[l.id]} today={today} />}
                        to={f.ok ? { pathname: `/lesson/${l.id}`, search } : undefined}
                        disabled={!f.ok}
                        data-testid={`review-${l.id}`}
                      />
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}

      <section aria-labelledby="home-fun-heading">
        <h2 id="home-fun-heading" className="today__h2">
          Just for fun
        </h2>
        <Card to={{ pathname: '/fun/competition', search }} data-testid="home-fun-competition">
          <strong>Competition</strong>
          <p className="muted">Who can sing do–re–mi best? Pass the phone around.</p>
        </Card>
      </section>

      {showMicHint ? (
        <p className="today__mic" data-testid="mic-hint">
          <Icon name="mic" size={18} />
          <Link to={{ pathname: '/mic-check', search }} data-testid="home-mic-check" className="today__mic-link">
            Check your mic
          </Link>
          <span className="muted"> to see that we can hear you.</span>
        </p>
      ) : null}
      {profileName ? (
        <p>
          <Link to={{ pathname: '/settings', search }} className="today__profile" data-testid="home-profile">
            Profile: <strong>{profileName}</strong>
          </Link>
        </p>
      ) : null}
    </div>
  );
}
