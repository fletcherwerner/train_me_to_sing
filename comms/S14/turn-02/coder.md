# S14 — Turn 2 — Coder Report

**Status:** READY FOR REVIEW

## Summary

All five findings from turn 1 are fixed. During "Listen…" the graph now shows all three notes and stands still; it starts scrolling at the count-in. All four checks pass, though the first of two full end-to-end runs had 3 failures (below).

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Graph timing and line | `src/ui/screens/fun/CompetitionRun.tsx` | Still during Listen; no sung line before beat 0 |
| Long names | `src/ui/screens/fun/Competition.css` | Action-bar button text wraps |
| Labels | `src/core/exercise/pitchGraph.ts`, `src/ui/components/PitchGraph.tsx` | New `spaceLabels` option; only competition sets it |
| Tests | `pitchGraph.test.ts`, `CompetitionRun.test.tsx`, `tests/e2e/competition.spec.ts` | Target bars measured inside the graph box; 20-"W" name fits the button |
| Notes | `docs/epic-notes/S14.md` | |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (815 of 815) |
| `npm run test:e2e` | pass (228 of 229, 1 skipped, 24.0 min; second full run) |
| `npm run build` | pass |

The first full run, on the same code, gave 225 passed, 3 failed, 1 skipped:

- `competition` "four players" (phone): stayed on "Listen…" past 15 s.
- `noteGuide` "sharp300" (phone): the run did not end within 25 s.
- `profiles`: no results verdict within 30 s.

All three wait on audio playback and two are lesson screens. They passed when re-run alone, and in the second full run. They were running at about the same time, so I think it was one stall of the test machine, but I have not proved it. Logs: `e2e-first.log`, `e2e-rerun.log`, `e2e.log`.

## Response to findings

| Finding | Response | What was done, or why disputed or deferred |
|---------|----------|--------------------------------------------|
| UI-S14-T1-01 | Fixed | All three bars are inside the graph for the whole of Listen, with no "you" line. I did not take the preferred scroll-with-the-piano: "do" would leave the left edge before Listen ends. |
| UI-S14-T1-02 | Fixed | The name wraps inside "Pass to …"; checked at both test widths. |
| UI-S14-T1-03 | Fixed | A "C" label one semitone from a note label is left out on competition graphs. Lesson graphs are unchanged. |
| PLAN-S14-T1-01 | Fixed | No line during the count-in, as Specification A says. Count-in frames are also blanked in the graph's copy, so they do not appear once singing starts. Scoring is unchanged. |
| PLAN-S14-T1-02 | Fixed | By the UI-S14-T1-01 change. |

## Not done

Nothing.

## Assumptions and deviations

- During Listen, `PitchGraph` gets `startSec = null` instead of the handle's `startSec` (Specification A). This is how "What you will review" (the graph shows the target notes during Listen) is met. From the count-in it gets the handle's value.
- The graph therefore jumps once, from still to scrolling, when the count-in starts.
- If you would rather it scrolled with the piano, as a lesson's I do does, say so in the owner notes.
- `playwright.config.ts` still uses `--disable-audio-output`, as in turn 1.
- Not checked on a real iPhone or with a real voice or audible sound.

## How to see it

`npm run dev`, then Just for fun → Start → "I'm ready" (add `?simSeq=octaveDown` for a simulated low singer).
