import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Icon } from '../Icon';
import './kit.css';

/**
 * A list row: title, sub-line, trailing badge or chevron. The whole row is the tap target.
 * Without `to` it is a disabled (unavailable) row, which still says why in its trailing slot.
 */
export function ListRow({
  title,
  sub,
  trailing,
  to,
  state,
  disabled,
  next,
  className,
  ...rest
}: {
  title: ReactNode;
  sub?: ReactNode;
  trailing?: ReactNode;
  to?: LinkProps['to'];
  state?: unknown;
  disabled?: boolean;
  /** Highlight as the recommended next item. */
  next?: boolean;
  className?: string;
  'data-testid'?: string;
}) {
  const cls = `list-row${next ? ' list-row--next' : ''}${disabled ? ' list-row--disabled' : ''}${className ? ` ${className}` : ''}`;
  const inner = (
    <>
      <span className="list-row__main">
        <span className="list-row__title">{title}</span>
        {sub ? <span className="list-row__sub">{sub}</span> : null}
      </span>
      {trailing ? <span className="list-row__trailing">{trailing}</span> : null}
      {to && !disabled ? <Icon name="chevron" size={18} /> : null}
    </>
  );
  if (to && !disabled) {
    return (
      <Link to={to} state={state} className={cls} {...rest}>
        {inner}
      </Link>
    );
  }
  return (
    <div className={cls} aria-disabled={disabled ? 'true' : undefined} {...rest}>
      {inner}
    </div>
  );
}
