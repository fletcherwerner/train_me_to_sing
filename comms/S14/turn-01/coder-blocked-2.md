# S14 — Turn 1 — Coder Report

**Status:** BLOCKED - NEEDS OWNER

## Summary

A Just for fun turn now shows the Learn-level training visualizations, and the result card graphs the take. **`npm run test:e2e` did not pass in this attempt:** playback stalled in random tests, including lessons S14 does not touch. The same application code gave 228 passed, 1 skipped earlier today.

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Display fold | `src/core/fun/competition.ts` | `foldFrameForDisplay`, `foldForDisplay`; copies only, scoring gets raw frames |
| Turn screen | `src/ui/screens/fun/CompetitionRun.tsx` | Lesson run order: toolbar row, note guide, piano, "Target · Sung", strip, graph, legend, Stop |
| Result card | same | Legend and `ResultsGraph` of the scored frames; held in memory until "Pass to …" |
| Tests | `competition.test.ts`, `CompetitionRun.test.tsx`, `tests/e2e/competition.spec.ts` | New unit, component and Playwright tests. The E18 "no `.pitch-graph`" expectation is replaced, as the epic says |
| Test setup (triage) | `playwright.config.ts` | Chromium starts with `--disable-audio-output` |
| Notes | `docs/epic-notes/S14.md` | |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (814 of 814) |
| `npm run test:e2e` | fail (last full run stopped after 219 of 229 with 48 failures) |
| `npm run build` | pass |

End-to-end runs, all with the fake audio output:

| Run | Result |
|-----|--------|
| Full suite, temporary config, 11:40 (`e2e-fakeaudio.log`) | 228 passed, 1 skipped |
| Official config, 96 tests including competition, 14:03 (`e2e-rerun.log`) | 96 passed |
| Official config, full suite, previous attempt, ended 16:27 (`e2e.log`) | 48 failed, 170 passed before it was cut off |
| `home`, `attempt`, `bleed` specs | 2 failed, 7 passed |
| `attempt`, `home`, one worker | 1 failed, 5 passed |
| `home` three times over | 6 failed, 6 passed |
| `competition` without the twenty-player tests | stopped before it finished, 2 failures seen |
| `home`, `attempt` twice over, 17:25 (12 tests) | not finished after 15 minutes, failures seen; stopped |

```
home.spec.ts:36  getByRole('button', { name: /^(Play|Sing along) again$/ })  not found in 25000ms
competition.spec.ts:74  (laptop)  getByTestId('turn-result')  not found in 20000ms
competition.spec.ts:213 (laptop, S14)  run-status text not reached in 15000ms
```

What I know about the cause:

- It is not specific to S14: `home.spec.ts` uses none of the changed code and fails on its own.
- A one-minute probe of the headless audio clock kept pace with wall time (temporary spec, deleted), so the flag still works for a bare page.
- One command with a 10-minute limit returned after 24 minutes, and killed-run tests lasted over 4 minutes against a 2-minute limit. My inference is that the Mac was sleeping or suspending processes. I could not read the power log to confirm it.

## Not done

Nothing in the epic's scope. A passing official `npm run test:e2e` is still owed; re-run it with the Mac kept awake (for example `caffeinate -i npm run test:e2e`, which needed an approval I did not have).

## Assumptions and deviations

- Per triage, `playwright.config.ts` passes `--disable-audio-output` for every run, so end-to-end tests no longer use the real sound device. Audible playback is checked by hand.
- The live graph is fed by a second `recordFrames` on the same source, with the fold as its transform, so the scored recording stays raw.
- "Sung:" shows "—" during the count-in too: no note is due yet and the note guide shows no pitch.
- The "Singer N of M: name" line stays above the toolbar row.
- At exactly 600 cents the fold picks the same side as `foldCents`, so graph, guide and piano agree.
- The live line folds note by note; the result card shifts the whole take, as the spec says. A take that jumps octaves part-way can look different on the card.
- Two dev servers from an earlier run are still listening (processes 18637 and 18688). I could not stop them without approval; the end-to-end tests reuse them.

## How to see it

`npm run dev`, then Just for fun → Start → "I'm ready" (add `?simSeq=octaveDown` for a simulated low singer).

## Blocker

**What:** the official `npm run test:e2e` does not pass on this Mac right now. The application code is built and committed.

**Why the triaged fix is not enough:** the fake audio output is applied and committed, and triage expected 228 passed, 1 skipped. With that config, a lesson S14 does not touch still stalls in playback (`home.spec.ts:36`), as late as 17:25 to 17:41. So the sound device was not the only problem. I have not found the second cause; Mac sleep or process suspension is my inference.

**Options:**

1. Keep the Mac awake and unlocked (restart it first if convenient), then run `caffeinate -i npm run test:e2e`, or let the driver run it again. Recommended.
2. If it still stalls with the Mac awake, have the playback stall investigated as a defect. S14 does not change that code.

**Decision needed:** none about the epic. Someone needs to make sure the Mac stays awake for the test run.
