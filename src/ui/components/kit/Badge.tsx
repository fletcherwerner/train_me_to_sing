import type { ReactNode } from 'react';
import { Icon, type IconName } from '../Icon';
import './kit.css';

export type BadgeStatus = 'passed' | 'progress' | 'due' | 'new' | 'unavailable' | 'next';

/** The icon each status carries. Colour is never the only signal (UR-24): there is always an icon and a word. */
export const BADGE_ICONS: Record<BadgeStatus, IconName> = {
  passed: 'check',
  progress: 'play',
  due: 'replay',
  new: 'chevron',
  unavailable: 'lock',
  next: 'play',
};

/** Status badge: icon + word. `children` is the word (for example "Passed · 92%" or "Practise · Best 80%"). */
export function Badge({
  status,
  children,
  className,
  ...rest
}: {
  status: BadgeStatus;
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}) {
  return (
    <span className={`badge badge--${status}${className ? ` ${className}` : ''}`} {...rest}>
      <Icon name={BADGE_ICONS[status]} size={14} />
      <span>{children}</span>
    </span>
  );
}
