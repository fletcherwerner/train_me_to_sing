/**
 * Where the student came from, for the back button (E19 C3).
 * The shell records every route change here. A focused screen's back button goes to the screen it came
 * from when that is in the app's own history, and otherwise to its parent tab.
 */

export type NavKind = 'POP' | 'PUSH' | 'REPLACE';

let trail: string[] = [];
let lastKey: string | null = null;

/** Records a navigation. `pathname` is the new path without the query string. Safe to call twice for one `key`. */
export function recordNavigation(kind: NavKind, pathname: string, key?: string): void {
  if (key !== undefined) {
    if (key === lastKey) return;
    lastKey = key;
  }
  if (kind === 'PUSH') trail.push(pathname);
  else if (kind === 'REPLACE') {
    if (trail.length === 0) trail.push(pathname);
    else trail[trail.length - 1] = pathname;
  } else {
    // Back (or forward): drop what we left. A fresh page load starts a one-entry trail.
    if (trail.length > 1) trail.pop();
    if (trail.length === 0) trail.push(pathname);
    else trail[trail.length - 1] = pathname;
  }
  if (trail.length === 0) trail = [pathname];
}

/** The path the student came from, or null when this is the first screen of the visit. */
export function previousPath(): string | null {
  return trail.length > 1 ? trail[trail.length - 2] : null;
}

export function resetNavTrail(): void {
  trail = [];
  lastKey = null;
}

/** Tab routes. Switching between them replaces the history entry, so the trail never grows from tab taps. */
export const TAB_PATHS = ['/', '/lessons', '/progress', '/settings'] as const;
export type TabPath = (typeof TAB_PATHS)[number];

export const TAB_LABELS: Record<TabPath, string> = {
  '/': 'Today',
  '/lessons': 'Lessons',
  '/progress': 'Progress',
  '/settings': 'Settings',
};

/** What to call a screen in a back button ("‹ Competition"). Null for screens we never go "back to". */
export function labelForPath(p: string | null): string | null {
  if (p === null) return null;
  if (isTabPath(p)) return TAB_LABELS[p];
  if (p === '/fun/competition') return 'Competition';
  if (p === '/practice') return 'Today’s practice';
  if (p.startsWith('/lesson/')) return 'Lesson';
  return null;
}

export function isTabPath(p: string | null): p is TabPath {
  return p !== null && (TAB_PATHS as readonly string[]).includes(p);
}
