import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { useAppStore } from '../storage/store';
import { todayString } from '../storage/today';
import { dueReviews } from '../core/progress/review';
import { Icon, type IconName } from '../ui/components/Icon';
import { documentTitle } from '../ui/navigation/routeMeta';
import { recordNavigation, TAB_LABELS, TAB_PATHS, type TabPath } from '../ui/navigation/navTrail';

const TAB_ICONS: Record<TabPath, IconName> = {
  '/': 'home',
  '/lessons': 'lessons',
  '/progress': 'progress',
  '/settings': 'settings',
};

/** Scroll positions Lessons and Progress get back when you return to them in the same session. */
const RESTORE_PATHS = ['/lessons', '/progress'];
const savedScroll = new Map<string, number>();

/**
 * Route-change behaviour (E19 C4): the browser tab title, scroll to the top (or back to where Lessons and
 * Progress were), focus on the screen's h1, and the trail the back button reads.
 */
export function RouteEffects() {
  const { pathname, key } = useLocation();
  const navType = useNavigationType();
  const pathRef = useRef(pathname);
  // Recorded while rendering (once per navigation) so a focused screen's back button, which renders in the
  // same pass, already sees where the student came from.
  recordNavigation(navType, pathname, key);

  // Set while rendering, before the new screen replaces the old one: the browser clamps the scroll position
  // when the page shrinks, and that scroll event must not be filed under the screen we just left.
  pathRef.current = pathname;

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    const onScroll = () => {
      // The address changes before the screen does, and the browser may scroll to the top in between: only
      // remember positions that belong to the screen the address names.
      const inAddress = window.location.hash.replace(/^#/, '').split('?')[0] || '/';
      if (inAddress !== pathRef.current) return;
      if (RESTORE_PATHS.includes(pathRef.current)) savedScroll.set(pathRef.current, window.scrollY);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.title = documentTitle(pathname);
    const y = RESTORE_PATHS.includes(pathname) ? (savedScroll.get(pathname) ?? 0) : 0;
    let id = 0;
    let tries = 0;
    // The page may not be tall enough on the first frame; try for a few frames to get back to where it was.
    const place = () => {
      window.scrollTo(0, y);
      tries += 1;
      if (y > 0 && Math.abs(window.scrollY - y) > 2 && tries < 20) id = window.requestAnimationFrame(place);
    };
    id = window.requestAnimationFrame(() => {
      place();
      const h1 = document.querySelector<HTMLElement>('main h1, #root h1');
      if (h1) {
        if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
        h1.focus({ preventScroll: true });
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}

/** The four places. Phone: fixed at the bottom. Laptop: across the top. Switching tabs replaces the history entry. */
export function TabBar() {
  const { pathname, search } = useLocation();
  const progress = useAppStore((s) => s.progress);
  const reviewsDue = dueReviews(progress, todayString()).length > 0;
  return (
    <nav className="tabbar" aria-label="Main">
      <div className="tabbar__inner">
        <span className="tabbar__brand" aria-hidden="true">
          Train Me To Sing
        </span>
        <ul className="tabbar__list">
          {TAB_PATHS.map((p) => {
            const active = pathname === p;
            return (
              <li key={p}>
                <Link
                  to={{ pathname: p, search }}
                  replace
                  className="tab"
                  aria-current={active ? 'page' : undefined}
                  data-testid={`tab-${p === '/' ? 'today' : p.slice(1)}`}
                >
                  <Icon name={TAB_ICONS[p]} size={22} filled={active} />
                  <span>{TAB_LABELS[p]}</span>
                  {p === '/' && reviewsDue ? (
                    <>
                      <span className="tab__dot" aria-hidden="true" data-testid="tab-today-dot" />
                      <span className="visually-hidden"> (reviews due)</span>
                    </>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

/** Layout of the four tab screens: the tab bar plus the screen. */
export function TabLayout() {
  return (
    <>
      <TabBar />
      <main className="screen screen--tab">
        <Outlet />
      </main>
    </>
  );
}
