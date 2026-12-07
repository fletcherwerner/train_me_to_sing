import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppStore } from '../../storage/store';
import { todayString } from '../../storage/today';
import { nextLesson } from '../../core/progress/next';
import { getAllLessons } from '../../content/registry';
import { fit } from '../../core/exercise/fit';
import type { Lesson } from '../../content/types';
import { Badge, Button, ButtonLink, ConfirmDialog, Icon, ListRow, ProgressBar } from '../components/kit';
import { LessonStatusBadges, type Fit } from '../lessonStatus';
import './Lessons.css';

const STAGE_NAMES: Record<number, string> = {
  1: 'Stage 1 — Note matching',
  2: 'Stage 2 — Scales',
  3: 'Stage 3 — Songs',
};

type Item = { lesson: Lesson; fitResult: Fit };

/** Stage 1 is shown in its units; other stages are one group. */
function groupsOf(items: Item[]): { key: string; unit: Lesson['unit'] | null; items: Item[] }[] {
  const out: { key: string; unit: Lesson['unit'] | null; items: Item[] }[] = [];
  for (const it of items) {
    const unit = it.lesson.unit ?? null;
    const key = unit?.id ?? 'all';
    const last = out[out.length - 1];
    if (last && last.key === key) last.items.push(it);
    else out.push({ key, unit, items: [it] });
  }
  return out;
}

/** Units the student opened or closed by hand. Kept for the session (not stored). */
const unitToggles = new Map<string, boolean>();

