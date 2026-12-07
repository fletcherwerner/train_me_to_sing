import { beforeEach, describe, expect, it } from 'vitest';
import { labelForPath, previousPath, recordNavigation, resetNavTrail } from './navTrail';
import { documentTitle, parentTab, screenTitle } from './routeMeta';

describe('nav trail', () => {
  beforeEach(resetNavTrail);

  it('starts with no previous screen', () => {
    recordNavigation('POP', '/lesson/s1a-01');
    expect(previousPath()).toBeNull();
  });

  it('remembers where a push came from, and forgets it on back', () => {
    recordNavigation('POP', '/');
    recordNavigation('PUSH', '/lesson/s1a-01');
    expect(previousPath()).toBe('/');
    recordNavigation('POP', '/');
    expect(previousPath()).toBeNull();
  });

  it('a replace (a tab switch) does not grow the trail', () => {
    recordNavigation('POP', '/');
    recordNavigation('REPLACE', '/lessons');
    recordNavigation('REPLACE', '/progress');
    expect(previousPath()).toBeNull();
    recordNavigation('PUSH', '/settings/calibrate');
    expect(previousPath()).toBe('/progress');
  });

  it('names screens for the back button', () => {
    expect(labelForPath('/')).toBe('Today');
    expect(labelForPath('/lessons')).toBe('Lessons');
    expect(labelForPath('/fun/competition')).toBe('Competition');
    expect(labelForPath('/nowhere')).toBeNull();
    expect(labelForPath(null)).toBeNull();
  });
});

describe('route meta', () => {
  it('titles every route as "<Screen> · Train Me To Sing"', () => {
    expect(documentTitle('/')).toBe('Today · Train Me To Sing');
    expect(documentTitle('/lessons')).toBe('Lessons · Train Me To Sing');
    expect(documentTitle('/progress')).toBe('Progress · Train Me To Sing');
    expect(documentTitle('/settings')).toBe('Settings · Train Me To Sing');
    expect(documentTitle('/practice')).toBe("Today's practice · Train Me To Sing");
    expect(documentTitle('/fun/competition')).toBe('Competition · Train Me To Sing');
    expect(documentTitle('/no/such/page')).toBe('Not found · Train Me To Sing');
  });

  it('names a lesson by its title', () => {
    expect(screenTitle('/lesson/s1a-01')).not.toBe('Lesson');
    expect(screenTitle('/lesson/does-not-exist')).toBe('Lesson');
  });

  it('gives each focused screen a parent tab', () => {
    expect(parentTab('/lesson/s1a-01')).toBe('/lessons');
    expect(parentTab('/import')).toBe('/lessons');
    expect(parentTab('/mic-check')).toBe('/settings');
    expect(parentTab('/settings/calibrate')).toBe('/settings');
    expect(parentTab('/range')).toBe('/');
    expect(parentTab('/practice')).toBe('/');
    expect(parentTab('/fun/competition')).toBe('/');
  });
});
