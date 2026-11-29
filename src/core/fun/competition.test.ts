import { describe, expect, it } from 'vitest';
import { accuracyOf, closeness } from '../scoring/accuracy';
import { getTolerance } from '../scoring/tolerance';
import {
  competitionExercise,
  COMPETITION_TOLERANCE_ID,
  encouragement,
  finalNames,
  foldCents,
  foldToTarget,
  KEY_NAMES,
  keyTonic,
  rankPlayers,
  scoreTurn,
  winnerLine,
  type Player,
  type TurnScore,
} from './competition';
import { competitionReducer, createCompetition, hasScores, playersOf, type CompetitionState } from './turns';

const tol = getTolerance(COMPETITION_TOLERANCE_ID);
const ex = competitionExercise(60);

/** 60 fps frames over the exercise; `offset` is added to each note's target (semitones), per note index. */
function take(offset: number | ((note: number) => number) | null, e = ex) {
  const frames: { tSec: number; midi: number | null }[] = [];
  for (let i = 0; i / 60 < e.totalSec; i++) {
    const tSec = i / 60;
    const note = e.notes.find((n) => tSec >= n.startSec && tSec < n.startSec + n.durationSec);
    const midi =
      !note || offset === null ? null : note.midi + (typeof offset === 'function' ? offset(note.index) : offset);
    frames.push({ tSec, midi });
  }
  return frames;
}

describe('competitionExercise', () => {
  it('is do–re–mi at the chosen tonic, two beats each at 80 bpm', () => {
    expect(ex.notes.map((n) => n.midi - 60)).toEqual([0, 2, 4]);
    expect(competitionExercise(65).notes.map((n) => n.midi)).toEqual([65, 67, 69]);
    expect(ex.tempoBpm).toBe(80);
    expect(ex.notes.map((n) => n.durationSec)).toEqual([1.5, 1.5, 1.5]);
    expect(ex.totalSec).toBe(4.5);
    expect(competitionExercise().tonicMidi).toBe(60);
    expect(COMPETITION_TOLERANCE_ID).toBe('t1');
  });

  it('places all 12 keys from A3 to G#4', () => {
    const tonics = KEY_NAMES.map((_, i) => keyTonic(i));
    expect([...tonics].sort((a, b) => a - b)).toEqual(Array.from({ length: 12 }, (_, i) => 57 + i));
    tonics.forEach((t, i) => expect(t % 12).toBe(i));
    expect(keyTonic(0)).toBe(60);
  });
});

describe('foldToTarget', () => {
  it('an octave-low take scores the same as the take in the octave', () => {
    expect(scoreTurn(ex, take(-12), tol)).toEqual(scoreTurn(ex, take(0), tol));
    expect(scoreTurn(ex, take(-12.4), tol).accuracy).toBeCloseTo(scoreTurn(ex, take(-0.4), tol).accuracy, 9);
  });

  it('folds two octaves high', () => {
    expect(foldToTarget(take(24), ex)).toEqual(take(0));
    expect(scoreTurn(ex, take(24), tol).hits).toBe(3);
  });

  it('a take that jumps octaves in the middle still misses the jumped note', () => {
    const s = scoreTurn(ex, take((i) => (i === 1 ? -12 : 0)), tol);
    expect(s.noteHits).toEqual([true, false, true]);
    expect(s.accuracy).toBeCloseTo(2 / 3, 9);
    // The same with the rest of the take an octave low: one shift for the whole take.
    expect(scoreTurn(ex, take((i) => (i === 1 ? 0 : -12)), tol).noteHits).toEqual([true, false, true]);
  });

  it('does not rescue a flat take into another octave', () => {
    const flat = take(-0.7);
    expect(foldToTarget(flat, ex)).toEqual(flat);
    const veryFlat = take(-5);
    expect(foldToTarget(veryFlat, ex)).toEqual(veryFlat);
    expect(scoreTurn(ex, veryFlat, tol).hits).toBe(0);
  });

  it('folds the live error to the nearest octave', () => {
    expect(foldCents(-1200)).toBe(0);
    expect(foldCents(1230)).toBe(30);
    expect(foldCents(-2440)).toBe(-40);
    expect(foldCents(300)).toBe(300);
  });
});

describe('scoreTurn', () => {
  it('a perfect take is 100% and 3 of 3', () => {
    expect(scoreTurn(ex, take(0), tol)).toEqual({
      accuracy: 1,
      hits: 3,
      notes: 3,
      silent: false,
      noteHits: [true, true, true],
    });
  });

  it('silence, no frames and under 10% voiced are silent', () => {
    expect(scoreTurn(ex, take(null), tol)).toMatchObject({ silent: true, accuracy: 0, hits: 0 });
    expect(scoreTurn(ex, [], tol).silent).toBe(true);
    const frames = take(0);
    const some = (share: number) => frames.map((f, i) => (i < share * frames.length ? f : { ...f, midi: null }));
    expect(scoreTurn(ex, some(0.08), tol).silent).toBe(true);
    expect(scoreTurn(ex, some(0.12), tol).silent).toBe(false);
  });

  it('flat by 40 cents scores lower, by S08’s rule', () => {
    const s = scoreTurn(ex, take(-0.4), tol);
    expect(s.accuracy).toBeCloseTo(closeness(59.6, 60), 9);
    expect(s.accuracy).toBeCloseTo(accuracyOf(ex, take(-0.4)).overall, 9);
    expect(s.accuracy).toBeLessThan(1);
    expect(s.hits).toBe(3);
  });
});

