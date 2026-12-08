// Fails on raw colours and px font sizes in screen and component CSS (E19 A).
// All colour, type, spacing, radius, elevation and motion values come from src/styles/tokens.css.
// `#/dev/*` screens (src/ui/screens/dev/) are exempt. Font sizes inside SVG artwork are in viewBox units, not CSS px:
// mark such a line with `/* svg-units */` to allow it.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Run from the project root (npm scripts and vitest both do). The test environment has no file: URL for this module.
const ROOT = resolve(process.cwd());
const SELF = import.meta.url.startsWith('file:') ? fileURLToPath(import.meta.url) : '';
const TOKENS = join('src', 'styles', 'tokens.css');
const HEX = /#[0-9a-fA-F]{3,8}\b/;
const FUNC = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\s*\(/i;
const PX_FONT = /font(?:-size)?\s*:\s*[^;{}]*\b\d+(?:\.\d+)?px/i;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith('.css')) out.push(p);
  }
  return out;
}

/** The CSS files that must use tokens: everything under src/ui and src/app, and src/index.css (not tokens.css or dev/). */
export function cssFilesToCheck(root = ROOT) {
  const files = [join(root, 'src', 'index.css'), ...walk(join(root, 'src', 'ui')), ...walk(join(root, 'src', 'app'))];
  return files.filter((f) => !relative(root, f).includes(`${sep}dev${sep}`) && relative(root, f) !== TOKENS);
}

/** Returns `{ file, line, text, rule }` for every violation. */
export function findCssViolations(root = ROOT) {
  const found = [];
  for (const file of cssFilesToCheck(root)) {
    const lines = readFileSync(file, 'utf8').split('\n');
    let inComment = false;
    lines.forEach((raw, i) => {
      // Ignore text inside comments, so a note such as "was #fafafa" does not count.
      let line = raw;
      if (inComment) {
        const end = line.indexOf('*/');
        if (end < 0) return;
        line = line.slice(end + 2);
        inComment = false;
      }
      const allowSvg = line.includes('svg-units');
      line = line.replace(/\/\*.*?\*\//g, '');
      const open = line.indexOf('/*');
      if (open >= 0) {
        line = line.slice(0, open);
        inComment = true;
      }
      const rel = relative(root, file);
      if (HEX.test(line)) found.push({ file: rel, line: i + 1, text: raw.trim(), rule: 'raw hex colour' });
      if (FUNC.test(line)) found.push({ file: rel, line: i + 1, text: raw.trim(), rule: 'raw colour function' });
      if (PX_FONT.test(line) && !allowSvg) found.push({ file: rel, line: i + 1, text: raw.trim(), rule: 'px font size' });
    });
  }
  return found;
}

if (SELF && process.argv[1] && resolve(process.argv[1]) === SELF) {
  const bad = findCssViolations();
  for (const v of bad) console.error(`${v.file}:${v.line}: ${v.rule}: ${v.text}`);
  if (bad.length > 0) {
    console.error(`\n${bad.length} CSS violation(s). Use a token from src/styles/tokens.css.`);
    process.exit(1);
  }
  console.log('lint:css: no raw colours or px font sizes outside the tokens.');
}
