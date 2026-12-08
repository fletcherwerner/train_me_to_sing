import { describe, expect, it } from 'vitest';
import { describeCents, describeMatchLine, describeReason, shortMatchReason } from './describeReason';
import type { MatchDescription } from '../core/scoring/matchScoring';

const d = (over: Partial<MatchDescription>): MatchDescription => ({
  foundInSec: null,
  onAfterFound: null,
  typicalCents: null,
  wrongOctave: false,
  accuracy: 0,
  ...over,
});

describe('describeCents', () => {
  it('uses the bands from S09', () => {
    expect(describeCents(5)).toBe('right on');
    expect(describeCents(-15)).toBe('a little flat');
    expect(describeCents(40)).toBe('sharp');
    expect(describeCents(-70)).toBe('far flat');
    expect(describeCents(100)).toBe('about a semitone sharp');
    expect(describeCents(300)).toBe('far sharp');
  });
});

describe('shortMatchReason', () => {
  const miss = (typicalCents: number) =>
    shortMatchReason({ matched: false, timeToMatchSec: null, reason: 'wrong-note' }, d({ typicalCents }));
  it('sizes the miss by the S09 bands, in low and high', () => {
    expect(miss(-20)).toBe('A little low (20 cents)');
    expect(miss(45)).toBe('High (45 cents)');
    expect(miss(-70)).toBe('Far low (70 cents)');
    expect(miss(-100)).toBe('About a semitone low (100 cents)');
    expect(miss(300)).toBe('Far high (300 cents)');
  });
});

describe('describeReason', () => {
  const note = (medianCents: number) =>
    describeReason({
      index: 0,
      targetMidi: 60,
      hit: false,
      reason: 'wrong-note',
      medianCents,
      heldFraction: 0,
      onsetErrorMs: null,
    });
  it('words a melody pitch miss like a "find one note" chip', () => {
    for (const cents of [-26, 45, -70, -100, 300]) {
      expect(note(cents)).toBe(
        shortMatchReason({ matched: false, timeToMatchSec: null, reason: 'wrong-note' }, d({ typicalCents: cents })),
      );
    }
    expect(note(-70)).toBe('Far low (70 cents)');
    expect(note(300)).toBe('Far high (300 cents)');
  });
});

describe('describeMatchLine', () => {
  it('matched', () => {
    expect(
      describeMatchLine(
        { matched: true, timeToMatchSec: 1.2 },
        d({ foundInSec: 1.2, onAfterFound: 0.85, typicalCents: -15 }),
      ),
    ).toBe('✓ Found in 1.2 s · on the note 85% after that · a little flat (−15 cents)');
  });
  it('not matched, wrong note', () => {
    expect(
      describeMatchLine({ matched: false, timeToMatchSec: null, reason: 'wrong-note' }, d({ typicalCents: 100 })),
    ).toBe('✗ Not found · mostly about a semitone sharp (+100 cents)');
  });
  it('not matched, silent', () => {
    expect(describeMatchLine({ matched: false, timeToMatchSec: null, reason: 'silent' }, d({}))).toBe(
      '✗ Not found · We did not hear you sing.',
    );
  });
});
