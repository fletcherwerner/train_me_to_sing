import { Icon } from '../Icon';
import './kit.css';

export interface Segment<T extends string> {
  id: T;
  label: string;
}

/**
 * A step indicator such as I do / We do / You do. The current one is filled; finished ones carry a tick.
 * It shows where you are; it is not a set of buttons (the lesson moves through its own actions).
 */
export function SegmentedControl<T extends string>({
  segments,
  current,
  label,
}: {
  segments: Segment<T>[];
  current: T;
  label: string;
}) {
  const at = segments.findIndex((s) => s.id === current);
  return (
    <ol className="seg" aria-label={label}>
      {segments.map((s, i) => {
        const state = i === at ? 'current' : i < at ? 'done' : 'later';
        return (
          <li key={s.id} className={`seg__item seg__item--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            {state === 'done' ? <Icon name="check" size={14} /> : null}
            <span className="seg__label">{s.label}</span>
            {state === 'done' ? <span className="visually-hidden"> (done)</span> : null}
          </li>
        );
      })}
    </ol>
  );
}
