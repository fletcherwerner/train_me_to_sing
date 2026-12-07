// Escalation before the owner. Run with: npm run test:harness
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tmts-esc-'));
process.env.TMTS_ROOT = tmp;
const esc = await import('../lib/escalate.mjs');
const rules = await import('../lib/rules.mjs');

const E = 'E19';
const write = (rel, text) => {
  const f = path.join(tmp, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
};

// The tail of a real line-reporter run (E19 turn 1, 2026-12-07), shortened.
const PLAYWRIGHT = `[206/213] [chromium] › tests/e2e/stage1.spec.ts:231:3 › s1b-04 feedback levels › a failed Prove attempt stays at Prove
  1) [chromium] › tests/e2e/home.spec.ts:36:1 › Lessons lists lessons; perfect run shows passed 100% and persists

    Error: expect(locator).toBeVisible() failed

  3 failed
    [chromium] › tests/e2e/competition.spec.ts:213:5 › Competition (laptop) › leaving after a scored turn asks to confirm
    [chromium] › tests/e2e/hardening.spec.ts:204:3 › run fits the window: s1b-04 ───────────────────
    [chromium] › tests/e2e/home.spec.ts:36:1 › Lessons lists lessons; perfect run shows passed 100% and persists
  1 flaky
    [chromium] › tests/e2e/accuracy.spec.ts:51:5 › Accuracy (desktop) › perfect then flat40
  1 skipped
  203 passed (22.9m)
`;

test('parsePlaywright reads the counts and the failing tests from the final summary', () => {
  const r = esc.parsePlaywright(PLAYWRIGHT);
  assert.deepEqual([r.passed, r.failed, r.skipped, r.flaky], [203, 3, 1, 1]);
  assert.deepEqual(
    r.failures.map((f) => `${f.kind} ${f.file}:${f.line}`),
    ['failed tests/e2e/competition.spec.ts:213', 'failed tests/e2e/hardening.spec.ts:204', 'failed tests/e2e/home.spec.ts:36', 'flaky tests/e2e/accuracy.spec.ts:51'],
  );
  assert.equal(r.failures[1].title, 'run fits the window: s1b-04');
  assert.deepEqual(esc.parsePlaywright('  12 passed (1.0m)\n').failures, []);
});

test('parseVitest reads the Tests line', () => {
  assert.deepEqual(esc.parseVitest(' Test Files  65 passed (65)\n      Tests  2 failed | 784 passed (786)\n'), { passed: 784, failed: 2, skipped: 0 });
  assert.deepEqual(esc.parseVitest('\x1b[2m      Tests \x1b[22m 786 passed (786)'), { passed: 786, failed: 0, skipped: 0 });
});

test('a blocker is escalated once per turn, up to the limit, unless turned off', () => {
  assert.equal(esc.mayEscalate({}, 1, { max: 2, disabled: false }).ok, true);
  assert.match(esc.mayEscalate({ 1: 1 }, 1, { max: 2, disabled: false }).why, /already escalated/);
  assert.equal(esc.mayEscalate({ 1: 1 }, 2, { max: 2, disabled: false }).ok, true);
  assert.match(esc.mayEscalate({ 1: 1, 2: 1 }, 3, { max: 2, disabled: false }).why, /limit 2/);
  assert.match(esc.mayEscalate({}, 1, { disabled: true }).why, /TMTS_ESCALATE=0/);
});

test('the machine counts as busy above 75% load per core', () => {
  assert.equal(esc.machineBusy(6, 8), false);
  assert.equal(esc.machineBusy(6.5, 8), true);
});

test('checks.md shows each command and whether a failing spec passed alone', () => {
  const md = esc.checksMarkdown(E, 1, {
    machine: { load: 1.7, cores: 10, busy: false },
    results: [
      { cmd: 'npm run lint', code: 0, minutes: 0.4, log: '.driver-logs/E19/a.log' },
      {
        id: 'e2e', cmd: 'npm run test:e2e', code: 1, minutes: 22.9, log: '.driver-logs/E19/b.log',
        counts: { passed: 203, failed: 2, skipped: 1, flaky: 0, failures: [
          { file: 'tests/e2e/a.spec.ts', line: 3, title: 'x', kind: 'failed', rerun: 'passed alone' },
          { file: 'tests/e2e/b.spec.ts', line: 9, title: 'y | z', kind: 'failed', rerun: 'failed again' },
        ] },
      },
    ],
  });
  assert.match(md, /\| `npm run lint` \| pass \|/);
  assert.match(md, /\| `npm run test:e2e` \| fail \| 203 passed, 2 failed, 1 skipped \|/);
  assert.match(md, /`tests\/e2e\/a\.spec\.ts:3` \| x \| passed alone/);
  assert.match(md, /`tests\/e2e\/b\.spec\.ts:9` \| y \/ z \| failed again/);
  assert.match(md, /1\.7 on 10 cores \(quiet\)/);
});

const triage = (verdict, extra) => `# ${E} — Turn 1 — Triage

**Verdict:** ${verdict}

## Summary
s
## Blocker
b
## Evidence
e
## Classification
- Environment: audio specs passed alone.
${extra}`;

test('a triage needs one verdict, the core sections, and Resolution or Decision needed to match', () => {
  assert.match(esc.validateTriage(E, 1).errors[0], /does not exist/);
  write(`comms/${E}/turn-01/triage.md`, triage('RESOLVED', '## Resolution\n1. Fix the layout.\n'));
  assert.deepEqual(esc.validateTriage(E, 1).errors, []);
  assert.equal(esc.validateTriage(E, 1).parsed.verdict, 'RESOLVED');
  write(`comms/${E}/turn-01/triage.md`, triage('RESOLVED', '## Decision needed\nq\n'));
  assert.match(esc.validateTriage(E, 1).errors.join(), /"## Resolution"/);
  write(`comms/${E}/turn-01/triage.md`, triage('NEEDS OWNER', '## Resolution\n1. x\n## Decision needed\nWhich?\n'));
  assert.deepEqual(esc.validateTriage(E, 1).errors, []);
  write(`comms/${E}/turn-01/triage.md`, triage('APPROVED', '## Resolution\n1. x\n'));
  assert.match(esc.validateTriage(E, 1).errors.join(), /must be one of/);
});

test('guard: triage writes only its own file and does not commit', () => {
  const env = { TMTS_ROLE: 'epic-triage', TMTS_EPIC: E, TMTS_TURN: '1' };
  assert.equal(rules.checkWrite(path.join(tmp, 'comms', E, 'turn-01', 'triage.md'), env), null);
  assert.match(rules.checkWrite(path.join(tmp, 'comms', E, 'turn-01', 'coder.md'), env), /only comms\/E19\/turn-01\/triage\.md/);
  assert.match(rules.checkWrite(path.join(tmp, 'src', 'a.ts'), env), /only/);
  assert.match(rules.checkWrite(path.join(tmp, 'comms', E, 'OWNER-NOTES.md'), env), /only/);
  assert.match(rules.checkBash('git commit -m "x"', { ...env, TMTS_TEST_BRANCH: 'epic/E19' }, () => []), /does not commit/);
});

test('the coder is told to follow the triage when it redoes the turn', () => {
  assert.match(esc.triageNote(E, 1), /comms\/E19\/turn-01\/triage\.md/);
});