describe('rankPlayers', () => {
  const p = (name: string, accuracy: number, hits = 3, skipped = false): Player => ({ name, accuracy, hits, skipped });
  const table = (players: Player[]) => rankPlayers(players).map((r) => [r.name, r.rank]);

  it('orders by accuracy, highest first', () => {
    expect(table([p('a', 0.5), p('b', 0.9), p('c', 0.7)])).toEqual([
      ['b', 1],
      ['c', 2],
      ['a', 3],
    ]);
  });

  it('breaks a tie on notes hit', () => {
    expect(table([p('a', 0.8, 2), p('b', 0.8, 3)])).toEqual([
      ['b', 1],
      ['a', 2],
    ]);
  });

  it('shares ranks on the rounded per cent: 1, 2, 2, 4', () => {
    expect(table([p('a', 0.5), p('b', 0.874), p('c', 0.866), p('d', 0.95)])).toEqual([
      ['d', 1],
      ['b', 2],
      ['c', 2],
      ['a', 4],
    ]);
  });

  it('puts skipped players last with no rank', () => {
    expect(table([p('a', 0, 0, true), p('b', 0, 0), p('c', 0.4, 1)])).toEqual([
      ['c', 1],
      ['b', 2],
      ['a', null],
    ]);
  });

  it('writes the winner line', () => {
    expect(winnerLine(rankPlayers([p('Maya', 0.87), p('Sam', 0.5)]))).toBe('Winner: Maya with 87%');
    expect(winnerLine(rankPlayers([p('Maya', 0.87), p('Sam', 0.871)]))).toBe('Joint winners: Maya and Sam with 87%');
    expect(winnerLine(rankPlayers([p('A', 1), p('B', 1), p('C', 1)]))).toBe('Joint winners: A, B and C with 100%');
    expect(winnerLine(rankPlayers([p('A', 0, 0, true)]))).toBeNull();
  });

  it('picks the line under a result', () => {
    expect([100, 90, 89, 70, 69, 40, 39, 0].map(encouragement)).toEqual([
      'Spot on!',
      'Spot on!',
      'Nicely done.',
      'Nicely done.',
      'Not bad.',
      'Not bad.',
      'Good effort!',
      'Good effort!',
    ]);
  });
});

describe('finalNames', () => {
  it('trims, limits to 20 characters and fills empty names', () => {
    expect(finalNames(['  Maya  ', '   ', 'abcdefghijklmnopqrstuvwxyz', ''])).toEqual([
      'Maya',
      'Singer 2',
      'abcdefghijklmnopqrst',
      'Singer 4',
    ]);
  });

  it('numbers later duplicates', () => {
    expect(finalNames(['Sam', 'Sam ', 'Sam'])).toEqual(['Sam', 'Sam (2)', 'Sam (3)']);
    expect(finalNames(['Sam (2)', 'Sam', 'Sam'])).toEqual(['Sam (2)', 'Sam', 'Sam (3)']);
  });
});

describe('turn flow', () => {
  const score = (over: Partial<TurnScore> = {}): TurnScore => ({
    accuracy: 0.9,
    hits: 3,
    notes: 3,
    silent: false,
    noteHits: [true, true, true],
    ...over,
  });
  const silent = score({ silent: true, accuracy: 0.05, hits: 0, noteHits: [false, false, false] });
  const ready = (s: CompetitionState) => competitionReducer(s, { type: 'READY' });
  const scored = (s: CompetitionState, t: TurnScore) => competitionReducer(ready(s), { type: 'SCORED', score: t });
  const next = (s: CompetitionState) => competitionReducer(s, { type: 'NEXT' });

  it('goes hand-off, turn, result, and ends on the leaderboard', () => {
    let s = createCompetition(['a', 'b']);
    s = scored(s, score());
    expect(s.phase).toBe('result');
    expect(hasScores(s)).toBe(true);
    s = next(s);
    expect([s.phase, s.index]).toEqual(['handoff', 1]);
    s = next(scored(s, score()));
    expect(s.phase).toBe('leaderboard');
    expect(playersOf(s).map((p) => p.name)).toEqual(['a', 'b']);
    expect(competitionReducer(s, { type: 'PLAY_AGAIN' })).toEqual(createCompetition(['a', 'b']));
  });

  it('offers one retry per singer; a second silent take scores 0', () => {
    let s = scored(createCompetition(['a', 'b']), silent);
    expect(s.phase).toBe('silent');
    expect(hasScores(s)).toBe(false);
    s = scored(s, silent);
    expect(s.phase).toBe('result');
    expect(playersOf(s)[0]).toMatchObject({ accuracy: 0, hits: 0 });
    // The next singer gets their own retry.
    expect(scored(next(s), silent).phase).toBe('silent');
  });

  it('a cancelled turn returns to the same singer, keeping a used retry', () => {
    let s = ready(scored(createCompetition(['a']), silent));
    s = competitionReducer(s, { type: 'CANCEL', notice: 'x' });
    expect([s.phase, s.index, s.notice, s.silentUsed]).toEqual(['handoff', 0, 'x', true]);
    expect(competitionReducer(s, { type: 'SCORED', score: score() })).toBe(s);
  });

  it('skip records a skipped singer, which is not a score', () => {
    const s = competitionReducer(createCompetition(['a']), { type: 'SKIP' });
    expect(s.phase).toBe('leaderboard');
    expect(hasScores(s)).toBe(false);
    expect(playersOf(s)[0].skipped).toBe(true);
  });
});
