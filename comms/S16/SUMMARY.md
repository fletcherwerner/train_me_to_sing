# S16 — Holiday singalongs — Summary

**Approved:** 2026-12-17 · **Turns:** 1 · **Branch merged:** `epic/S16` into `main`

## What was accomplished

- Stage 3 on the Lessons screen now lists nine songs. Three holiday songs follow Happy Birthday, in this order:
  - Jingle Bells (`s3-07`): the chorus, 4/4, 112 bpm.
  - Silent Night (`s3-08`): the first verse, 3/4, 66 bpm, 16 bars. The beat indicator shows three dots.
  - Deck the Halls (`s3-09`): the first verse and the "fa la la" line, played twice through, 4/4, 108 bpm.
- Each song works like the other Stage 3 songs: lyrics, the "now singing" line, one phrase per lyric line in We do, and a graded You do.
- The stage count now reads "0 of 9". Existing progress is untouched.
- The coder wrote all three tunes from memory, and nobody has listened to them. The notation for each is in `docs/epic-notes/S16.md`, ready to copy into `planning/02-lesson-catalog.md` once you approve it.

## Changes made during review

None. Both reviews approved in turn 1.

## How to test it

1. Run `npm run dev` and open the app. Use a clean browser profile if you want no saved progress.
2. Open Lessons and expand Stage 3. You should see "0 of 9" and nine songs, the last three being Jingle Bells, Silent Night and Deck the Halls. Each new row shows "Not started".
3. Open each new song and, in I do, listen. Check that you recognise it and note any wrong note or rhythm. The notes below say where to listen first.
4. Open Silent Night and play it. The beat indicator should count to three.
5. Pick one song. Practise a line in We do, then sing it in You do.
6. For a quick pass without a microphone, open `s3-07` with `?sim=perfect`. You should be able to complete it and pass.
7. Automated checks: `npm test`, `npm run test:e2e`, `npm run lint`, `npm run build`.

## Not verified by the agents

- Whether each tune is recognisable. Nobody could hear them. Listen to Deck the Halls first.
- Silent Night's beat indicator counting to three while playing. The reviewer saw three dots but not the count.
- We do and You do on the new songs, and singing with a real microphone. Only `s3-07` was passed in the Playwright test, using the simulator.
- The plan reviewer's own e2e run was cut off at 183 tests with no failures. The coder's log shows 230 passed, 1 skipped, 0 failed.

## Known issues and deferred items

From `docs/epic-notes/S16.md`:

- Deck the Halls is the least certain. The "fa la la" line is probably wrong in its second half. The real tune likely falls back toward the tonic instead of ending on the high do. Its rhythm may also be eighth notes where the coder wrote quarters.
- Jingle Bells: check the ending ("is to ride in a one-horse open sleigh") and the rhythm on "oh what fun it".
- Silent Night uses tolerance `t4`. Its longest note is 3 beats. If that feels unfair, change it to `t3`. The held notes at "calm" and "bright" may be shorter in your version.
- Silent Night stops after "Holy infant so tender and mild", before "Sleep in heavenly peace".

## For the owner to decide

- Listen to the three tunes and report any wrong notes or rhythms, then copy the approved notation into `planning/02-lesson-catalog.md`. The coder may not edit `planning/`.
- Whether Silent Night should use the more lenient `t3` instead of `t4`.
- No other questions came from the reviews. There are no proposed requirement changes.
