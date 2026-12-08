import { describe, expect, it } from 'vitest';
// @ts-expect-error The script is plain JavaScript with no type declarations.
import { cssFilesToCheck, findCssViolations } from './lint-css.mjs';

describe('lint:css', () => {
  it('finds no raw hex, rgb() or px font sizes in screen and component CSS (the #/dev/* screens are exempt)', () => {
    const bad = findCssViolations() as { file: string; line: number; rule: string; text: string }[];
    expect(bad.map((v) => `${v.file}:${v.line} ${v.rule}: ${v.text}`)).toEqual([]);
  });

  it('checks the screens and components, the app shell and index.css, but not the token file', () => {
    const files = (cssFilesToCheck() as string[]).map((f) => f.replace(/\\/g, '/'));
    expect(files.some((f) => f.endsWith('src/index.css'))).toBe(true);
    expect(files.some((f) => f.endsWith('src/ui/screens/Lesson.css'))).toBe(true);
    expect(files.some((f) => f.endsWith('src/ui/components/kit/kit.css'))).toBe(true);
    expect(files.some((f) => f.endsWith('src/styles/tokens.css'))).toBe(false);
  });
});
