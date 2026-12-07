import { describeMatchMiss, type MatchDescription, type MatchOutcome } from '../core/scoring/matchScoring';
import type { NoteResult } from '../core/scoring/types';

/** The S09 size bands, with `dir` as the word for the direction. */
function sized(cents: number, dir: string): string {
  const a = Math.abs(cents);
  if (a <= 10) return 'right on';
  if (a <= 30) return `a little ${dir}`;
  if (a <= 60) return dir;
  if (a >= 85 && a <= 115) return `about a semitone ${dir}`;
  return `far ${dir}`;
}

/** "a little flat", "sharp", "about a semitone flat" ... for a number of cents (+ sharp, - flat). */
export function describeCents(cents: number): string {
  return sized(cents, cents < 0 ? 'flat' : 'sharp');
}

const signed = (cents: number) => `${cents < 0 ? '−' : '+'}${Math.round(Math.abs(cents))} cents`;

/** One line for a match target, in the run list and the results list. */
export function describeMatchLine(outcome: MatchOutcome, d: MatchDescription | undefined): string {
  const cents = d && d.typicalCents !== null ? `${describeCents(d.typicalCents)} (${signed(d.typicalCents)})` : null;
  if (outcome.matched) {
    const parts = [`✓ Found in ${(outcome.timeToMatchSec ?? 0).toFixed(1)} s`];
    if (d && d.onAfterFound !== null) parts.push(`on the note ${Math.round(d.onAfterFound * 100)}% after that`);
    if (cents) parts.push(cents);
    return parts.join(' · ');
  }
  if (outcome.reason === 'wrong-note' && cents) return `✗ Not found · mostly ${cents}`;
  return `✗ Not found · ${describeMatchMiss(outcome.reason)}`;
}

/** The few words on a missed target's chip, worded like a missed note of any other lesson (UR-24). */
export function shortMatchReason(outcome: MatchOutcome, d: MatchDescription | undefined): string {
  switch (outcome.reason) {
    case 'silent':
      return 'No sound detected';
    case 'wrong-octave':
      return 'Right note, wrong octave';
    case 'slid':
      return 'Slid into the note';
    default: {
      const c = d?.typicalCents ?? null;
      if (c === null || Math.abs(c) <= 10) return 'Not held long enough';
      const size = sized(c, c > 0 ? 'high' : 'low');
      return `${size[0].toUpperCase()}${size.slice(1)} (${Math.round(Math.abs(c))} cents)`;
    }
  }
}

export function describeReason(r: NoteResult): string {
  switch (r.reason) {
    case 'silent':
      return 'No sound detected';
    case 'wrong-octave':
      return 'Right note, wrong octave';
    case 'wrong-note': {
      const c = Math.round(Math.abs(r.medianCents ?? 0));
      return (r.medianCents ?? 0) > 0 ? `A little high (${c} cents)` : `A little low (${c} cents)`;
    }
    case 'wavered':
      return 'Drifted off the note';
    case 'scooped':
      return 'You slid into this note. Try to start right on it.';
    case 'early':
      return 'Came in early';
    case 'late':
      return 'Came in late';
    default:
      return '';
  }
}
