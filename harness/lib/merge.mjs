// Merging an approved epic into main. README.md, section 5 "Merging an approved epic".
//
// Main moves on while an epic runs (plans for later epics, harness fixes), and both sides edit comms/STATUS.md.
// Before the merge the driver brings main into the epic branch. A conflict only in files the driver owns is
// resolved by the driver; any other conflict stops the loop for the owner.

import { git } from './comms.mjs';

/** Files the driver writes, whose conflicts it can resolve itself. */
export const DRIVER_OWNED = ['comms/STATUS.md'];

const rowId = (line) => /^\|\s*([ES]\d{2})\s*\|/.exec(line)?.[1];

/**
 * STATUS.md after merging main into an epic branch: main's file, with this epic's row taken from the branch.
 * A row only the branch has is added at the end of the table.
 */
export function combineStatus(branchText, mainText, epic) {
  const branchRow = branchText.split('\n').find((l) => rowId(l) === epic);
  const lines = mainText.split('\n');
  if (!branchRow) return mainText;
  const i = lines.findIndex((l) => rowId(l) === epic);
  if (i >= 0) lines[i] = branchRow;
  else {
    let last = -1;
    lines.forEach((l, j) => { if (rowId(l)) last = j; });
    lines.splice(last + 1, 0, branchRow);
  }
  return lines.join('\n');
}

/**
 * Merges main into the current epic branch. Returns { ok: true, resolved: [...] } or { ok: false, conflicts: [...] }.
 * On failure the merge is aborted and the branch is as it was.
 */
export function mergeMainIntoBranch(epic, { write }) {
  const r = git(['merge', '--no-edit', '-q', 'main']);
  if (r.ok) return { ok: true, resolved: [] };
  const conflicts = git(['diff', '--name-only', '--diff-filter=U']).out.split('\n').filter(Boolean);
  if (!conflicts.length || !conflicts.every((f) => DRIVER_OWNED.includes(f))) {
    git(['merge', '--abort']);
    return { ok: false, conflicts: conflicts.length ? conflicts : [r.err] };
  }
  const ours = git(['show', 'HEAD:comms/STATUS.md']).out;
  const theirs = git(['show', 'MERGE_HEAD:comms/STATUS.md']).out;
  write('comms/STATUS.md', combineStatus(ours, theirs, epic) + '\n');
  git(['add', 'comms/STATUS.md']);
  return { ok: true, resolved: conflicts };
}

/** True when epic/<id> exists, is approved in its own STATUS.md, and is not yet in main. */
export function approvedButUnmerged(epic) {
  const ref = `epic/${epic}`;
  if (!git(['rev-parse', '--verify', '-q', `refs/heads/${ref}`]).ok) return false;
  if (git(['merge-base', '--is-ancestor', ref, 'main']).ok) return false;
  const status = git(['show', `${ref}:comms/STATUS.md`]).out;
  const row = status.split('\n').find((l) => rowId(l) === epic);
  return !!row && row.split('|')[3]?.trim() === 'Approved';
}
