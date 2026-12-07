// Escalation: what the driver does when the coder reports BLOCKED - NEEDS OWNER, before it asks the owner.
// README.md, section 5 "Escalation before the owner".
//
// 1. The driver runs the four checks itself (no 10-minute tool limit), on a quiet machine, and re-runs failing
//    end-to-end spec files once to tell flaky or environmental failures from real ones. It writes checks.md.
// 2. The epic-triage agent reads the blocker and checks.md, investigates, and writes triage.md with
//    **Verdict:** RESOLVED (instructions for the coder) or **Verdict:** NEEDS OWNER (a decision only the owner can make).
// 3. RESOLVED: the blocked report is set aside and the coder redoes the turn with the triage. NEEDS OWNER: the loop stops.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT, read, rel, sections, turnDir } from './comms.mjs';

export const TRIAGE_FILE = 'triage.md';
export const CHECKS_FILE = 'checks.md';
export const TRIAGE_VERDICTS = ['RESOLVED', 'NEEDS OWNER'];
const TRIAGE_HEADINGS = ['Summary', 'Evidence', 'Classification'];

/** How many escalations an epic gets: one per turn, and at most this many until the owner next answers. */
export const MAX_ESCALATIONS = Number(process.env.TMTS_MAX_ESCALATIONS || 2);

/** Whether a blocker in `turn` may be escalated, given the loop state's `escalations` map ({ turn: count }). */
export function mayEscalate(escalations = {}, turn, { max = MAX_ESCALATIONS, disabled = process.env.TMTS_ESCALATE === '0' } = {}) {
  if (disabled) return { ok: false, why: 'escalation is turned off (TMTS_ESCALATE=0)' };
  if ((escalations[turn] || 0) >= 1) return { ok: false, why: `turn ${turn} was already escalated once and the coder is blocked again` };
  const total = Object.values(escalations).reduce((a, b) => a + b, 0);
  if (total >= max) return { ok: false, why: `${total} escalations since the owner last answered (limit ${max})` };
  return { ok: true };
}

// ---------- check output parsing ----------

const stripAnsi = (s) => s.replace(/\x1b\[[0-9;]*m/g, '');

/** Counts and failing tests from Playwright's line or list reporter output. */
export function parsePlaywright(text) {
  const t = stripAnsi(text);
  const count = (word) => {
    const all = [...t.matchAll(new RegExp(`^\\s*(\\d+) ${word}\\b`, 'gm'))];
    return all.length ? Number(all.at(-1)[1]) : 0;
  };
  const failures = [];
  // The final summary lists each failed (and flaky) test indented under "N failed", until the next count line.
  const lines = t.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*\d+ (failed|flaky)\b/.test(lines[i])) continue;
    for (let j = i + 1; j < lines.length && !/^\s*\d+ (passed|failed|skipped|flaky|did not run|interrupted)\b/.test(lines[j]); j++) {
      const m = /\[\w+\] › (\S+?):(\d+):\d+ › (.+?)\s*[─-]*\s*$/.exec(lines[j]);
      if (m) failures.push({ file: m[1], line: Number(m[2]), title: m[3].trim(), kind: /flaky/.test(lines[i]) ? 'flaky' : 'failed' });
    }
  }
  return { passed: count('passed'), failed: count('failed'), skipped: count('skipped'), flaky: count('flaky'), failures };
}

/** Counts from Vitest's summary ("Tests  2 failed | 784 passed (786)"). */
export function parseVitest(text) {
  const line = stripAnsi(text).split('\n').reverse().find((l) => /^\s*Tests\s+/.test(l)) || '';
  const n = (w) => Number(new RegExp(`(\\d+) ${w}`).exec(line)?.[1] || 0);
  return { passed: n('passed'), failed: n('failed'), skipped: n('skipped') };
}

/** True when the 1-minute load is above 75% of the cores. Audio specs fail on a busy machine ("Sound is paused"). */
export function machineBusy(load = os.loadavg()[0], cores = os.cpus().length) {
  return load / Math.max(1, cores) > 0.75;
}

