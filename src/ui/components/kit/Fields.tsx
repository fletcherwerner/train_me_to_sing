import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import './kit.css';

/** A visible label above a native input, with a 44 px target and a focus ring. */
export function TextField({
  label,
  hint,
  className,
  ...rest
}: { label: ReactNode; hint?: ReactNode } & Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> & { className?: string }) {
  const id = useId();
  return (
    <div className={`field${className ? ` ${className}` : ''}`}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <input id={id} className="field__input" aria-describedby={hint ? `${id}-hint` : undefined} {...rest} />
      {hint ? (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** A native select, styled. */
export function Select({
  label,
  children,
  className,
  ...rest
}: { label: ReactNode; children: ReactNode } & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> & { className?: string }) {
  const id = useId();
  return (
    <div className={`field${className ? ` ${className}` : ''}`}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="field__input field__select" {...rest}>
        {children}
      </select>
    </div>
  );
}

export interface RadioOption<T extends string> {
  value: T;
  label: ReactNode;
}

/** A group of native radios, each a 44 px row. */
export function RadioGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: ReactNode;
  name: string;
  value: T;
  options: RadioOption<T>[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="radio-group">
      <legend className="field__label">{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className="radio-group__option">
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** A native range input with a visible label, a 44 px track and a large thumb. */
export function Slider({
  label,
  output,
  className,
  ...rest
}: { label: ReactNode; output?: ReactNode } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> & { className?: string }) {
  const id = useId();
  return (
    <div className={`field${className ? ` ${className}` : ''}`}>
      <label className="field__label" htmlFor={id}>
        {label}
        {output !== undefined ? <span className="field__output"> {output}</span> : null}
      </label>
      <input id={id} type="range" className="slider" {...rest} />
    </div>
  );
}
