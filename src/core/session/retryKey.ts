import type { Level } from './sessionMachine';

/**
 * Does the next attempt get a new key? Only after a pass, and only where keys vary: a lesson with levels at
 * Practise or Prove, or a mastery lesson without levels. A failed or silent attempt keeps its key.
 */
export function rollsNewKey(o: { levels: boolean; level: Level; mastery: boolean; passed: boolean }): boolean {
  if (!o.passed) return false;
  return o.levels ? o.level !== 'learn' : o.mastery;
}

/**
 * The Practise retry guide. Set by a failed Practise You do, cleared by a pass; a level change or a reset
 * clears it too (pass `level` as null for those). Never set at Prove or Learn.
 */
export function nextRetryHelp(_prev: boolean, o: { level: Level; passed: boolean } | null): boolean {
  if (o === null) return false;
  return o.level === 'practise' && !o.passed;
}
