import type { MouseEvent, ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { labelForPath, previousPath, TAB_LABELS } from '../../navigation/navTrail';
import { parentTab } from '../../navigation/routeMeta';
import { Icon } from '../Icon';
import './kit.css';

/**
 * The one header of every focused screen: "‹ Where" on the left, the title centred, an optional right slot.
 * A long title moves to a second row under the bar (CSS), so it never squeezes beside the back button.
 * Back goes to the screen it came from when that is in history, otherwise to the parent tab.
 */
export function ScreenHeader({
  title,
  right,
  onBack,
  parent,
  below,
}: {
  title: string;
  right?: ReactNode;
  /** Runs when back is pressed; may stop it with preventDefault (a leave confirmation). */
  onBack?: (e: MouseEvent) => void;
  /** Overrides the default parent tab ('/', '/lessons' or '/settings'). */
  parent?: '/' | '/lessons' | '/settings' | '/progress';
  /** Something that belongs with the title, shown under it. */
  below?: ReactNode;
}) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const came = previousPath();
  // Back goes to the screen it came from when that is in the app's history and has a name; otherwise to the parent tab.
  const cameLabel = came !== null && came !== pathname ? labelForPath(came) : null;
  const fromHistory = cameLabel !== null && (window.history.state?.idx ?? 0) > 0;
  const fallback = parent ?? parentTab(pathname);
  const target: string = fromHistory ? (came as string) : fallback;
  const label = fromHistory ? (cameLabel as string) : TAB_LABELS[fallback];
  // With something in the right slot there is no room for a long title beside the back button.
  const long = title.length > 14 || Boolean(right);

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onBack?.(e);
    if (e.defaultPrevented) return;
    // A plain left click goes back in history; the link's own route is used for everything else.
    if (fromHistory && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      navigate(-1);
    }
  };

  return (
    <header className={`screen-header${long ? ' screen-header--long' : ''}`}>
      <div className="screen-header__bar">
        <Link
          className="screen-header__back"
          to={{ pathname: target, search }}
          aria-label={`Back to ${label.toLowerCase()}`}
          onClick={onClick}
          data-testid="screen-back"
          replace={!fromHistory}
        >
          <Icon name="back" size={20} />
          <span>{label}</span>
        </Link>
        <h1 className="screen-header__title" tabIndex={-1}>
          {title}
        </h1>
        <div className="screen-header__right">{right}</div>
      </div>
      {below}
    </header>
  );
}
