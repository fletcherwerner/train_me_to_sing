import { useEffect, useState } from 'react';
import { WEEKLY_GOAL_DAYS, weekSummary } from '../../core/insights/activity';
import { EMPTY_HISTORY } from '../../core/insights/types';
import { useAppStore } from '../../storage/store';
import { WeekRing } from './WeekRing';
import './WeekRing.css';

/**
 * On a passed result: when this run made its day an active day, the week ring fills by that day.
 * Under reduced motion the motion tokens are 0, so it is simply full.
 */
export function WeekRingFill({ date }: { date: string }) {
  const history = useAppStore((s) => s.history) ?? EMPTY_HISTORY;
  // The finished run is already logged: it made the day active when it is the day's only run.
  const firstToday = history.runs.filter((r) => r.date === date).length === 1;
  const count = weekSummary(history, date).count;
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    // One frame with yesterday's fill, so the change animates.
    const frame = requestAnimationFrame(() => setFilled(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  if (!firstToday) return null;
  return (
    <p className="week-fill" data-testid="results-week-ring">
      <WeekRing count={filled ? count : count - 1} size={48} />
      <span>
        {count} of {WEEKLY_GOAL_DAYS} days this week
      </span>
    </p>
  );
}
