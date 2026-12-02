import { describe, expect, it } from 'vitest';
import { nextRetryHelp, rollsNewKey } from './retryKey';

describe('rollsNewKey', () => {
  const base = { levels: true, mastery: true };
  it('rolls on a pass at Practise and Prove', () => {
    expect(rollsNewKey({ ...base, level: 'practise', passed: true })).toBe(true);
    expect(rollsNewKey({ ...base, level: 'prove', passed: true })).toBe(true);
  });
  it('does not roll on a fail or a silent take', () => {
    expect(rollsNewKey({ ...base, level: 'practise', passed: false })).toBe(false);
    expect(rollsNewKey({ ...base, level: 'prove', passed: false })).toBe(false);
  });
  it('never rolls at Learn', () => {
    expect(rollsNewKey({ ...base, level: 'learn', passed: true })).toBe(false);
    expect(rollsNewKey({ ...base, level: 'learn', passed: false })).toBe(false);
  });
  it('a mastery lesson without levels rolls on a pass only', () => {
    const o = { levels: false, level: 'learn' as const, mastery: true };
    expect(rollsNewKey({ ...o, passed: true })).toBe(true);
    expect(rollsNewKey({ ...o, passed: false })).toBe(false);
    expect(rollsNewKey({ ...o, mastery: false, passed: true })).toBe(false);
  });
});

describe('nextRetryHelp', () => {
  it('is set by a Practise fail and kept while failing', () => {
    expect(nextRetryHelp(false, { level: 'practise', passed: false })).toBe(true);
    expect(nextRetryHelp(true, { level: 'practise', passed: false })).toBe(true);
  });
  it('is cleared by a pass, a level change or a reset', () => {
    expect(nextRetryHelp(true, { level: 'practise', passed: true })).toBe(false);
    expect(nextRetryHelp(true, null)).toBe(false);
  });
  it('is never set at Prove or Learn', () => {
    expect(nextRetryHelp(false, { level: 'prove', passed: false })).toBe(false);
    expect(nextRetryHelp(false, { level: 'learn', passed: false })).toBe(false);
  });
});
