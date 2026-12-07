import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrast, distance, parseTokens, simulate, type Rgb } from './colors';

const css = readFileSync(join(process.cwd(), 'src', 'styles', 'tokens.css'), 'utf8');
const themes = parseTokens(css);

/** [foreground, background, minimum ratio, what it is]. Body text is 4.5:1; controls and meaningful graphics are 3:1. */
const PAIRS: [string, string, number, string][] = [
  ['text', 'bg', 4.5, 'body text on the page'],
  ['text', 'surface', 4.5, 'body text on a card'],
  ['text', 'surface-2', 4.5, 'body text on a raised or inset area'],
  ['muted', 'bg', 4.5, 'secondary text on the page'],
  ['muted', 'surface', 4.5, 'secondary text on a card'],
  ['muted', 'surface-2', 4.5, 'secondary text on an inset area'],
  ['faint', 'bg', 4.5, 'faint text on the page'],
  ['faint', 'surface', 4.5, 'faint text on a card'],
  ['on-primary', 'primary', 4.5, 'text on a primary button'],
  ['primary', 'bg', 4.5, 'primary-coloured text and links on the page'],
  ['primary', 'surface', 4.5, 'primary-coloured text and links on a card'],
  ['on-accent', 'accent', 4.5, 'text on the accent'],
  ['on-accent-soft', 'accent-soft', 4.5, 'text on the soft accent'],
  ['on-hit-soft', 'hit-soft', 4.5, 'text on a hit'],
  ['on-miss-soft', 'miss-soft', 4.5, 'text on a miss'],
  ['on-danger', 'danger', 4.5, 'text on a danger button'],
  ['danger', 'surface', 4.5, 'danger-coloured text'],
  ['hit', 'bg', 3, 'a hit mark on the page'],
  ['hit', 'surface', 3, 'a hit mark on a card'],
  ['hit', 'hit-soft', 3, 'a hit border on its soft fill'],
  ['miss', 'bg', 3, 'a miss mark on the page'],
  ['miss', 'surface', 3, 'a miss mark on a card'],
  ['miss', 'miss-soft', 3, 'a miss border on its soft fill'],
  ['accent', 'bg', 3, 'the accent on the page'],
  ['accent', 'surface', 3, 'the accent on a card'],
  ['border-strong', 'bg', 3, 'a control edge on the page'],
  ['border-strong', 'surface', 3, 'a control edge on a card'],
  ['focus', 'bg', 3, 'the focus ring on the page'],
  ['focus', 'surface', 3, 'the focus ring on a card'],
  ['target', 'graph-bg', 3, 'the target line on the graph'],
  ['sung', 'graph-bg', 3, 'your voice on the graph'],
  ['target', 'key-white', 3, 'the target key on a white key'],
  ['sung', 'key-white', 3, 'your voice on a white key'],
  ['hit', 'key-white', 3, 'a matched key on a white key'],
  ['key-outline', 'key-white', 3, 'the piano key edge'],
  ['primary', 'graph-bg', 3, 'the now line on the graph'],
  ['graph-fg', 'graph-bg', 4.5, 'graph labels'],
  ['target', 'surface', 3, 'the guide line on the note guide'],
  ['sung', 'surface', 3, 'the guide dot on the note guide'],
  ['banner-fg', 'banner-bg', 4.5, 'text on the update banner'],
  ['warn-fg', 'warn-bg', 4.5, 'text on a notice'],
];

describe.each(['light', 'dark'] as const)('colour contrast (%s)', (scheme) => {
  const t = themes[scheme];
  it.each(PAIRS)('%s on %s is at least %s:1 (%s)', (fg, bg, min) => {
    expect(t[fg], `--${fg} is defined`).toBeDefined();
    expect(t[bg], `--${bg} is defined`).toBeDefined();
    expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(min);
  });

  it('keeps the target and your voice distinct for deuteranopia and protanopia', () => {
    const kinds = ['normal', 'deuteranopia', 'protanopia'] as const;
    for (const kind of kinds) {
      const a: Rgb = simulate(t.target, kind);
      const b: Rgb = simulate(t.sung, kind);
      expect(distance(a, b), `${kind}: target vs sung`).toBeGreaterThanOrEqual(70);
    }
  });

  it('keeps hit and miss distinct from each other, and a miss distinct from danger', () => {
    expect(distance(t.hit, t.miss)).toBeGreaterThanOrEqual(70);
    expect(distance(t.miss, t.danger)).toBeGreaterThanOrEqual(25);
  });
});

describe('the token file', () => {
  it('has a dark value for every colour that has a light value', () => {
    const missing = Object.keys(themes.light).filter((k) => !(k in themes.dark) && themes.dark.__same?.[0] !== k);
    // Colours that do not change between schemes are allowed; list them so a new colour is a deliberate choice.
    expect(missing.sort()).toEqual([]);
  });
});
