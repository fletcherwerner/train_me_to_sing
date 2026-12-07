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
import type { NoteRecord, RunRecord } from './types';

export interface FocusItem {
  /** A category id; 'octave' or 'silent' (not pitch categories); or 'positive' for the best thing about a clean run. */
  id: CategoryId | 'positive' | 'octave' | 'silent';
  name: string;
  evidence: string;
  /** Absent on a positive line. */
  tip?: string;
  /** A built-in lesson that practises it. */
  lessonId?: string;
  /** Nothing was heard: the next action is the mic check. */
  micCheck?: boolean;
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
    const sung = notes.filter((n) => n.c !== null).length;
    evidence = `you sang through ${sung === 0 ? 'the run' : `${sung} ${sung === 1 ? 'note' : 'notes'}`}. Every run trains your ear and voice.`;
  }
  return { id: 'positive', name, evidence };
}

/** The reason a note was missed, grouped by what the student should change. Null: no single kind. */
type MissKind = 'silent' | 'octave' | 'low' | 'high' | 'timing' | 'wavered' | 'slid';

function missKind(n: NoteRecord): MissKind | null {
  if (n.r === 'silent') return 'silent';
  if (n.r === 'wrong-octave' || (n.r === 'wrong-note' && n.oct)) return 'octave';
  if (n.r === 'early' || n.r === 'late') return 'timing';
  if (n.r === 'wavered') return 'wavered';
  if (n.r === 'scooped' || n.r === 'slid') return 'slid';
  if (n.r !== 'wrong-note' || n.c === null || n.c === 0) return null;
  return n.c < 0 ? 'low' : 'high';
}

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

/**
 * A short run can be too small for a pitch area to qualify (it needs several voiced notes), yet still miss every note
 * the same way: all low, all late, never heard, and so on. Then the tip says so, not "You kept going" (E19 R6, UR-14).
 */
export function consistentMiss(run: RunRecord): FocusItem | null {
  const missed = (run.notes ?? []).filter((n) => n.r !== undefined);
  if (missed.length === 0) return null;
  const kind = missKind(missed[0]);
  if (kind === null || missed.some((n) => missKind(n) !== kind)) return null;
  const subject =
    missed.length === 1 ? 'The missed note' : missed.length === 2 ? 'Both missed notes' : `All ${missed.length} missed notes`;
  const was = missed.length === 1 ? 'was' : 'were';
  const from = (id: CategoryId, evidence: string): FocusItem => {
    const info = categoryInfo(id);
    return { id, name: info.name, evidence, tip: info.tip, lessonId: info.lessonId };
  };
  switch (kind) {
    case 'low':
    case 'high': {
      const typical = Math.round(median(missed.map((n) => Math.abs(n.c as number))));
      return from(kind === 'low' ? 'flat' : 'sharp', `${subject} ${was} ${kind}, by about ${typical} cents.`);
    }
    case 'timing': {
      const when = missed.every((n) => n.r === 'late') ? 'late' : missed.every((n) => n.r === 'early') ? 'early' : 'early or late';
      return from('timing', `${subject} started ${when}.`);
    }
    case 'wavered':
      return from('unsteady', `${subject} drifted off before the end.`);
    case 'slid':
      return from('sliding', `${subject} ${was} slid into.`);
    case 'silent':
      return {
        id: 'silent',
        name: 'We did not hear you',
        evidence: `${subject} had no sound.`,
        tip: 'Check the mic, move a little closer and sing out.',
        micCheck: true,
      };
    case 'octave': {
      // A melody run keeps how far off the voice was; a match run keeps it folded into one octave.
      const off = median(missed.map((n) => n.c ?? 0));
      const where = off <= -600 ? 'an octave too low' : off >= 600 ? 'an octave too high' : 'in a different octave';
      const change = off <= -600 ? 'sing higher' : off >= 600 ? 'sing lower' : 'match how high it is';
      return {
        id: 'octave',
        name: 'Wrong octave',
        evidence: `${subject} ${was} the right note, ${where}.`,
        tip: `You're singing in a different octave. Listen to the first note again and ${change}.`,
      };
    }
  }
}

/**
 * What to work on after one run: at most 2 areas, the furthest over their threshold first (table order breaks ties).
 * At Learn level, one. A run where no note was heard, or every note was in the wrong octave, says only that.
 * A clean run gets its best point instead. Never empty.
 */
export function runFocus(run: RunRecord, opts: Omit<AnalyseOptions, 'minimums'> = {}): FocusItem[] {
  const miss = consistentMiss(run);
  const everyNoteMissed = (run.notes ?? []).every((n) => n.r !== undefined);
  if (miss && everyNoteMissed && (miss.id === 'silent' || miss.id === 'octave')) return [miss];
  const { stats } = analyse([run], { ...opts, minimums: RUN_MINIMUMS });
  const items = focusFromStats(stats, run.level === 'learn' ? 1 : MAX_FOCUS);
  if (items.length > 0) return items;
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
