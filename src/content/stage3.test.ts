import { describe, expect, it } from 'vitest';
import { getLesson } from './registry';
import { fit } from '../core/exercise/fit';
import { slicePhrase } from '../core/exercise/phrases';
import { buildTimeline } from '../core/exercise/timeline';
import { BeatIndicator } from '../ui/components/BeatIndicator';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const IDS = ['s3-01', 's3-02', 's3-03', 's3-04', 's3-05', 's3-06', 's3-07', 's3-08', 's3-09'];
const BEATS: Record<string, number> = {
  's3-01': 16,
  's3-02': 32,
  's3-03': 32,
  's3-04': 48,
  's3-05': 32,
  's3-06': 28,
  's3-07': 32,
  's3-08': 48,
  's3-09': 40,
};

describe('stage 3 content', () => {
  it('has nine songs with the listed tolerances and tempi', () => {
    expect(IDS.map((i) => getLesson(i)?.toleranceId)).toEqual(['t3', 't3', 't3', 't4', 't4', 't4', 't4', 't4', 't4']);
    expect(IDS.map((i) => getLesson(i)?.exercise.tempoBpm)).toEqual([72, 80, 80, 80, 88, 96, 112, 66, 108]);
  });
  it('holiday songs: meters, line lengths, every line slices from 0', () => {
    const lines: Record<string, number[]> = { 's3-07': [6, 5, 7, 7], 's3-08': [4, 4, 3, 3, 9, 9], 's3-09': [8, 9, 8, 9] };
    for (const id of ['s3-07', 's3-08', 's3-09']) {
      const lesson = getLesson(id)!;
      expect(lesson.exercise.beatsPerBar).toBe(id === 's3-08' ? 3 : 4);
      expect(BEATS[id] % lesson.exercise.beatsPerBar).toBe(0);
      const f = fit(lesson.exercise, { lowMidi: 45, highMidi: 64 });
      if (!f.ok) throw new Error('fit');
      const ph = lesson.exercise.phrases!;
      expect(ph.map((p) => p.endNote - p.startNote + 1)).toEqual(lines[id]);
      for (const p of ph) expect(slicePhrase(f.exercise, p).notes[0].startSec).toBe(0);
    }
  });
  it('note counts match the catalog and every note has a lyric', () => {
    expect(IDS.map((i) => getLesson(i)!.exercise.notes.length)).toEqual([17, 26, 30, 42, 32, 25, 25, 32, 34]);
    for (const i of IDS) expect(getLesson(i)!.exercise.notes.every((n) => n.lyric !== undefined)).toBe(true);
  });
  for (const id of IDS) {
    it(`${id} total beats`, () => {
      const ns = getLesson(id)!.exercise.notes;
      const last = ns[ns.length - 1];
      expect(last.startBeat + last.durationBeats).toBe(BEATS[id]);
    });
    it(`${id} phrases cover every note exactly once, in order`, () => {
      const ex = getLesson(id)!.exercise;
      const covered: number[] = [];
      for (const p of ex.phrases!) for (let i = p.startNote; i <= p.endNote; i++) covered.push(i);
      expect(covered).toEqual(ex.notes.map((_, i) => i));
    });
  }
  it('Twinkle has six phrases of seven notes', () => {
    const ph = getLesson('s3-04')!.exercise.phrases!;
    expect(ph).toHaveLength(6);
    expect(ph.every((p) => p.endNote - p.startNote === 6)).toBe(true);
  });
  it('spans: Twinkle 9, Frère Jacques 14 (does not fit 13)', () => {
    const span = (id: string) => {
      const o = getLesson(id)!.exercise.notes.map((n) => n.offset);
      return Math.max(...o) - Math.min(...o);
    };
    expect(span('s3-04')).toBe(9);
    expect(span('s3-05')).toBe(14);
    expect(fit(getLesson('s3-05')!.exercise, { lowMidi: 45, highMidi: 58 }).ok).toBe(false);
  });
  it('Happy Birthday: three beats a bar, span 12, four lines each slicing from 0', () => {
    const lesson = getLesson('s3-06')!;
    expect(lesson.exercise.beatsPerBar).toBe(3);
    const o = lesson.exercise.notes.map((n) => n.offset);
    expect(Math.max(...o) - Math.min(...o)).toBe(12);
    const f = fit(lesson.exercise, { lowMidi: 45, highMidi: 64 });
    if (!f.ok) throw new Error('fit');
    const ph = lesson.exercise.phrases!;
    expect(ph.map((p) => p.endNote - p.startNote + 1)).toEqual([6, 6, 7, 6]);
    for (const p of ph) expect(slicePhrase(f.exercise, p).notes[0].startSec).toBe(0);
  });
  it('a three-beat lesson accents every third click and shows three beat dots; the lead-in stays 4 clicks', () => {
    const f = fit(getLesson('s3-06')!.exercise, { lowMidi: 45, highMidi: 64 });
    if (!f.ok) throw new Error('fit');
    const tl = buildTimeline(f.exercise, { playStartNote: false, metronome: true }, 0);
    expect(tl.leadInClicks).toHaveLength(4);
    expect(tl.exerciseClicks.slice(0, 7).map((c) => c.accent)).toEqual([true, false, false, true, false, false, true]);
    const html = renderToStaticMarkup(createElement(BeatIndicator, { beatsPerBar: 3, beatInBar: 0, countInRemaining: 0 }));
    expect(html.match(/data-testid="beat-dot-\d"/g)).toHaveLength(3);
  });
  it('slicing a real phrase gives its length', () => {
    const lesson = getLesson('s3-01')!;
    const f = fit(lesson.exercise, { lowMidi: 40, highMidi: 60 });
    if (!f.ok) throw new Error('fit');
    const s = slicePhrase(f.exercise, lesson.exercise.phrases![2]);
    expect(s.notes).toHaveLength(8);
    expect(s.totalSec).toBeCloseTo(4 * (60 / 72));
  });
});
