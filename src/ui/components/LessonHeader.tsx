import type { MouseEvent, ReactNode } from 'react';
import { BackLink } from './BackLink';

/** "‹ Lessons" at the left, title centred, on one row. The link keeps the query string (?sim=...). */
export function LessonHeader({
  title,
  right,
  onBack,
}: {
  title: string;
  right?: ReactNode;
  /** Runs when the back link is tapped; may stop it with preventDefault (the competition's confirm). */
  onBack?: (e: MouseEvent) => void;
}) {
  return (
    <header className="page-header lesson-header">
      <BackLink onClick={onBack} />
      {right ? (
        <div className="lesson-titleblock">
          <h1 className="lesson-title">{title}</h1>
          {right}
        </div>
      ) : (
        <h1 className="lesson-title">{title}</h1>
      )}
      <span />
    </header>
  );
}
