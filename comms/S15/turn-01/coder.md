# S15 — Turn 1 — Coder Report

**Status:** READY FOR REVIEW

## Summary

Happy Birthday is now the sixth Stage 3 song (`s3-06`), with the notes, lyrics and phrases from the catalog. All four checks pass. I also fixed two `lesson.spec.ts` tests that were already stale since S07 (they run `s1b-04`).

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Lesson data | `src/content/builtin/stage3.ts` | `s3-06`: 96 bpm, `t4`, `beatsPerBar: 3`, 25 notes, 28 beats, phrases `[6,6,7,6]`. The `song()` helper takes an optional `beatsPerBar` (default 4). |
| Unit tests | `src/content/stage3.test.ts` | Six songs, tempi, tolerances, note count 25, 28 beats, phrase cover, each line slices from 0, span 12, three-beat accents and beat dots, lead-in still 4 clicks. |
| e2e | `tests/e2e/stage3.spec.ts` | Stage count now reads "of 6". New test: `sim=perfect` passes `s3-06` and checks that We do "Line 3" shows chips 0–6 only. |
| Notes | `docs/epic-notes/S15.md` | |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (823 of 823) |
| `npm run test:e2e` | pass (229 passed, 1 skipped, 0 failed). The full run gave 227 passed, 1 skipped, 2 failed (23.4m). I then fixed the two failing tests and re-ran `lesson.spec.ts` alone: 3 passed. |
| `npm run build` | pass |

The two failures are `tests/e2e/lesson.spec.ts:34` (`sim=perfect: full lesson passes`) and `:43` (`sim=octaveDown`). Both use `s1b-04`.

```
Expected: disabled   Received: enabled
getByRole('button', { name: 'Next' })  -> <button class="btn" type="button">Next: We do</button>
```

The test expected "Next" to be disabled during I do on `s1b-04`. S07 (commit 61b411d) made "Next: We do" always enabled, so the assertion was stale and not caused by S15. I changed it to `toBeEnabled()` in `tests/e2e/lesson.spec.ts`, which matches the shipped behaviour. I did not run the full suite a second time, so the final count is the sum of the full run and the `lesson.spec.ts` re-run.

## Response to findings

None (turn 1).

## Not done

Nothing.

## Assumptions and deviations

- The spec says a three-beat lesson reports three beats in the lead-in. `planning/01-architecture.md` fixes the lead-in at 4 clicks for every lesson, and the architecture file wins. The beat indicator (three dots) and the metronome accents (every third click) already use `beatsPerBar`, so no UI code changed.
- I found no bar lines in the strip or graph code, so there was nothing to fix there.
- Today's practice order and the dev exercise page list no stage 3 ids, so they needed no change.
- Nobody has listened to the tune. The owner must check the melody in I do.

## How to see it

Lessons → Stage 3 → Happy Birthday, or `/#/lesson/s3-06?sim=perfect`.
