# S16 — Turn 1 — UI Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 0

## Summary

The three new songs appear in Stage 3 in the specified order after Happy Birthday, with the count showing "0 of 9 passed". They open in the same lesson screen as the other songs. Silent Night shows three beat dots and the other two show four. Nothing about the layout is new, so there are no layout problems at either size. I could not hear the tunes.

## Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Lessons, Stage 3 collapsed ("0 of 9") | OK | OK | `screenshots/lessons-laptop.png`, `screenshots/lessons-iphone.png` |
| Lessons, Stage 3 expanded (nine songs) | OK | OK | `screenshots/songs-laptop.png`, `screenshots/songs-iphone.png` |
| Jingle Bells, Silent Night, Deck the Halls: I do | OK | OK | `screenshots/s3-07-ido-laptop.png` to `screenshots/s3-09-ido-iphone.png` |

## Requirements checked

| Requirement | Met? | Finding |
|-------------|------|---------|
| UR-01, UR-02, UR-06 | Yes | — |
| UR-05 | Yes (low/high markers on the piano) | — |
| UR-07 | Yes | — |
| UR-18 | Yes (each new row shows "Not started") | — |
| UR-21 | Yes | — |
| UR-23 | Yes (rows are full width and over 90 px tall) | — |

## Findings

None.

## Previous findings

None (turn 1).

## Not verified

- Whether each tune is recognisable (review script step 2). It needs speakers, so it is left to the owner. The coder lists Deck the Halls' "fa la la" line as the least certain.
- Silent Night's beat indicator counting to three while playing. I saw three dots, not the count.
- We do and You do on these songs, and the pass result, which I did not click through. The Playwright test covers passing `s3-07` with `?sim=perfect`.
- Singing with a real microphone.

## Proposed requirement changes

None.
