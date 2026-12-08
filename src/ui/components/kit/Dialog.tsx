import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from './Button';
import './kit.css';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Where focus goes by itself: the first control that does not destroy anything. */
const safeControl = (dialog: HTMLElement | null): HTMLElement | null =>
  Array.from(dialog?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).find((el) => !el.classList.contains('btn--danger')) ??
  null;

/**
 * A modal dialog: title, text, buttons. Focus is trapped inside while it is open, Esc closes it,
 * and focus returns to what had it before. Replaces `window.confirm` and the competition's leave confirmation.
 */
export function Dialog({
  title,
  children,
  actions,
  footer,
  onClose,
  role = 'alertdialog',
  'data-testid': testId,
}: {
  title: string;
  children?: ReactNode;
  /** The buttons. The first one that is not destructive gets focus when the dialog opens. */
  actions: ReactNode;
  /** A further, destructive choice, set apart after the buttons. */
  footer?: ReactNode;
  onClose: () => void;
  role?: 'dialog' | 'alertdialog';
  'data-testid'?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const returnTo = useRef<Element | null>(null);

  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    returnTo.current = document.activeElement;
    safeControl(ref.current)?.focus();
    // Focus that lands outside (a click, a script) is pulled back in: the dialog is modal.
    const pullBack = (e: FocusEvent) => {
      if (ref.current && e.target instanceof Node && !ref.current.contains(e.target)) safeControl(ref.current)?.focus();
    };
    // On the document, not the dialog: a click on its text or the backdrop leaves focus on the body.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = Array.from(ref.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !ref.current?.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !ref.current?.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('focusin', pullBack);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('focusin', pullBack);
      document.removeEventListener('keydown', onKeyDown);
      if (returnTo.current instanceof HTMLElement) returnTo.current.focus();
    };
  }, []);

  return (
    <div className="dialog-scrim">
      <div ref={ref} className="dialog" role={role} aria-modal="true" aria-labelledby={titleId} data-testid={testId}>
        <h2 className="dialog__title" id={titleId}>
          {title}
        </h2>
        <div className="dialog__text">{children}</div>
        <div className="dialog__actions">{actions}</div>
        {footer ? <div className="dialog__footer">{footer}</div> : null}
      </div>
    </div>
  );
}

/** The usual two-button confirmation. The danger variant is for destructive actions only. */
export function ConfirmDialog({
  title,
  text,
  confirmLabel,
  cancelLabel = 'Cancel',
  danger,
  onConfirm,
  onCancel,
  confirmTestId,
  testId,
}: {
  title: string;
  text: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  confirmTestId?: string;
  testId?: string;
}) {
  return (
    <Dialog
      title={title}
      onClose={onCancel}
      data-testid={testId}
      actions={
        <>
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} data-testid={confirmTestId}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {text}
    </Dialog>
  );
}
