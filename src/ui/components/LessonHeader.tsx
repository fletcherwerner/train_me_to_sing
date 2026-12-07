import type { MouseEvent, ReactNode } from 'react';
import { ScreenHeader } from './kit/ScreenHeader';

/** The header of a lesson-like screen: back on the left, the title centred. A thin wrapper on ScreenHeader. */
export function LessonHeader({
  title,
  right,
  onBack,
  parent = '/lessons',
}: {
  title: string;
  /** Something that belongs with the title (the best-accuracy line moved into the screen body, so this is rarely used). */
  right?: ReactNode;
  /** Runs when the back link is tapped; may stop it with preventDefault (the competition's confirm). */
  onBack?: (e: MouseEvent) => void;
  parent?: '/' | '/lessons' | '/settings';
}) {
  return <ScreenHeader title={title} onBack={onBack} parent={parent} below={right} />;
}
