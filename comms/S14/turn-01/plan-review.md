# S14 — Turn 1 — Plan Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 2

## Summary

The turn screen, the display fold, the graph inputs and the result card follow Specification A–E, the listed tests exist, and all four checks pass on my own run. Two non-blocking points concern when the graph shows things: it can draw your line during the count-in, and during Listen the three target notes are never all in view. Both depend on how you read the epic, so they are also under Questions for the owner.

## Checks run

| Command | Result | Matches coder report? |
|---------|--------|-----------------------|
| `npm run lint` | pass | Yes |
| `npm test` | pass (814 of 814, 66 files) | Yes |
| `npm run test:e2e` | pass (228 passed, 1 skipped), run as `--shard=1/4` to `4/4`: 58, 58, 60, and 52 + 1 skipped | Yes |
| `npm run build` | pass | Yes |

The end-to-end runs used the committed `playwright.config.ts`, with `--disable-audio-output`. I did not repeat the coder's runs without the flag. The owner notes allow the line to stay if audio-timed tests fail without it, and the report and `docs/epic-notes/S14.md` say so.

## Specification coverage

| Item | Met? | Finding |
|------|------|---------|
| A. Order: toolbar row (status, beat), note guide, piano, labels, strip, graph, legend, action bar | Yes | — |
| A. `PitchGraph` gets the turn's exercise, the handle's `startSec`, and folded live frames | Yes | — |
| A. `showSung` true only while the singer is due to sing | Partial | PLAN-S14-T1-01 |
| A. Piano `sungMidi`, "Sung:" and note guide use one folded value; "—" when silent or listening | Yes | — |
| Listen shows the target notes and no line for you | Partial | PLAN-S14-T1-02 |
| B. Pure display fold, within 600 cents of the note due, nearest note outside spans, recorded frames untouched | Yes | — |
| B. Result card draws `foldToTarget(frames, ex)` | Yes | — |
| C. `range` is the turn's lowest and highest note; `PitchGraph` unchanged | Yes | — |
| D. Legend and `ResultsGraph` under the strip; frames in component state only, cleared at "Pass to …" | Yes | — |
| E. Fits at 393 × 750 and 1280 × 800, Stop visible, no sideways scroll, `.lesson-page` rules | Yes (by the Playwright fit checks) | — |
| E. Result card may scroll; "Pass to …" in the action bar | Yes | — |
| Out of scope: scoring, ranking, setup, hand-off, leaderboard, lessons, storage unchanged | Yes | — |
| Unit: 0, ±1, ±2 octaves, ±600 edge, unvoiced, no mutation | Yes | — |
| Component: no sung line during the call; chosen octave's exercise during the take | Yes | — |
| Playwright: visualizations on a turn (replaces the E18 `.pitch-graph` expectation) | Yes | — |
| Playwright: `octaveDown` line inside the axis, score as before | Yes | — |
| Playwright: `results-graph` on a result card, not on "Try again?" | Yes | — |
| Playwright: fit checks, nothing new in `localStorage` or `sessionStorage` | Yes | — |

Architecture: `core/` imports only from `core/`, no new dependencies, timing stays on the audio clock, the 4-click lead-in and storage schema are unchanged, and `docs/epic-notes/S14.md` exists. No work from a later epic was pulled in.

Not checked: audible playback, a real microphone, a real iPhone. Review-script steps 1–4 with a real voice are left for the owner.

## Findings

### PLAN-S14-T1-01 — The graph draws the singer's line during the count-in

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** `src/ui/screens/fun/CompetitionRun.tsx:378` (`showSung={!listening}`, with `listening` at line 333)
- **Requirement:** S14 Specification A: "`showSung` is true only while the singer is due to sing."
- **Problem:** `listening` covers only the call, so `showSung` is also true during the four count-in clicks. A voice or noise then draws a red line while the piano key stays unlit and "Sung:" shows "—". `scoreTurn` in `src/core/fun/competition.ts:147` says the singer is not "due to sing" in the count-in. The Lesson run screen, which the epic names as the reference, does show the line then, so I have not blocked on it.
- **Change needed:** If the narrow reading is wanted, pass `showSung={!listening && live.position.phase !== 'countIn'}` and add a count-in case to the component test. Check that the line still appears once singing starts.

### PLAN-S14-T1-02 — During Listen the three target notes are never all in view

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** `src/ui/screens/fun/CompetitionRun.tsx:373` (`PitchGraph` with the handle's `startSec`)
- **Requirement:** S14 "What you will review": "While the piano plays do–re–mi (Listen), the graph shows the target notes and no line for you." Review script 2: "While the piano plays, the graph shows three target notes."
- **Problem:** The graph shows 5.6 s ahead of its "now" line. Beat 0 is 8.25 s after the call starts (4.5 s of call, one silent beat, four clicks at 80 bpm), and Listen lasts 5.25 s. So the graph has no target note for about the first 2.6 s, the second appears at about 4.2 s, and the third only at about 5.65 s, after Listen has ended. The Playwright count of three `graph-target` elements includes those outside the box. The code follows Specification A (handle's `startSec`, shared `PitchGraph`), so this is a conflict inside the epic rather than a coding error. These times are worked out from `timeline.ts` and `PitchGraph.tsx`, not watched on screen.
- **Change needed:** No change unless the owner asks for the notes to be visible throughout Listen. Meanwhile, add one line under "Known issues" in `docs/epic-notes/S14.md` saying that the targets scroll in from the right during Listen, as in a lesson.

## Previous findings

None. This is turn 1.

## Questions for the owner

1. Should your line be hidden during the count-in? Today it shows there, as it does in a lesson (PLAN-S14-T1-01).
2. Do you want all three target notes visible while the piano plays? As built they scroll in from the right, as in a lesson, and the third appears just after Listen ends. Showing them all from the start needs a change to how the graph is positioned during Listen (PLAN-S14-T1-02).
