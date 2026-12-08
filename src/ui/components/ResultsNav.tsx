import { useLocation } from 'react-router-dom';
import { useAppStore } from '../../storage/store';
import { getAllLessons } from '../../content/registry';
import { nextLessonAfter } from '../../core/progress/next';
import type { Lesson } from '../../content/types';
import { ButtonLink } from './kit';

/** The lesson to offer after `currentId`, or null when there is none. Uses the same rule as the "Next" tag on Lessons. */
export function useNextLesson(
  currentId: string,
  range: { lowMidi: number; highMidi: number },
): Lesson | null {
  const progress = useAppStore((s) => s.progress);
  const imported = useAppStore((s) => s.importedLessons);
  void imported; // the catalog changes when songs are added or removed
  return nextLessonAfter(getAllLessons(), progress, currentId, range);
}

/** "Next lesson: title". The primary button after a lesson is passed. It replaces the entry, so Back still returns to the list. */
export function NextLessonLink({ lesson }: { lesson: Lesson }) {
  const { search } = useLocation();
  return (
    <ButtonLink
      variant="primary"
      data-testid="next-lesson"
      to={{ pathname: `/lesson/${lesson.id}`, search }}
      replace
    >
      Next lesson: {lesson.title}
    </ButtonLink>
  );
}

/** "Back to lessons": the Lessons tab, keeping the query string. Primary only when nothing else follows; otherwise a ghost button. */
export function BackToLessonsLink({ primary }: { primary?: boolean }) {
  const { search } = useLocation();
  return (
    <ButtonLink
      variant={primary ? 'primary' : 'ghost'}
      data-testid="back-to-lessons"
      to={{ pathname: '/lessons', search }}
    >
      Back to lessons
    </ButtonLink>
  );
}
