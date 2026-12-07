import { getLesson } from '../../content/registry';

export const APP_NAME = 'Train Me To Sing';

/** The screen name shown in the browser tab: "<Screen> · Train Me To Sing". */
export function screenTitle(pathname: string): string {
  const lessonMatch = /^\/lesson\/([^/]+)$/.exec(pathname);
  if (lessonMatch) return getLesson(decodeURIComponent(lessonMatch[1]))?.title ?? 'Lesson';
  switch (pathname) {
    case '/':
      return 'Today';
    case '/lessons':
      return 'Lessons';
    case '/progress':
      return 'Progress';
    case '/settings':
      return 'Settings';
    case '/settings/calibrate':
      return 'Calibrate timing';
    case '/practice':
      return "Today's practice";
    case '/range':
      return 'Find your range';
    case '/mic-check':
      return 'Mic check';
    case '/import':
      return 'Add a song from a MIDI file';
    case '/fun/competition':
      return 'Competition';
    case '/dev/ui':
      return 'Component showcase';
    default:
      if (pathname.startsWith('/dev/')) return 'Developer tool';
      return 'Not found';
  }
}

export function documentTitle(pathname: string): string {
  return `${screenTitle(pathname)} · ${APP_NAME}`;
}

/** The tab a focused screen belongs to, for its back button when there is no history. */
export function parentTab(pathname: string): '/' | '/lessons' | '/settings' {
  if (pathname.startsWith('/lesson/')) return '/lessons';
  if (pathname === '/import') return '/lessons';
  if (pathname.startsWith('/settings/') || pathname === '/mic-check') return '/settings';
  return '/';
}
