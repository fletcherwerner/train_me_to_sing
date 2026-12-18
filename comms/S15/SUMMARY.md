# S15 — Happy Birthday — Summary

**Approved:** 2026-12-17 · **Turns:** 1 · **Branch merged:** `epic/S15` into `main`

## What was accomplished

- Stage 3 on the Lessons screen now lists a sixth song, **Happy Birthday**, after Frère Jacques (the stage count reads "0 of 6").
- It is a normal lesson with I do, We do and You do. It has lyrics under the notes, four lines to practise (the We do "Line 3" view shows only that line's seven chips), levels, scoring and progress.
- It runs at 96 bpm with three beats a bar. The beat indicator shows three dots and the metronome accents every third click. The lead-in stays at 4 clicks, because the architecture file fixes it.
- The notes are copied from the lesson catalog: 25 notes, 28 beats, span 12 semitones.
- No other lesson, scoring rule or screen changed. Saved progress is untouched.

## Changes made during review

None. Both reviews approved in turn 1.

## How to test it

1. Run `npm install`, then `npm run dev`, and open the app.
2. Go to Lessons, then Stage 3. You should see six songs, with Happy Birthday last.
3. Open Happy Birthday. For a quick pass without a microphone, use `/#/lesson/s3-06?sim=perfect`.
4. In I do, listen. It should be recognisably Happy Birthday, with the jump up on line 3 ("dear…") and a high start on line 4. Report any wrong note.
5. In We do, choose "Line 3". Only that line's seven chips should show. Practise it.
6. In You do, sing the whole song. Misses should be grouped by line. With `?sim=perfect` it should pass.
7. Check that the beat indicator counts to three, not four.
8. Run the automated checks: `npm test` (823 pass), `npm run test:e2e` (229 passed, 1 skipped), `npm run lint` and `npm run build`.

## Not verified by the agents

- Listening to the tune in I do, including the jump on line 3 and the high start of line 4. Nobody has heard it.
- Singing the whole song in You do with a real microphone, and checking that misses are grouped by line. The UI reviewer did not capture the You do results screen.
- The audible beat count (three dots are shown, but the clicks were not heard).
- Dark mode and a real iPhone.

## Known issues and deferred items

- The lead-in is 4 clicks, not 3. `planning/01-architecture.md` fixes it, and it overrides the epic text (`docs/epic-notes/S15.md`).
- The strip and graph have no bar lines, so there was nothing to change for three beats a bar (`docs/epic-notes/S15.md`).
- The coder also fixed two `lesson.spec.ts` tests that S07 had made stale. They now expect "Next: We do" to be enabled. The full e2e suite was not re-run after that fix. Only `lesson.spec.ts` was re-run (`comms/S15/turn-01/coder.md`).
- The plan reviewer did not run the full e2e suite either. It ran `stage3.spec.ts` and `lesson.spec.ts` only.

## For the owner to decide

None. There is no `FOR-OWNER.md`, and the reviews raised no questions or requirement changes. Your ears are still needed for the tune (see above).
