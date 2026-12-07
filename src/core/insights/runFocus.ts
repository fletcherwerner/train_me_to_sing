import {
  CATEGORIES,
  RUN_MINIMUMS,
  analyse,
  categoryInfo,
  evidenceOf,
  type AnalyseOptions,
  type CategoryId,
  type CategoryStat,
} from './categories';
import type { RunRecord } from './types';

export interface FocusItem {
  /** A category id, or 'positive' for the best thing about a clean run. */
  id: CategoryId | 'positive';
  name: string;
  evidence: string;
  /** Absent on a positive line. */
  tip?: string;
  /** A built-in lesson that practises it. */
  lessonId?: string;
}

export const MAX_FOCUS = 2;

/** The best thing about a run that has nothing flagged. Never empty. */
export function positiveLine(run: RunRecord): FocusItem {
  const notes = run.notes ?? [];
  const voiced = notes.filter((n) => n.c !== null && !n.oct);
  const within10 = voiced.filter((n) => Math.abs(n.c as number) <= 10).length;
  const allHeld = notes.length > 0 && voiced.length === notes.length && notes.every((n) => n.h >= 0.6 && !n.r);
  const found = notes.filter((n) => n.f !== undefined && n.f !== null).length;
  const isMatch = notes.some((n) => n.f !== undefined);
  let name: string;
  let evidence: string;
  if (notes.length > 0 && within10 * 2 >= notes.length) {
    name = 'Right on pitch';
    evidence = `${within10} of ${notes.length} notes within 10 cents.`;
  } else if (allHeld) {
    name = 'Steady';
    evidence = 'every note held.';
  } else if (isMatch && found > 0) {
    name = 'Found it';
    evidence = `you found ${found} of ${notes.length} notes.`;
  } else if (within10 > 0) {
    name = 'Right on pitch';
    evidence = `${within10} of ${notes.length} notes within 10 cents.`;
  } else {
    name = 'You kept going';
    evidence = `you sang through ${notes.length === 0 ? 'the run' : `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`}. Every run trains your ear and voice.`;
  }
  return { id: 'positive', name, evidence };
}

/**
 * A short run can be too small for a pitch area to qualify (it needs several voiced notes), yet still miss every note
 * the same way: all low, or all high. Then the tip should say so, not "You kept going" (E19 R6, UR-14).
 */
export function consistentMiss(run: RunRecord): FocusItem | null {
  const missed = (run.notes ?? []).filter((n) => n.r !== undefined);
  if (missed.length === 0 || missed.some((n) => n.c === null || n.oct || n.r !== 'wrong-note')) return null;
  const low = missed.every((n) => (n.c as number) < 0);
  const high = missed.every((n) => (n.c as number) > 0);
  if (!low && !high) return null;
  const cents = missed.map((n) => Math.abs(n.c as number)).sort((a, b) => a - b);
  const typical = Math.round(cents[Math.floor(cents.length / 2)]);
  const info = categoryInfo(low ? 'flat' : 'sharp');
  const which = missed.length === 1 ? 'The missed note was' : missed.length === 2 ? 'Both missed notes were' : `All ${missed.length} missed notes were`;
  return {
    id: info.id,
    name: info.name,
    evidence: `${which} ${low ? 'low' : 'high'}, by about ${typical} cents.`,
    tip: info.tip,
    lessonId: info.lessonId,
  };
}

/**
 * What to work on after one run: at most 2 areas, the furthest over their threshold first (table order breaks ties).
 * At Learn level, one. A clean run gets its best point instead. Never empty.
 */
export function runFocus(run: RunRecord, opts: Omit<AnalyseOptions, 'minimums'> = {}): FocusItem[] {
  const { stats } = analyse([run], { ...opts, minimums: RUN_MINIMUMS });
  const items = focusFromStats(stats, run.level === 'learn' ? 1 : MAX_FOCUS);
  if (items.length > 0) return items;
  const miss = consistentMiss(run);
  return miss ? [miss] : [positiveLine(run)];
}

/** The flagged stats as focus items, worst first (table order breaks ties), at most `max`. */
export function focusFromStats(stats: CategoryStat[], max: number): FocusItem[] {
  const order = (id: CategoryId) => CATEGORIES.findIndex((c) => c.id === id);
  return stats
    .filter((s) => s.flagged)
    .sort((a, b) => b.excess - a.excess || order(a.id) - order(b.id))
    .slice(0, max)
    .map((s) => {
      const info = categoryInfo(s.id);
      return { id: s.id, name: info.name, evidence: evidenceOf(s), tip: info.tip, lessonId: info.lessonId };
    });
}
