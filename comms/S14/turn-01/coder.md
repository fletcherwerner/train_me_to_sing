# S14 — Turn 1 — Coder Report

**Status:** READY FOR REVIEW

## Summary

A Just for fun turn now shows the Learn-level training visualizations, and the result card graphs the take. All four checks pass, with end-to-end tests running on a fake audio output (`--disable-audio-output`). The application code was committed in earlier attempts at this turn and is unchanged since.

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Display fold | `src/core/fun/competition.ts` | `foldFrameForDisplay`, `foldForDisplay`; copies only, scoring gets raw frames |
| Turn screen | `src/ui/screens/fun/CompetitionRun.tsx` | Lesson run order: toolbar row, note guide, piano, "Target · Sung", strip, graph, legend, Stop |
| Result card | same | Legend and `ResultsGraph` of the scored frames; held in memory until "Pass to …" |
| Tests | `competition.test.ts`, `CompetitionRun.test.tsx`, `tests/e2e/competition.spec.ts` | New unit, component and Playwright tests. The E18 "no `.pitch-graph`" expectation is replaced, as the epic says |
| Test setup | `playwright.config.ts` | Chromium starts with `--disable-audio-output` |
| Notes | `docs/epic-notes/S14.md` | |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (814 of 814) |
| `npm run test:e2e` | pass (228 of 229, 1 skipped, 24.0 min; run with `--trace=retain-on-failure` added) |
| `npm run build` | pass |

The owner asked for a run without the flag first. Audio-timed tests still failed, so the line is restored:

| Run | Flag | Result |
|-----|------|--------|
| First quarter of the suite | no | 48 passed, 10 failed (9 competition, 1 `home`) |
| `home`, `attempt` alone | no | 6 passed |
| `competition` spec alone | no | 13 passed, 1 failed (twenty players) |
| First sixth of the suite (52 tests) | yes | 51 passed, 1 failed (twenty players, laptop) |
| Full suite | yes | 228 passed, 1 skipped |

The with-flag and no-flag runs cover somewhat different test sets, so this shows the suite passes with the flag more than it proves the sound device is the cause.

## Not done

Nothing.

## Assumptions and deviations

- `playwright.config.ts` passes `--disable-audio-output` on every run (triage, and the owner notes' fallback), so end-to-end tests do not use the real sound device. Audible playback is checked by hand.
- The one failure with the flag left the page on the setup screen with default names, as after a reload. I did not find the cause. It passed in the full run and in two traced repeats.
- A traced run I started while a batch was still running lost its dev server (2 connection-refused failures). It is not counted above.
- The live graph is fed by a second `recordFrames` on the same source, with the fold as its transform, so the scored recording stays raw.
- "Sung:" shows "—" during the count-in too: no note is due yet and the note guide shows no pitch.
- The "Singer N of M: name" line stays above the toolbar row.
- At exactly 600 cents the fold picks the same side as `foldCents`, so graph, guide and piano agree.
- The live line folds note by note; the result card shifts the whole take, as the spec says. A take that jumps octaves part-way can look different on the card.
- Not checked on a real iPhone or with a real voice.

## How to see it

`npm run dev`, then Just for fun → Start → "I'm ready" (add `?simSeq=octaveDown` for a simulated low singer).
