/**
 * Whether the mic check (S03) has ever heard a clear note on this device. It only hides a hint, so it lives in
 * its own key, outside the student's data and exports.
 */
const KEY = 'tmts.micCheckPassed';

export function markMicCheckPassed(): void {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    /* blocked storage: the hint just stays */
  }
}

export function hasPassedMicCheck(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}
