import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';

export interface LeaveGuard {
  /** True while "Leave the competition?" is showing. */
  asking: boolean;
  /** For the back link: asks instead of leaving when there is something to lose. */
  onBack(e: MouseEvent): void;
  stay(): void;
  leave(): void;
}

/**
 * Confirms before the screen is left while `active`. HashRouter cannot block navigation, so the browser's Back
 * is caught with a second history entry for the same address: Back lands on the first one and the screen stays.
 */
export function useLeaveGuard(active: boolean, goHome: () => void): LeaveGuard {
  const [asking, setAsking] = useState(false);
  const activeRef = useRef(active);
  activeRef.current = active;
  const pushedRef = useRef(false);

  const push = useCallback(() => {
    window.history.pushState(window.history.state, '', window.location.href);
    pushedRef.current = true;
  }, []);

  useEffect(() => {
    if (active && !pushedRef.current) push();
  }, [active, push]);

  useEffect(() => {
    const onPop = () => {
      if (!pushedRef.current) return;
      pushedRef.current = false;
      if (activeRef.current) {
        push();
        setAsking(true);
      } else {
        // Nothing to lose any more (a new competition): carry on back.
        window.history.back();
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [push]);

  return {
    asking,
    onBack(e) {
      if (!activeRef.current) return;
      e.preventDefault();
      setAsking(true);
    },
    stay: () => setAsking(false),
    leave() {
      pushedRef.current = false;
      setAsking(false);
      goHome();
    },
  };
}
