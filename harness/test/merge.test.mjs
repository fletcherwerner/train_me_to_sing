// Merging an approved epic into main. Run with: npm run test:harness
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tmts-merge-'));
process.env.TMTS_ROOT = tmp;
const m = await import('../lib/merge.mjs');

const git = (...a) => {
  const r = spawnSync('git', a, { cwd: tmp, encoding: 'utf8' });
  if (r.status !== 0 && !a.includes('merge')) throw new Error(`git ${a.join(' ')}: ${r.stderr}`);
  return r;
};
const write = (rel, text) => {
  fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true });
  fs.writeFileSync(path.join(tmp, rel), text);
};
const read = (rel) => fs.readFileSync(path.join(tmp, rel), 'utf8');
const HEAD = '| Id | Title | Status | Turns | Verdicts | Updated |\n|----|-------|--------|-------|----------|---------|\n';
const row = (id, status) => `| ${id} | T | ${status} | 0 | — | — |`;

test('combineStatus keeps main\'s rows and the branch\'s row for its epic', () => {
  const branch = HEAD + [row('S12', 'Approved'), row('E19', 'Approved')].join('\n') + '\n';
  const main = HEAD + [row('S12', 'Approved'), row('E19', 'Not started'), row('S13', 'Not started')].join('\n') + '\n';
  assert.equal(m.combineStatus(branch, main, 'E19'), HEAD + [row('S12', 'Approved'), row('E19', 'Approved'), row('S13', 'Not started')].join('\n') + '\n');
  // A row only the branch has goes at the end of the table.
  const main2 = HEAD + row('S12', 'Approved') + '\n\nNotes.\n';
  assert.equal(m.combineStatus(branch, main2, 'E19'), HEAD + row('S12', 'Approved') + '\n' + row('E19', 'Approved') + '\n\nNotes.\n');
});

test('a STATUS.md conflict is resolved; any other conflict is aborted for the owner', () => {
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  write('comms/STATUS.md', HEAD + [row('S12', 'Approved'), row('E19', 'Not started')].join('\n') + '\n');
  write('src/a.ts', 'one\n');
  git('add', '-A');
  git('commit', '-q', '-m', 'init');

  // The epic is approved on its branch, while main adds a plan row right under it (what happened with S13).
  git('switch', '-q', '-c', 'epic/E19');
  write('comms/STATUS.md', HEAD + [row('S12', 'Approved'), row('E19', 'Approved')].join('\n') + '\n');
  git('commit', '-q', '-am', 'E19: approved');
  git('switch', '-q', 'main');
  write('comms/STATUS.md', HEAD + [row('S12', 'Approved'), row('E19', 'Not started'), row('S13', 'Not started')].join('\n') + '\n');
  git('commit', '-q', '-am', 'Plan S13');
  assert.equal(m.approvedButUnmerged('E19'), true);

  git('switch', '-q', 'epic/E19');
  const r = m.mergeMainIntoBranch('E19', { write });
  assert.deepEqual(r, { ok: true, resolved: ['comms/STATUS.md'] });
  git('commit', '-q', '--no-edit');
  assert.match(read('comms/STATUS.md'), /\| E19 \| T \| Approved \|[^\n]*\n\| S13 \| T \| Not started \|/);
  git('switch', '-q', 'main');
  assert.equal(git('merge', '--no-ff', '-q', 'epic/E19', '-m', 'merge').status, 0);
  assert.equal(m.approvedButUnmerged('E19'), false);

  // A conflict in source is not the driver's to settle.
  git('switch', '-q', '-c', 'epic/E20');
  write('src/a.ts', 'branch\n');
  git('commit', '-q', '-am', 'branch edit');
  git('switch', '-q', 'main');
  write('src/a.ts', 'main\n');
  git('commit', '-q', '-am', 'main edit');
  git('switch', '-q', 'epic/E20');
  const before = git('rev-parse', 'HEAD').stdout;
  const r2 = m.mergeMainIntoBranch('E20', { write });
  assert.deepEqual(r2, { ok: false, conflicts: ['src/a.ts'] });
  assert.equal(git('rev-parse', 'HEAD').stdout, before);
  assert.equal(git('status', '--porcelain').stdout, '');
});