export function Lessons() {
  const range = useAppStore((s) => s.range);
  const progress = useAppStore((s) => s.progress);
  const removeImportedLesson = useAppStore((s) => s.removeImportedLesson);
  const importedRaw = useAppStore((s) => s.importedLessons);
  void importedRaw; // subscribe so the list refreshes when songs are added or removed
  const { search } = useLocation();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [, bump] = useState(0);
  const today = todayString();

  // Without a range nothing can be fitted yet: every lesson waits for the range test (or a loaded profile).
  const all: Item[] = getAllLessons().map((lesson) => ({ lesson, fitResult: range ? fit(lesson.exercise, range) : null }));
  const lessons = all.filter((l) => l.lesson.source !== 'imported');
  const mySongs = all.filter((l) => l.lesson.source === 'imported');
  const stages = [...new Set(lessons.map((l) => l.lesson.stage))];
  // The same rule as "Next lesson" on the results screen (UR-20).
  const recommendedId = range
    ? (nextLesson(
        lessons.map((l) => l.lesson),
        progress,
        range,
      )?.id ?? null)
    : null;
  const passed = (id: string) => progress[id]?.passed === true;

  const row = ({ lesson, fitResult }: Item, extra?: { next?: boolean }) => {
    const noteCount = lesson.kind === 'match' ? (lesson.matchTargets?.length ?? 0) : lesson.exercise.notes.length;
    const isNext = lesson.id === recommendedId;
    return (
      <ListRow
        key={lesson.id}
        data-testid={`lesson-${lesson.id}`}
        title={
          <>
            {lesson.title}
            {isNext || extra?.next ? (
              <span className="lessons__next" data-testid="next-tag">
                <Badge status="next">Next</Badge>
              </span>
            ) : null}
          </>
        }
        sub={`${noteCount} ${lesson.kind === 'match' ? 'targets' : 'notes'}`}
        trailing={<LessonStatusBadges lesson={lesson} fitResult={fitResult} progress={progress[lesson.id]} today={today} />}
        to={fitResult?.ok ? { pathname: `/lesson/${lesson.id}`, search } : undefined}
        disabled={!fitResult?.ok}
        next={isNext}
      />
    );
  };

  return (
    <div className="stack lessons">
      <h1>Lessons</h1>
      {stages.map((stage) => {
        const inStage = lessons.filter((l) => l.lesson.stage === stage);
        const passedCount = inStage.filter((l) => passed(l.lesson.id)).length;
        return (
          <section key={stage} className="lessons__stage" aria-label={STAGE_NAMES[stage]}>
            <h2>{STAGE_NAMES[stage]}</h2>
            <p className="lessons__count" data-testid={`stage-${stage}-count`}>
              {passedCount} of {inStage.length} passed
              <ProgressBar value={passedCount} max={inStage.length} />
            </p>
            {stage === 2 ? (
              <p className="lessons__info" data-testid="stage-2-note">
                <Icon name="info" size={18} />
                <span>
                  Stricter than Stage 1: tighter pitch, longer holds and tighter timing. Calibrate timing first.{' '}
                  <ButtonLink variant="ghost" to={{ pathname: '/settings/calibrate', search }} className="lessons__inline-link">
                    Calibrate timing
                  </ButtonLink>
                </span>
              </p>
            ) : null}
            {groupsOf(inStage).map((group) => {
              const groupPassed = group.items.filter((l) => passed(l.lesson.id)).length;
              if (!group.unit) {
                return (
                  <ul key={group.key} className="lessons__list">
                    {group.items.map((it) => (
                      <li key={it.lesson.id}>{row(it)}</li>
                    ))}
                  </ul>
                );
              }
              const unitId = group.unit.id;
              const holdsNext = group.items.some((l) => l.lesson.id === recommendedId);
              const open = unitToggles.get(unitId) ?? holdsNext;
              return (
                <div key={group.key} className="unit" data-testid={`unit-${unitId}`}>
                  <button
                    type="button"
                    className="unit__toggle"
                    aria-expanded={open}
                    aria-controls={`unit-body-${unitId}`}
                    data-testid={`unit-toggle-${unitId}`}
                    onClick={() => {
                      unitToggles.set(unitId, !open);
                      bump((n) => n + 1);
                    }}
                  >
                    <span className="unit__name">
                      Unit {unitId} — {group.unit.title}
                    </span>
                    <span className="unit__meta">
                      <span data-testid={`unit-${unitId}-count`} className="lessons__count">
                        {groupPassed} of {group.items.length} passed
                        <ProgressBar value={groupPassed} max={group.items.length} />
                      </span>
                      <span className={`unit__chevron${open ? ' unit__chevron--open' : ''}`}>
                        <Icon name="chevron" size={18} />
                      </span>
                    </span>
                  </button>
                  <ul id={`unit-body-${unitId}`} className="lessons__list" hidden={!open}>
                    {group.items.map((it) => (
                      <li key={it.lesson.id}>{row(it)}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        );
      })}

      <section className="lessons__stage" aria-label="My songs" data-testid="my-songs-section">
        <h2>My songs</h2>
        {mySongs.length > 0 ? (
          <ul className="lessons__list" data-testid="my-songs">
            {mySongs.map((it) => (
              <li key={it.lesson.id} className="lessons__song">
                {row(it)}
                <Button
                  variant="danger"
                  className="lessons__delete"
                  onClick={() => setConfirmId(it.lesson.id)}
                  aria-label={`Delete ${it.lesson.title}`}
                  data-testid={`delete-${it.lesson.id}`}
                >
                  Delete
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
        <p>
          <ButtonLink to={{ pathname: '/import', search }} icon="lessons" data-testid="import-midi-link">
            Add a song from a MIDI file
          </ButtonLink>
        </p>
      </section>

      {confirmId ? (
        <ConfirmDialog
          title="Delete this song?"
          text={<p>Delete “{getAllLessons().find((l) => l.id === confirmId)?.title ?? confirmId}” and its progress?</p>}
          confirmLabel="Delete"
          danger
          testId={`confirm-${confirmId}`}
          confirmTestId={`confirm-delete-${confirmId}`}
          onCancel={() => setConfirmId(null)}
          onConfirm={() => {
            removeImportedLesson(confirmId);
            setConfirmId(null);
          }}
        />
      ) : null}
    </div>
  );
}
