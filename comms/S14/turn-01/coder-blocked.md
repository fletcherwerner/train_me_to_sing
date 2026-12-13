# S14 — Turn 1 — Coder Report

**Status:** BLOCKED - NEEDS OWNER

## Summary

S14 is built and committed. The only blocker is this machine's sound output: with the normal test config the browser's audio clock does not advance, so `npm run test:e2e` fails. With a fake audio output the full suite gave 228 passed, 1 skipped, 0 failed.

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Display fold | `src/core/fun/competition.ts` | `foldFrameForDisplay`, `foldForDisplay`; copies only, scoring gets raw frames |
| Turn screen | `src/ui/screens/fun/CompetitionRun.tsx` | Lesson run order: toolbar row, note guide, piano, "Target · Sung", strip, graph, legend, Stop |
| Result card | same | Legend and `ResultsGraph` of the scored frames; held in memory until "Pass to …" |
| Tests | `competition.test.ts`, `CompetitionRun.test.tsx`, `tests/e2e/competition.spec.ts` | New unit, component and Playwright tests. The E18 "no `.pitch-graph`" expectation is replaced, as the epic says |
| Notes | `docs/epic-notes/S14.md` | |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (814 of 814) |
| `npm run test:e2e` | fail (stopped at 81 of 229 with 50 failures) |
| `npm run build` | pass |

The failures I opened were audio-timed: "Sound is paused on this device", "No sound detected", or playback not advancing. Log: `comms/S14/turn-01/e2e.log`.

```
[chromium] › tests/e2e/attempt.spec.ts:17:1 › sim=perfect passes
    Expected: "Pass"   Received: "Fail"
Sound is paused on this device. Check your headphones, then tap Try again.   (competition specs)
```

Evidence that it is the machine:

- A probe with no app code involved (`new AudioContext()`, `resume()`, wait 2 s) reported `running`, but `currentTime` advanced 0.005 s.
- `attempt.spec.ts`, which uses none of the changed code, fails alone too, and still failed at 11:42.
- With Chromium's `--disable-audio-output` the probe advanced 2.005 s and the full suite gave **228 passed, 1 skipped** (24 minutes; log `e2e-fakeaudio.log`). This used a temporary config that I deleted; it is not the official `npm run test:e2e` result.

I looked at the turn screen and result card at 393 × 750 and 1280 × 800: both fit, and an octave-down line sits on the targets.

## Not done

Nothing in the epic's scope. A passing `npm run test:e2e` with real audio output is still owed.

## Assumptions and deviations

- The live graph is fed by a second `recordFrames` on the same source, with the fold as its transform, so the scored recording stays raw.
- "Sung:" shows "—" during the count-in too: no note is due yet and the note guide shows no pitch.
- The "Singer N of M: name" line stays above the toolbar row.
- At exactly 600 cents the fold picks the same side as `foldCents`, so graph, guide and piano agree.
- The live line folds note by note; the result card shifts the whole take, as the spec says. A take that jumps octaves part-way can look different on the card.

## How to see it

`npm run dev`, then Just for fun → Start → "I'm ready" (add `?simSeq=octaveDown` for a simulated low singer).

## Blocker

**What:** headless Chromium on this Mac gets no working audio output, so every test that depends on the audio clock fails. I did not identify the cause; a disconnected or sleeping output device is my guess.

**Options:**

1. Restore the sound output (check the selected device, reconnect or unplug headphones, or restart `coreaudiod` or the Mac), then run `npm run test:e2e` again. Recommended.
2. Have the Playwright config pass `--disable-audio-output` to Chromium, so tests no longer depend on the machine's sound device. This changes the test setup for every epic.

**Decision needed:** none about the epic itself. If the driver's run still fails the same way, restore the sound output or choose option 2.
