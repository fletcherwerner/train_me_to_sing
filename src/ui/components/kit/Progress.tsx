import type { ReactNode } from 'react';
import './kit.css';

/**
 * A ring that fills as `value` approaches `max`. The fill animates when the value changes
 * (not under reduced motion: the tokens collapse the duration).
 */
export function ProgressRing({
  value,
  max,
  size = 96,
  tone = 'primary',
  children,
  className,
}: {
  value: number;
  max: number;
  size?: number;
  tone?: 'primary' | 'hit';
  /** Text in the middle. Decorative: the count is written next to the ring. */
  children?: ReactNode;
  className?: string;
}) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const shown = max > 0 ? Math.min(value, max) : 0;
  return (
    <span className={`ring ring--${tone}${className ? ` ${className}` : ''}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 44 44">
        <circle className="ring__track" cx="22" cy="22" r={r} fill="none" strokeWidth="5" />
        <circle
          className="ring__fill"
          cx="22"
          cy="22"
          r={r}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${max > 0 ? (shown / max) * circ : 0} ${circ}`}
          transform="rotate(-90 22 22)"
        />
      </svg>
      {children !== undefined ? <span className="ring__label">{children}</span> : null}
    </span>
  );
}

/** A thin bar for "3 of 7 passed". Decorative by default: the count is written next to it. Pass `label` to name it. */
export function ProgressBar({ value, max, label }: { value: number; max: number; label?: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <span
      className="progress-bar"
      {...(label
        ? { role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': value }
        : { 'aria-hidden': true })}
    >
      <span className="progress-bar__fill" style={{ width: `${pct}%` }} />
    </span>
  );
}
