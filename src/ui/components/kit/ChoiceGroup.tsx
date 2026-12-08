import { useId, useRef, type HTMLAttributes, type KeyboardEvent } from 'react';
import { Icon } from '../Icon';
import './kit.css';

export interface Choice<T extends string> {
  value: T;
  label: string;
  testId?: string;
}

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * Pick one of a few options laid side by side. A radio group: Tab reaches the checked option and the arrow keys move
 * the choice. `onSelect` also fires when the checked option is chosen again, so a choice can be heard twice.
 * Other attributes go on the radio group itself.
 */
export function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onSelect,
  className,
  ...rest
}: {
  label: string;
  options: Choice<T>[];
  value: T;
  onSelect: (v: T) => void;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'className'>) {
  const labelId = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent, at: number) => {
    const step = STEP[e.key];
    // Alt+Left is the browser's Back, so keys with a modifier are left alone.
    if (step === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const next = (at + step + options.length) % options.length;
    buttons.current[next]?.focus();
    onSelect(options[next].value);
  };

  return (
    <div className={`choice${className ? ` ${className}` : ''}`}>
      <span className="choice__label" id={labelId}>
        {label}
      </span>
      <div {...rest} className="choice__options" role="radiogroup" aria-labelledby={labelId}>
        {options.map((o, i) => {
          const checked = o.value === value;
          return (
            <button
              key={o.value}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              className={`choice__option${checked ? ' choice__option--selected' : ''}`}
              data-testid={o.testId}
              // Safari does not focus a tapped button by itself; the arrow keys start from the one tapped.
              onClick={(e) => {
                e.currentTarget.focus();
                onSelect(o.value);
              }}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <span className="choice__mark">
                <Icon name="check" size={14} />
              </span>
              <span>{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
