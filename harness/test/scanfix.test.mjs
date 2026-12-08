// What the driver fixes itself when the scan blocks one of its commits. Run with: npm run test:harness
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tmts-scanfix-'));
process.env.TMTS_ROOT = tmp;
process.env.TMTS_PII_TERMS = path.join(tmp, 'no-terms');
const s = await import('../lib/scan.mjs');
const fx = await import('../lib/scanfix.mjs');

// Built from parts so this file does not itself hold a home path.
const HOME = ['', 'Users', 'owner1'].join('/');
const git = (...a) => spawnSync('git', a, { cwd: tmp, encoding: 'utf8' });
const write = (rel, text) => {
  fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true });
  fs.writeFileSync(path.join(tmp, rel), text);
};
const f = (file, rule = 'home-path', kind = 'pii') => ({ file, line: 1, rule, kind, excerpt: '…' });

test('only agent output in a turn folder is fixed; secrets and everything else still stop', () => {
  const { fixes, rest } = fx.planScanFixes([
    f('comms/E19/turn-03/ui-scripts/e2e.log'),
    f('comms/E19/turn-03/ui-scripts/e2e.log'),
    f('comms/E19/turn-03/ui-review.md'),
    f('comms/E19/turn-03/plan-review.md', 'email'),
    f('comms/E19/turn-03/ui-scripts/run.log', 'github-token', 'secret'),
    f('comms/E19/turn-03/ui-scripts/run.log'),
    f('src/a.ts'),
    f('comms/E19/OWNER-NOTES.md'),
  ]);
  assert.deepEqual(fixes.map((x) => `${x.action} ${x.file}`), [
    'move-out comms/E19/turn-03/ui-scripts/e2e.log',
    'redact-home comms/E19/turn-03/ui-review.md',
  ]);
  // A file with any finding that cannot be fixed is left whole for the owner.
  assert.deepEqual(rest.map((x) => x.file), [
    'comms/E19/turn-03/plan-review.md',
    'comms/E19/turn-03/ui-scripts/run.log',
    'src/a.ts',
    'comms/E19/OWNER-NOTES.md',
  ]);
});

test('the fixes clear a blocked commit: the log leaves the repo, the report says ~', () => {
  git('init', '-q');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  write('README.md', 'x\n');
  git('add', '-A');
  git('commit', '-q', '-m', 'init');
  write('comms/E19/turn-03/ui-scripts/e2e.log', `at ${HOME}/dev/app/tests/e2e/a.spec.ts:3:1\n`);
  write('comms/E19/turn-03/ui-review.md', `Ran ${HOME}/dev/app and ${HOME}x/other.\n`);
  git('add', '-A');
  const findings = s.scan({ staged: true }, tmp);
  assert.equal(findings.length, 3);

  git('reset', '-q');
  const done = fx.applyScanFixes(fx.planScanFixes(findings).fixes, { root: tmp, home: HOME });
  assert.equal(done.length, 2);
  assert.ok(fs.existsSync(path.join(tmp, '.driver-logs/E19/turn-03-ui-scripts-e2e.log')));
  assert.ok(!fs.existsSync(path.join(tmp, 'comms/E19/turn-03/ui-scripts/e2e.log')));
  // Only the owner's exact home folder is rewritten; another user's path is left for the owner to see.
  assert.equal(fs.readFileSync(path.join(tmp, 'comms/E19/turn-03/ui-review.md'), 'utf8'), `Ran ~/dev/app and ${HOME}x/other.\n`);

  fs.writeFileSync(path.join(tmp, '.gitignore'), '.driver-logs\n');
  git('add', '-A');
  assert.deepEqual(s.scan({ staged: true }, tmp).map((x) => x.file), ['comms/E19/turn-03/ui-review.md']);
  fs.writeFileSync(path.join(tmp, 'comms/E19/turn-03/ui-review.md'), 'Ran ~/dev/app.\n');
  git('add', '-A');
  assert.deepEqual(s.scan({ staged: true }, tmp), []);
});
