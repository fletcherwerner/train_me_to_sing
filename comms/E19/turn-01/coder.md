# E19 — Turn 1 — Coder Report

**Status:** READY FOR REVIEW

## Summary

The 9 end-to-end failures in your notes are fixed, and the full suite ran to the end on the final code: 212 passed, 1 skipped, 0 failed. Turn 1 as a whole delivers E19 (tokens, component kit, four-tab shell, restyled screens, dark mode); this redo also adds three spec items the first attempt had left out.

## What was built or changed

The first attempt's work (commit `9ceaa5e`) is described in `docs/epic-notes/E19.md` and `coder-blocked.md`. This redo changed:

| Area | Files | Notes |
|------|-------|-------|
| Folding units (note 1) | `Lessons.tsx` | Stages 2 and 3 now fold with the same markup and test ids as Stage 1, as one unit each ("All scales", "All songs"). |
| Run screen fits (note 2) | `Lesson.tsx`, `Lesson.css` | Beat, "Listen…/Your turn" and phrase picker share one row; tighter header and gaps; further trimming on phone windows under 720 px high. |
| Competition specs (notes 3, 4) | `competition.spec.ts` | Progress is reached by its tab; dialog title and body are checked separately. The no-storage and no-activity checks are unchanged. |
| Missed spec items | `WeekRingFill.tsx`, `CompetitionResults.tsx`, `kit.css`, `ActionBar.tsx` | Week-ring fill on a pass (D3); leaderboard rows use `ListRow` (D7); results actions stack full-width on the phone (D3). The page now reserves the action bar's real height. |
| Note name size | `NoteGuide.css` | Now `--text-display` as D3 says; the target line starts to its right. |
| Lesson rows | `Lessons.css` | On the phone the chevron had dropped onto its own line; the rule also leaked to every list row. |
| Specs | `hardening.spec.ts`, `polish.spec.ts`, `stage2.spec.ts`, `stage3.spec.ts` | Added: nothing sits under the action bar on the short phone window; week ring on a pass. Stage 2 and 3 specs open the folded unit first. |
| Notes | `docs/epic-notes/E19.md` | Contrast table added (the first attempt pointed to a table that did not exist). |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (786 of 786) |
| `npm run test:e2e` | pass (212 of 213, 1 skipped, 23.1 min) |
| `npm run build` | pass |

An earlier full run in this redo had 210 passed, 2 failed, 1 skipped: `stage2.spec.ts` and `stage3.spec.ts` clicked rows inside the newly folded units. The specs were updated and the whole suite re-run. No audio failures appeared in any full run.

## Response to findings

Turn 1: no review findings. The owner notes are answered in the table above.

## Not done

- Nothing in scope is knowingly missing.
- Not checked: the review script on a real iPhone, and singing into a real microphone.

## Assumptions and deviations

- Stage 2 and 3 lessons have no units in the lesson data, so each stage is one unit. A closed unit means those rows are one tap further away unless the Next lesson is in them.
- On phone windows under 720 px high, step labels, the sung-word line, the graph and the target-only strip are shorter, and action buttons are 44 px instead of 48 or 56 px.
- The week-ring fill shows only when the passed run was the day's first.
- Other deviations are listed in `docs/epic-notes/E19.md`.

## How to see it

`npm run dev`: tabs Today, Lessons, Progress, Settings; component showcase at `#/dev/ui`. Screenshots of every screen are written to `test-results/e19-screens/` by `npx playwright test tests/e2e/polish.spec.ts`.
