// Scan fixes: what the driver does when the PII and security scan blocks one of its own commits, before it asks the owner.
// README.md, section 5 "PII and security scan", "When the scan blocks the driver".
//
// Only agent output in a turn folder (comms/<epic>/turn-<nn>/) is fixed, and only two ways:
// - an artefact (a log, a script, data: anything that is not a .md report) with personal data is moved out of the repo
//   to .driver-logs/<epic>/, which is never committed;
// - the owner's home folder in a .md report is written as ~.
// Secrets, and every other finding, still stop the loop: a leaked secret needs the owner (it may need rotating),
// and personal data in source, tests or planning is the coder's or the owner's to remove.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT } from './comms.mjs';

const TURN_FILE = /^comms\/([^/]+)\/turn-(\d{2})\/(.+)$/;

/** Splits findings into fixes the driver may make and findings that still need the owner. */
export function planScanFixes(findings) {
  const fixes = new Map(); // file -> { file, action, epic, turn, rel }
  const rest = [];
  for (const f of findings) {
    const m = TURN_FILE.exec(f.file);
    if (!m || f.kind === 'secret') { rest.push(f); continue; }
    const [, epic, turn, relPath] = m;
    const isReport = relPath.endsWith('.md');
    if (isReport && f.rule !== 'home-path') { rest.push(f); continue; }
    const action = isReport ? 'redact-home' : 'move-out';
    if (!fixes.has(f.file)) fixes.set(f.file, { file: f.file, action, epic, turn, rel: relPath });
  }
  // A file with a finding that cannot be fixed is left alone, so the owner sees all of its findings.
  for (const f of rest) fixes.delete(f.file);
  return { fixes: [...fixes.values()], rest };
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Applies the planned fixes. Returns one line per fix, for the commit message and the log. */
export function applyScanFixes(fixes, { root = ROOT, home = os.homedir() } = {}) {
  const done = [];
  for (const x of fixes) {
    const abs = path.join(root, x.file);
    if (!fs.existsSync(abs)) continue;
    if (x.action === 'move-out') {
      const dest = path.join(root, '.driver-logs', x.epic, `turn-${x.turn}-${x.rel.replace(/[\\/]/g, '-')}`);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.renameSync(abs, dest);
      done.push(`moved ${x.file} to ${path.relative(root, dest)} (not committed)`);
    } else {
      const text = fs.readFileSync(abs, 'utf8');
      const next = text.replace(new RegExp(escapeRe(home) + '(?![A-Za-z0-9._-])', 'g'), '~');
      if (next !== text) {
        fs.writeFileSync(abs, next);
        done.push(`wrote the home folder as ~ in ${x.file}`);
      }
    }
  }
  return done;
}