// ---------- running the checks ----------

export const CHECKS = [
  { id: 'lint', cmd: 'npm run lint', args: ['run', 'lint'] },
  { id: 'unit', cmd: 'npm test', args: ['test'] },
  { id: 'build', cmd: 'npm run build', args: ['run', 'build'] },
  { id: 'e2e', cmd: 'npm run test:e2e', args: ['run', 'test:e2e', '--', '--reporter=line'] },
];

function run(args, { cwd, timeoutMs, logFile }) {
  const started = Date.now();
  return new Promise((resolve) => {
    const child = spawn('npm', args, { cwd, env: { ...process.env, CI: '1', FORCE_COLOR: '0' }, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill('SIGTERM'); }, timeoutMs);
    const done = (code) => {
      clearTimeout(timer);
      fs.writeFileSync(logFile, out);
      resolve({ code, out, timedOut, minutes: (Date.now() - started) / 60000 });
    };
    child.on('error', () => done(-1));
    child.on('close', done);
  });
}

async function waitForQuiet({ maxWaitMs, log, sleep }) {
  const until = Date.now() + maxWaitMs;
  while (machineBusy() && Date.now() < until) {
    log(`machine busy (load ${os.loadavg()[0].toFixed(1)} on ${os.cpus().length} cores); waiting before the end-to-end run`);
    await sleep(30_000);
  }
  return { load: os.loadavg()[0], cores: os.cpus().length, busy: machineBusy() };
}

/**
 * Runs every check on the current branch and returns the results. Logs go to `.driver-logs/<epic>/`.
 * Failing end-to-end spec files are run once more on their own.
 */
export async function runChecks(epic, turn, {
  root = ROOT,
  log = () => {},
  timeoutMs = Number(process.env.TMTS_CHECK_TIMEOUT_MIN || 60) * 60_000,
  quietWaitMs = Number(process.env.TMTS_QUIET_WAIT_MIN || 10) * 60_000,
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
} = {}) {
  const logDir = path.join(root, '.driver-logs', epic);
  fs.mkdirSync(logDir, { recursive: true });
  const prefix = `turn-${String(turn).padStart(2, '0')}-check`;
  const results = [];
  let machine = null;
  for (const c of CHECKS) {
    if (c.id === 'e2e') machine = await waitForQuiet({ maxWaitMs: quietWaitMs, log, sleep });
    log(`${epic} T${turn} escalation: running \`${c.cmd}\``);
    const logFile = path.join(logDir, `${prefix}-${c.id}.log`);
    const r = await run(c.args, { cwd: root, timeoutMs, logFile });
    const res = { ...c, code: r.code, timedOut: r.timedOut, minutes: r.minutes, log: rel(logFile) };
    if (c.id === 'unit') res.counts = parseVitest(r.out);
    if (c.id === 'e2e') {
      res.counts = parsePlaywright(r.out);
      const files = [...new Set(res.counts.failures.filter((f) => f.kind === 'failed').map((f) => f.file))];
      if (files.length) {
        log(`${epic} T${turn} escalation: re-running ${files.length} failing spec file(s) on their own`);
        const reLog = path.join(logDir, `${prefix}-e2e-rerun.log`);
        const rr = await run(['run', 'test:e2e', '--', '--reporter=line', ...files], { cwd: root, timeoutMs, logFile: reLog });
        const again = parsePlaywright(rr.out);
        const stillFailing = new Set(again.failures.filter((f) => f.kind === 'failed').map((f) => `${f.file}:${f.line}`));
        res.rerun = { log: rel(reLog), counts: again };
        for (const f of res.counts.failures) if (f.kind === 'failed') f.rerun = stillFailing.has(`${f.file}:${f.line}`) ? 'failed again' : 'passed alone';
      }
    }
    log(`${epic} T${turn} escalation: \`${c.cmd}\` ${r.code === 0 ? 'passed' : r.timedOut ? 'timed out' : 'failed'} (${r.minutes.toFixed(1)} min)`);
    results.push(res);
  }
  return { results, machine };
}

