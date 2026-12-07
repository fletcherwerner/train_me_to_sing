import { useLayoutEffect, useRef, type ReactNode } from 'react';
import './kit.css';

/**
 * The actions of a focused screen, fixed at the bottom so they never scroll away (UR-22).
 * Put the primary first: on the phone it fills the width, on the laptop it sits on the right.
 * It respects the safe area. Screens that use it add `has-action-bar` to their main element,
 * which keeps as much room under the content as the bar is tall, so the bar never hides the end of the page.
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
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const bar = ref.current;
    const page = bar?.closest<HTMLElement>('.has-action-bar');
    if (!bar || !page || typeof ResizeObserver === 'undefined') return;
    const update = () => page.style.setProperty('--actionbar-space', `${bar.offsetHeight + 8}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => {
      observer.disconnect();
      page.style.removeProperty('--actionbar-space');
    };
  }, []);
  return (
    <div ref={ref} className={`action-bar${className ? ` ${className}` : ''}`} role="group" aria-label="Actions" {...rest}>
      <div className="action-bar__inner">{children}</div>
    </div>
  );
}
