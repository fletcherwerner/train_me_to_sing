import type { ReactNode } from 'react';
import './kit.css';

/**
 * The actions of a focused screen, fixed at the bottom so they never scroll away (UR-22).
 * Put the primary first: on the phone it fills the width, on the laptop it sits on the right.
 * It respects the safe area. Screens that use it add `has-action-bar` to their main element.
 */
export function ActionBar({
  children,
  className,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}) {
  return (
    <div className={`action-bar${className ? ` ${className}` : ''}`} role="group" aria-label="Actions" {...rest}>
      <div className="action-bar__inner">{children}</div>
    </div>
  );
}
