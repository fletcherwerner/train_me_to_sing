/** Colour maths for the contrast tests (E19 A1). Not used by the app at run time. */

export type Rgb = [number, number, number];
export type Theme = Record<string, Rgb> & { __same?: string[] };

const hex = (h: string): Rgb => {
  const s = h.replace('#', '');
  const full = s.length === 3 ? [...s].map((c) => c + c).join('') : s;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
};

/** Reads colour tokens (#hex values) out of the light block and the dark block of tokens.css. */
export function parseTokens(css: string): { light: Theme; dark: Theme } {
  const dark = css.indexOf('prefers-color-scheme: dark');
  const lightText = css.slice(0, dark);
  const darkText = css.slice(dark);
  const read = (text: string): Theme => {
    const out: Theme = {} as Theme;
    for (const m of text.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{3,6})\s*;/g)) out[m[1]] = hex(m[2]);
    return out;
  };
  const light = read(lightText);
  const darkTheme = read(darkText);
  // Anything the dark block does not override keeps its light value.
  const merged: Theme = { ...light, ...darkTheme } as Theme;
  merged.__same = Object.keys(light).filter((k) => !(k in darkTheme));
  return { light, dark: merged };
}

const lin = (v: number) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: Rgb, b: Rgb): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Straight-line distance in sRGB (0 to 441). */
export function distance(a: Rgb, b: Rgb): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

// Colour-vision-deficiency simulation (Machado et al. 2009, severity 1.0), applied in linear RGB.
const MATRICES = {
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
} as const;

const delin = (v: number) => {
  const c = Math.min(1, Math.max(0, v));
  return Math.round((c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) * 255);
};

/** How a colour looks to someone with the given kind of colour blindness. */
export function simulate(c: Rgb, kind: 'normal' | 'deuteranopia' | 'protanopia'): Rgb {
  if (kind === 'normal') return c;
  const m = MATRICES[kind];
  const l = [lin(c[0]), lin(c[1]), lin(c[2])];
  return [0, 1, 2].map((i) => delin(m[i][0] * l[0] + m[i][1] * l[1] + m[i][2] * l[2])) as Rgb;
}
