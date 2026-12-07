import { useAppStore } from '../../storage/store';

/** 0..1 as a whole percent, "87%". */
export const pct = (x: number): string => `${Math.round(x * 100)}%`;

/** The stored best accuracy for a lesson, or undefined when none yet. */
export function storedBestAccuracy(lessonId: string): number | undefined {
  return useAppStore.getState().progress[lessonId]?.bestAccuracy;
}

/** "Best accuracy: 82%" or "No best yet". Reads the store, so it updates after each saved attempt. */
export function BestAccuracyLine({ lessonId }: { lessonId: string }) {
  const best = useAppStore((s) => s.progress[lessonId]?.bestAccuracy);
  return (
    <p className="lesson-best" data-testid="best-accuracy">
      {best === undefined ? 'No best yet' : `Best accuracy: ${pct(best)}`}
    </p>
  );
}

/**
 * The results lines. `prevBest` is the stored best from before this attempt was saved.
 * Line one is the accuracy on its own. Line two is "Your best so far", with "New best!" and what it beat only when a
 * passed run set it (R4: a best is never a celebration beside "Not yet").
 */
export function AccuracyResultLine({
  accuracy,
  prevBest,
  passed,
}: {
  accuracy: number;
  prevBest: number | undefined;
  passed: boolean;
}) {
  // Compare the rounded values the student sees, so "87%" never reads as not beating "87%".
  const notBeaten = prevBest !== undefined && Math.round(accuracy * 100) <= Math.round(prevBest * 100);
  const best = notBeaten ? (prevBest ?? 0) : accuracy;
  return (
    <div className="lesson-accuracy" data-testid="results-accuracy">
      <p className="lesson-accuracy__main">Accuracy {pct(accuracy)}</p>
      <p className="lesson-accuracy__best">
        <span data-testid="best-accuracy">Your best so far: {pct(best)}</span>
        {passed && !notBeaten ? (
          <>
            {' '}
            <strong className="lesson-accuracy__new">New best!</strong>
            {prevBest !== undefined ? ` (was ${pct(prevBest)})` : ''}
          </>
        ) : null}
      </p>
    </div>
  );
}
