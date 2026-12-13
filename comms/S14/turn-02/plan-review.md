# S14 — Turn 2 — Plan Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 0

## Summary

Both of my turn 1 findings are fixed in the code: no sung line is drawn before beat 0, and all three target notes are in view throughout Listen. All four checks pass on my own run. The one departure from the letter of Specification A, holding the graph still during Listen, is disclosed and is what lets "What you will review" be met.

## Checks run

| Command | Result | Matches coder report? |
|---------|--------|-----------------------|
| `npm run lint` | pass | Yes |
| `npm test` | pass (815 of 815, 66 files) | Yes |
| `npm run test:e2e` | pass (228 passed, 1 skipped), run as `--shard=1/4` to `4/4`: 58, 58, 60, and 52 + 1 skipped | Yes |
| `npm run build` | pass | Yes |

The three failures in the coder's first full run did not recur in mine. The end-to-end runs used the committed `playwright.config.ts`, with `--disable-audio-output`.

## Specification coverage

| Item | Met? | Finding |
|------|------|---------|
| A. Order: toolbar row (status, beat), note guide, piano, labels, strip, graph, legend, action bar | Yes | — |
| A. `PitchGraph` gets the turn's exercise, the handle's `startSec`, and folded live frames | Yes, except that `startSec` is `null` during Listen (see Questions for the owner) | — |
| A. `showSung` true only while the singer is due to sing | Yes | — |
| A. Piano `sungMidi`, "Sung:" and note guide use one folded value; "—" when silent or listening | Yes | — |
| Listen shows the target notes and no line for you | Yes | — |
| B. Pure display fold, within 600 cents of the note due, nearest note outside spans, recorded frames untouched | Yes | — |
| B. Result card draws `foldToTarget(frames, ex)` | Yes | — |
| C. `range` is the turn's lowest and highest note; lesson graphs behave as before (the new `spaceLabels` is off by default) | Yes | — |
| D. Legend and `ResultsGraph` under the strip; frames in component state only, cleared at "Pass to …" | Yes | — |
| E. Fits at 393 × 750 and 1280 × 800, Stop visible, no sideways scroll | Yes (by the Playwright fit checks) | — |
| E. Result card may scroll; "Pass to …" in the action bar | Yes | — |
| Out of scope: scoring, ranking, setup, hand-off, leaderboard, lessons, storage unchanged | Yes | — |
| Unit: 0, ±1, ±2 octaves, ±600 edge, unvoiced, no mutation | Yes | — |
| Component: no sung line during the call; chosen octave's exercise during the take | Yes (also covers the count-in) | — |
| Playwright: visualizations on a turn | Yes (also checks the three bars lie inside the graph during Listen) | — |
| Playwright: `octaveDown` line inside the axis, score as before | Yes | — |
| Playwright: `results-graph` on a result card, not on "Try again?" | Yes | — |
| Playwright: fit checks, nothing new in `localStorage` or `sessionStorage` | Yes | — |

Logic checked for the turn 2 changes:

- The call phase includes the silent beat, and `callEndSec` equals the count-in start, so the graph begins scrolling exactly at the first count-in click.
- The count-in frames are blanked only in the graph's copy. The scored recording has no transform.
- With `cGap` 0, `labelledMidis` returns the same labels as before, so lesson graphs are unchanged.

Architecture: `core/` imports only from `core/`, there are no new dependencies, timing stays on the audio clock, and `docs/epic-notes/S14.md` records the deviation.

Not checked: audible playback, a real microphone, a real iPhone, and how the jump from a still to a scrolling graph looks on screen. Review-script steps 1–4 with a real voice are left for the owner.

## Findings

None.

## Previous findings

| Finding | Status now | Note |
|---------|------------|------|
| PLAN-S14-T1-01 | Fixed | `CompetitionRun.tsx` passes `showSung={!listening && live.position.phase !== 'countIn'}` and blanks frames before beat 0 in the graph's copy. The component test covers the count-in and checks the line appears from beat 0. |
| PLAN-S14-T1-02 | Fixed | `startSec` is `null` until the count-in, so the 4.5 s of notes sit inside the 5.6 s ahead of the "now" line. The end-to-end test measures all three bars inside the graph box at the start of Listen and on the third note. |

## Questions for the owner

1. During Listen the graph now stands still with all three notes in view, then starts scrolling at the count-in. Specification A says the graph gets the handle's `startSec`, which would scroll the notes in from the right and leave the graph mostly empty while the piano plays. "What you will review" asks for the notes to be visible then, so I accepted the change. Is standing still what you want, or would you rather it scrolled in step with the piano?
