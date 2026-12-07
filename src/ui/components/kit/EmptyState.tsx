import type { ReactNode } from 'react';
import { Icon, type IconName } from '../Icon';
import './kit.css';

/** An icon, one line, and an optional action. Always padded; never repeats its card's heading. */
export function EmptyState({
  icon = 'info',
  children,
  action,
  ...rest
}: {
  icon?: IconName;
  children: ReactNode;
  action?: ReactNode;
  'data-testid'?: string;
}) {
  return (
    <div className="empty-state" {...rest}>
      <span className="empty-state__icon">
        <Icon name={icon} size={28} />
      </span>
      <p className="empty-state__text">{children}</p>
      {action}
    </div>
  );
}
