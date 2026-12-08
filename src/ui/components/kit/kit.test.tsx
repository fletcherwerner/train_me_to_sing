import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Badge, BADGE_ICONS, ConfirmDialog, Dialog, SegmentedControl, Stepper, clampStep, type BadgeStatus } from '.';

afterEach(cleanup);

describe('Dialog', () => {
  const open = (onClose = vi.fn()) =>
    render(
      <>
        <button>Opener</button>
        <Dialog
          title="Reset progress?"
          onClose={onClose}
          actions={
            <>
              <button>First</button>
              <button>Last</button>
            </>
          }
        >
          <p>Some text</p>
        </Dialog>
      </>,
    );

  it('is a labelled modal and focuses its first control', () => {
    open();
    const dialog = screen.getByRole('alertdialog', { name: 'Reset progress?' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
  });

  it('traps focus: Tab from the last control goes to the first, and Shift+Tab from the first goes to the last', () => {
    open();
    const first = screen.getByRole('button', { name: 'First' });
    const last = screen.getByRole('button', { name: 'Last' });
    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
  });

  it('pulls focus back in when it was outside the dialog', () => {
    open();
    const opener = screen.getByRole('button', { name: 'Opener' });
    opener.focus();
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
  });

  it('closes on Esc', () => {
    const onClose = vi.fn();
    open(onClose);
    fireEvent.keyDown(screen.getByRole('button', { name: 'First' }), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('still closes on Esc when focus has fallen to the page, as after a click on its text', () => {
    const onClose = vi.fn();
    open(onClose);
    fireEvent.click(screen.getByText('Some text'));
    (document.activeElement as HTMLElement).blur();
    expect(document.body).toHaveFocus();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('never focuses a destructive button by itself', () => {
    render(<Dialog title="T" onClose={vi.fn()} actions={<><button className="btn--danger">Wipe</button><button>Keep</button></>} />);
    expect(screen.getByRole('button', { name: 'Keep' })).toHaveFocus();
  });

  it('gives focus back to what had it before it opened', () => {
    function Host() {
      const [shown, setShown] = useState(false);
      return (
        <>
          <button onClick={() => setShown(true)}>Open</button>
          {shown ? (
            <Dialog title="T" onClose={() => setShown(false)} actions={<button onClick={() => setShown(false)}>Close</button>} />
          ) : null}
        </>
      );
    }
    render(<Host />);
    const opener = screen.getByRole('button', { name: 'Open' });
    opener.focus();
    fireEvent.click(opener);
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(opener).toHaveFocus();
  });

  it('ConfirmDialog has a cancel and a confirm button, and Esc cancels', () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(<ConfirmDialog title="Delete?" text="Sure?" confirmLabel="Delete" danger onCancel={onCancel} onConfirm={onConfirm} />);
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass('btn--danger');
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Cancel' }), { key: 'Escape' });
    expect(onCancel).toHaveBeenCalled();
  });
});

describe('Badge', () => {
  const STATUSES = Object.keys(BADGE_ICONS) as BadgeStatus[];
  it.each(STATUSES)('%s renders an icon and a word, never colour alone (UR-24)', (status) => {
    const { container } = render(<Badge status={status}>Some words</Badge>);
    expect(container.querySelector('svg[data-icon]')).not.toBeNull();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(container.textContent).toBe('Some words');
  });

  it('covers the six statuses of the plan', () => {
    expect([...STATUSES].sort()).toEqual(['due', 'new', 'next', 'passed', 'progress', 'unavailable']);
  });
});

describe('Stepper', () => {
  it('clamps at both ends', () => {
    expect(clampStep(1, -1, 1, 5)).toBe(1);
    expect(clampStep(5, 1, 1, 5)).toBe(5);
    expect(clampStep(3, 1, 1, 5)).toBe(4);
  });

  it('disables the buttons at the limits and never goes past them', () => {
    function Host() {
      const [n, setN] = useState(2);
      return <Stepper label="Count" value={n} min={1} max={3} onChange={setN} decreaseLabel="Fewer" increaseLabel="More" />;
    }
    render(<Host />);
    const more = screen.getByRole('button', { name: 'More' });
    const fewer = screen.getByRole('button', { name: 'Fewer' });
    fireEvent.click(more);
    expect(screen.getByRole('status')).toHaveTextContent('3');
    expect(more).toBeDisabled();
    fireEvent.click(more);
    expect(screen.getByRole('status')).toHaveTextContent('3');
    fireEvent.click(fewer);
    fireEvent.click(fewer);
    expect(screen.getByRole('status')).toHaveTextContent('1');
    expect(fewer).toBeDisabled();
  });
});

describe('SegmentedControl', () => {
  it('marks the current step and ticks the finished ones', () => {
    render(
      <MemoryRouter>
        <SegmentedControl
          label="Steps"
          current="weDo"
          segments={[
            { id: 'iDo', label: 'I do' },
            { id: 'weDo', label: 'We do' },
            { id: 'youDo', label: 'You do' },
          ]}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText('We do').closest('li')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('I do').closest('li')).toHaveTextContent('(done)');
    expect(screen.getByText('You do').closest('li')).not.toHaveAttribute('aria-current');
  });
});
