import { useEffect, useState } from 'react';
import { Icon } from '../Icon';
import './kit.css';

/**
 * A short confirmation ("Progress exported"). Announced politely; it hides itself after a few seconds
 * and the message stays in the live region for screen readers.
 */
export function Toast({
  message,
  seq = 0,
  ms = 4000,
  ...rest
}: {
  message: string | null;
  /** Change it to show the same message again. */
  seq?: number;
  ms?: number;
  'data-testid'?: string;
}) {
  const [shown, setShown] = useState<string | null>(message);
  useEffect(() => {
    setShown(message);
    if (!message || ms <= 0) return;
    const t = window.setTimeout(() => setShown(null), ms);
    return () => window.clearTimeout(t);
  }, [message, seq, ms]);
  return (
    <div className="toast-region" role="status" aria-live="polite" {...rest}>
      {shown ? (
        <p className="toast">
          <Icon name="check" size={16} />
          <span>{shown}</span>
        </p>
      ) : null}
    </div>
  );
}