/** checks.md: what the driver ran, so the triage agent and the coder work from real results. */
export function checksMarkdown(epic, turn, { results, machine }) {
  const rows = results.map((r) => {
    const counts = r.counts
      ? Object.entries(r.counts).filter(([k, v]) => typeof v === 'number' && v > 0).map(([k, v]) => `${v} ${k}`).join(', ')
      : '';
    const result = r.code === 0 ? 'pass' : r.timedOut ? 'fail (timed out)' : 'fail';
    return `| \`${r.cmd}\` | ${result} | ${counts || '—'} | ${r.minutes.toFixed(1)} min | \`${r.log}\` |`;
  });
  const e2e = results.find((r) => r.id === 'e2e');
  const fails = (e2e?.counts?.failures || []).map(
    (f) => `| \`${f.file}:${f.line}\` | ${f.title.replace(/\|/g, '/')} | ${f.kind === 'flaky' ? 'flaky (passed on retry)' : f.rerun || 'not re-run'} |`,
  );
  return `# ${epic} — Turn ${turn} — Driver checks

Run by the driver after the coder reported a blocker, before triage. Not an agent's report.

**Machine before the end-to-end run:** load ${machine ? `${machine.load.toFixed(1)} on ${machine.cores} cores${machine.busy ? ' (still busy after waiting)' : ' (quiet)'}` : 'not measured'}

## Results

| Command | Result | Counts | Time | Log |
|---------|--------|--------|------|-----|
${rows.join('\n')}

## End-to-end failures

${fails.length ? `"Passed alone" means the spec file passed when run again by itself: likely load or ordering, not the code.\n\n| Test | Title | Re-run |\n|------|-------|--------|\n${fails.join('\n')}` : 'None.'}
`;
}

export function writeChecks(epic, turn, data) {
  const file = path.join(turnDir(epic, turn), CHECKS_FILE);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, checksMarkdown(epic, turn, data));
  return file;
}

// ---------- the triage report ----------

export function parseTriage(text) {
  const verdicts = [...text.matchAll(/^\*\*Verdict:\*\*\s*(.+?)\s*$/gm)].map((m) => m[1]);
  return { verdicts, verdict: verdicts[0], sections: sections(text) };
}

export function validateTriage(epic, turn) {
  const file = path.join(turnDir(epic, turn), TRIAGE_FILE);
  const label = `${epic} turn ${turn} ${TRIAGE_FILE}`;
  const text = read(file);
  if (text === null) return { errors: [`${rel(file)} does not exist`] };
  const t = parseTriage(text);
  const errors = [];
  if (t.verdicts.length !== 1) errors.push(`${label}: need exactly one "**Verdict:** ..." line, found ${t.verdicts.length}`);
  else if (!TRIAGE_VERDICTS.includes(t.verdict)) errors.push(`${label}: verdict "${t.verdict}" must be one of: ${TRIAGE_VERDICTS.join(' | ')}`);
  const need = [...TRIAGE_HEADINGS, t.verdict === 'NEEDS OWNER' ? 'Decision needed' : 'Resolution'];
  for (const h of need) if (!(t.sections[h] || '').trim()) errors.push(`${label}: missing or empty section "## ${h}"`);
  return { errors, parsed: t };
}

/** The extra prompt for a coder redoing a turn after triage. */
export const triageNote = (epic, turn) =>
  `Your blocker for this turn was escalated and triaged. Read comms/${epic}/turn-${String(turn).padStart(2, '0')}/${TRIAGE_FILE} and ${CHECKS_FILE} first, ` +
  'and follow the Resolution: it is the answer to your blocker. comms/<epic>/OWNER-NOTES.md still overrides it. ' +
  'Do not report the same blocker again unless the triage is wrong about a fact you can show.';
