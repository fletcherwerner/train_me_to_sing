import './kit.css';

/** The value after pressing − or +, kept inside min..max. */
export function clampStep(value: number, delta: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value + delta));
}

/** − value +. The buttons are 44 px and disable at the limits. */
export function Stepper({
  value,
  min,
  max,
  onChange,
  label,
  decreaseLabel = 'Fewer',
  increaseLabel = 'More',
  testIdPrefix,
  valueTestId,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  label: string;
  decreaseLabel?: string;
  increaseLabel?: string;
  testIdPrefix?: string;
  /** An explicit test id for the value (overrides the prefix one). */
  valueTestId?: string;
}) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button
        type="button"
        className="stepper__btn"
        aria-label={decreaseLabel}
        disabled={value <= min}
        onClick={() => onChange(clampStep(value, -1, min, max))}
        data-testid={testIdPrefix ? `${testIdPrefix}-minus` : undefined}
      >
        <span aria-hidden="true">−</span>
      </button>
      <output className="stepper__value" aria-live="polite" data-testid={valueTestId ?? (testIdPrefix ? `${testIdPrefix}-value` : undefined)}>
        {value}
      </output>
      <button
        type="button"
        className="stepper__btn"
        aria-label={increaseLabel}
        disabled={value >= max}
        onClick={() => onChange(clampStep(value, 1, min, max))}
        data-testid={testIdPrefix ? `${testIdPrefix}-plus` : undefined}
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}
