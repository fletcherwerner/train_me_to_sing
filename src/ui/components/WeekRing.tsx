import { WEEKLY_GOAL_DAYS } from '../../core/insights/activity';
import { Icon } from './Icon';
import { ProgressRing } from './kit/Progress';

/** A ring that fills a quarter for each active day this week and is full, with a tick, at the goal. Decorative: the count is written next to it. */
export function WeekRing({ count, size = 96 }: { count: number; size?: number }) {
  const met = count >= WEEKLY_GOAL_DAYS;
  return (
    <ProgressRing value={count} max={WEEKLY_GOAL_DAYS} size={size} tone={met ? 'hit' : 'primary'} className={`week-ring${met ? ' week-ring--met' : ''}`}>
      {met ? <Icon name="check" size={Math.round(size * 0.4)} /> : <span className="week-ring__count">{count}</span>}
    </ProgressRing>
  );
}
