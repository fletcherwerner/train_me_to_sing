import { fit } from '../exercise/fit';
import { parseNotation } from '../exercise/notation';
import type { ExerciseTemplate, ResolvedExercise } from '../exercise/types';
import { midiToName } from '../music/notes';
import { accuracyOf, type AccuracyFrame } from '../scoring/accuracy';
import { evaluateAttempt } from '../scoring/evaluate';
import type { ToleranceProfile } from '../scoring/types';

/** The party competition (E18): pure rules. Nothing here is ever stored. */

export const DEFAULT_TONIC = 60; // C4
export const COMPETITION_TOLERANCE_ID = 't1';
export const MIN_COMPETITORS = 1;
export const MAX_COMPETITORS = 20;
export const DEFAULT_COMPETITORS = 2;
export const MAX_NAME_LENGTH = 20;

/** Do–re–mi: two beats each at 80 bpm. */
const TEMPLATE: ExerciseTemplate = {
  id: 'fun-do-re-mi',
  title: 'Do–re–mi',
  tempoBpm: 80,
  beatsPerBar: 4,
  notes: parseNotation('0:2 2:2 4:2'),
};

function doReMiAt(template: ExerciseTemplate, tonicMidi: number): ResolvedExercise {
  // A range exactly as wide as the scale, so the tonic is the one asked for.
  const r = fit(template, { lowMidi: tonicMidi, highMidi: tonicMidi + 4 }, { tonicMidi });
  if (!r.ok) throw new Error('do-re-mi always fits its own span');
  return r.exercise;
}

export function competitionExercise(tonicMidi: number = DEFAULT_TONIC): ResolvedExercise {
  return doReMiAt(TEMPLATE, tonicMidi);
}

/** The octave preview on the hand-off (S13): two beats at 300 bpm, so 0.4 s a note. */
const PREVIEW_TEMPLATE: ExerciseTemplate = { ...TEMPLATE, id: 'fun-do-re-mi-preview', tempoBpm: 300 };

export function previewExercise(tonicMidi: number): ResolvedExercise {
  return doReMiAt(PREVIEW_TEMPLATE, tonicMidi);
}

/** The octave a singer picks for their turn (S13). */
export type Octave = 'low' | 'middle' | 'high';

export const OCTAVES: readonly Octave[] = ['low', 'middle', 'high'];

export const OCTAVE_SHIFT: Record<Octave, number> = { low: -12, middle: 0, high: 12 };

const OCTAVE_NAMES: Record<Octave, string> = { low: 'Low', middle: 'Middle', high: 'High' };

/** The turn's tonic: the shared key's tonic, moved to the chosen octave. */
export function octaveTonic(keyTonic: number, octave: Octave): number {
  return keyTonic + OCTAVE_SHIFT[octave];
}

/** For example "Low · C3": the octave and its starting note. */
export function octaveLabel(keyTonic: number, octave: Octave): string {
  return `${OCTAVE_NAMES[octave]} · ${midiToName(octaveTonic(keyTonic, octave))}`;
}

export const KEY_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

/** The tonic for a key (0 = C … 11 = B), in the octave from A3 (57) to G#4 (68). */
export function keyTonic(pitchClass: number): number {
  return pitchClass >= 9 ? 48 + pitchClass : 60 + pitchClass;
}

const MAX_OCTAVE_SHIFT = 2;
/** Tried in this order, so a tie keeps the smallest shift. */
const SHIFTS = [0, 1, -1, 2, -2].filter((k) => Math.abs(k) <= MAX_OCTAVE_SHIFT);

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/**
 * Moves the whole take by the one number of octaves (−2 to +2) that brings it closest to the targets:
 * the smallest median absolute error over the voiced frames inside the notes. The intervals still have to be right.
 */
export function foldToTarget<T extends AccuracyFrame>(frames: T[], ex: ResolvedExercise): T[] {
  const pairs: { midi: number; target: number }[] = [];
  for (const f of frames) {
    if (f.midi === null) continue;
    const note = ex.notes.find((n) => f.tSec >= n.startSec && f.tSec < n.startSec + n.durationSec);
    if (note) pairs.push({ midi: f.midi, target: note.midi });
  }
  if (pairs.length === 0) return frames.map((f) => ({ ...f }));
  let best = 0;
  let bestError = Infinity;
  for (const k of SHIFTS) {
    const error = median(pairs.map((p) => Math.abs(p.midi + 12 * k - p.target) * 100));
    if (error < bestError - 1e-6) {
      best = k;
      bestError = error;
    }
  }
  return frames.map((f) => ({ ...f, midi: f.midi === null ? null : f.midi + 12 * best }));
}

/** The live display's error folded to the nearest octave (−600 to +600 cents), so no voice is told to change octave. */
export function foldCents(cents: number): number {
  return cents - 1200 * Math.round(cents / 1200);
}

/** A take with fewer voiced frames than this share is silent. */
const SILENT_BELOW = 0.1;

