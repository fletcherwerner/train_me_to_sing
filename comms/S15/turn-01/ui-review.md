# S15 — Turn 1 — UI Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 0

## Summary

Happy Birthday appears as the sixth Stage 3 song and opens in the same lesson screen as the other songs. I do and We do run, with three beat dots, per-note lyric chips and a "Line 3" practice view that shows only that line's seven chips. I found no layout problems at either size. The tune itself still needs the owner's ears.

## Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Lessons overview, Stage 3 "0 of 6" | OK | OK | `screenshots/lessons-laptop.png`, `screenshots/lessons-phone.png` |
| Stage 3 list, Happy Birthday last | OK | OK | `screenshots/songs-list-laptop.png`, `screenshots/songs-list-phone.png` |
| Lesson intro | OK | OK | `screenshots/lesson-s3-06-laptop.png`, `screenshots/lesson-s3-06-phone.png` |
| I do, playing | OK | OK | `screenshots/ido-mid-laptop.png`, `screenshots/ido-mid-phone.png` |
| We do, Line 3 selected, then lead-in | OK | OK | `screenshots/wedo-line3-phone.png`, `screenshots/wedo-lead-phone.png`, `screenshots/wedo-line3-laptop.png`, `screenshots/wedo-lead-laptop.png` |

## Requirements checked

| Requirement | Met? | Finding |
|-------------|------|---------|
| UR-01, UR-02 | Yes | — |
| UR-05 | Yes (low/high markers shown) | — |
| UR-06 | Yes | — |
| UR-07 | Yes (step tabs plus "Listen and watch." / "Sing along with the piano.") | — |
| UR-08 | Yes (Play, Sing along, Back to I do) | — |
| UR-09 | Yes (the lead-in count is shown; the 4-click lead-in is fixed by the architecture file) | — |
| UR-10 | Yes (lyric chips and graph) | — |
| UR-11 | Yes (Stop shown during the run) | — |
| UR-18 | Yes (status pill "Not started") | — |
| UR-21, UR-22, UR-23 | Yes | — |
| UR-24 | Yes (same wording and colours as the other songs) | — |
| UR-26 | Yes ("Lessons" back link) | — |

## Findings

None.

## Previous findings

None (turn 1).

## Not verified

- Listening to the tune in I do, including the jump on line 3 ("dear") and the high start of line 4. I could not hear it. The Line 3 chips read C#3 C#3 C#4 A#3 F#3 F3 D#3, which matches the catalog data.
- Singing the whole song in You do with a real microphone and checking that misses are grouped by line. I did not capture the You do results screen.
- The audible beat count. Three beat dots are shown, but I did not hear the clicks. The lead-in is four clicks by the architecture file.
- Dark mode and a real iPhone.

## Proposed requirement changes

None