/** The note due at `tSec`; outside every note's span, the one nearest in time. */
function noteDueAt(ex: ResolvedExercise, tSec: number): ResolvedExercise['notes'][number] {
  const spanning = ex.notes.find((n) => tSec >= n.startSec && tSec < n.startSec + n.durationSec);
  if (spanning) return spanning;
  const away = (n: ResolvedExercise['notes'][number]) => Math.max(n.startSec - tSec, tSec - (n.startSec + n.durationSec));
  return ex.notes.reduce((best, n) => (away(n) < away(best) ? n : best));
}

/**
 * For the live graph only (S14): a voiced frame moved by whole octaves to within 600 cents of the note due at its
 * time, the same way `foldCents` folds the guide. Returns a copy; scoring gets the raw frames.
 */
export function foldFrameForDisplay<T extends AccuracyFrame>(frame: T, ex: ResolvedExercise): T {
  if (frame.midi === null) return { ...frame };
  const target = noteDueAt(ex, frame.tSec).midi;
  return { ...frame, midi: target + foldCents((frame.midi - target) * 100) / 100 };
}

/** `foldFrameForDisplay` over a take. The input is not changed. */
export function foldForDisplay<T extends AccuracyFrame>(frames: T[], ex: ResolvedExercise): T[] {
  return frames.map((f) => foldFrameForDisplay(f, ex));
}

export interface TurnScore {
  /** Mean of the three notes' accuracies (S08), 0..1. */
  accuracy: number;
  hits: number;
  notes: number;
  silent: boolean;
  /** Hit or miss for each note, for the result card's chips. */
  noteHits: boolean[];
}

export function scoreTurn(ex: ResolvedExercise, frames: AccuracyFrame[], tol: ToleranceProfile): TurnScore {
  // Only the frames while the singer is due to sing count towards "silent": not the count-in or the tail.
  const during = frames.filter((f) => f.tSec >= 0 && f.tSec < ex.totalSec);
  const voiced = during.filter((f) => f.midi !== null).length;
  const silent = during.length === 0 || voiced < SILENT_BELOW * during.length;
  const folded = foldToTarget(frames, ex);
  // The pass score does not matter here: nothing is passed or failed.
  const result = evaluateAttempt(ex, folded, tol, 1);
  const noteHits = result.notes.map((n) => n.hit);
  return {
    accuracy: accuracyOf(ex, folded).overall,
    hits: noteHits.filter(Boolean).length,
    notes: ex.notes.length,
    silent,
    noteHits,
  };
}

/** Accuracy as shown: the nearest whole per cent. */
export function percentOf(accuracy: number): number {
  return Math.round(accuracy * 100);
}

export interface Player {
  name: string;
  /** 0..1; ignored when skipped. */
  accuracy: number;
  hits: number;
  skipped?: boolean;
}

export type RankedPlayer = Player & { rank: number | null; percent: number };

/**
 * Highest rounded accuracy first, then notes hit. Equal on both share a rank (1, 2, 2, 4).
 * Equal players keep their turn order. Skipped players come last with no rank.
 */
export function rankPlayers(players: Player[]): RankedPlayer[] {
  const withPercent = players.map((p) => ({ ...p, percent: p.skipped ? 0 : percentOf(p.accuracy) }));
  const sung = withPercent.filter((p) => !p.skipped).sort((a, b) => b.percent - a.percent || b.hits - a.hits);
  const ranked: RankedPlayer[] = [];
  sung.forEach((p, i) => {
    const prev = ranked[i - 1];
    const tied = prev !== undefined && prev.percent === p.percent && prev.hits === p.hits;
    ranked.push({ ...p, rank: tied ? prev.rank : i + 1 });
  });
  return [...ranked, ...withPercent.filter((p) => p.skipped).map((p) => ({ ...p, rank: null }))];
}

/** "Winner: Maya with 87%", or the joint form. null when nobody sang. */
export function winnerLine(ranked: RankedPlayer[]): string | null {
  const winners = ranked.filter((p) => p.rank === 1);
  if (winners.length === 0) return null;
  const names = winners.map((p) => p.name);
  const percent = winners[0].percent;
  if (names.length === 1) return `Winner: ${names[0]} with ${percent}%`;
  return `Joint winners: ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} with ${percent}%`;
}

export function encouragement(percent: number): string {
  if (percent >= 90) return 'Spot on!';
  if (percent >= 70) return 'Nicely done.';
  if (percent >= 40) return 'Not bad.';
  return 'Good effort!';
}

export function defaultName(index: number): string {
  return `Singer ${index + 1}`;
}

/** Trimmed, at most 20 characters, "Singer N" when empty; later duplicates get " (2)", " (3)" and so on. */
export function finalNames(typed: string[]): string[] {
  const used = new Set<string>();
  return typed.map((raw, i) => {
    // Cut by code point, so an emoji is never split in half.
    const base = Array.from(raw.trim()).slice(0, MAX_NAME_LENGTH).join('').trim() || defaultName(i);
    let name = base;
    for (let n = 2; used.has(name); n++) name = `${base} (${n})`;
    used.add(name);
    return name;
  });
}
