# E19 — Owner notes

## 2026-12-07: answer to the turn 1 blocker

**The audio failures were the machine, not E19.** On a quiet machine, on `epic/E19` at `c763816`, these all pass (8 of 8):

```
npx playwright test tests/e2e/accuracy.spec.ts tests/e2e/exercise.spec.ts tests/e2e/attempt.spec.ts
```

**Neither option (a) nor (b).** The full suite was run on the same commit: 203 passed, 1 skipped, **9 failed** (22.9 min). The 9 failures are real E19 problems. Fix them in the next turn; don't approve with known failures.

1. **`home.spec.ts:36` and `:54`.** The unit toggle for `lesson-s2-01` isn't found: `[data-testid^="unit-"]:has([data-testid="lesson-s2-01"]) [data-testid^="unit-toggle-"]`.
   - Either Stage 2 units have no `unit-…` wrapper or toggle the way Stage 1 units do, or the helper in the spec is wrong.
   - Make every unit, in all stages, use the same collapsible markup and test ids.
2. **`hardening.spec.ts:204`, "run fits the window", for `s1b-04`, `s3-01` and `s3-04`.** These are layout regressions against UR-22. Fix the layout, not the test.
   - `s1b-04`, phone, toolbars showing, running and graded: the graph is outside the viewport (`y` 597, height 90, in an 852 px window with the action bar).
   - `s3-01` and `s3-04`, laptop, idle at I do: the graph overlaps the controls.
   - Everything the test checks must stay in view, and nothing may overlap, with the action bar showing.
3. **`competition.spec.ts:74` (laptop and phone).** The test waits for `home-progress`, which no longer exists with the tab bar.
   - Update the spec to reach Progress through the Progress tab.
   - Keep the check that nothing is stored and that Progress shows no new activity.
4. **`competition.spec.ts:213` (laptop and phone).** The leave dialog's text is now split into a title and a body: "Leave the competition?" and "Scores will be lost.".
   - The new `Dialog` is fine.
   - Update the assertion to check the title and the body separately, as E18 specified.

**For this turn and the reviews:**
- Run the full `npm run test:e2e` to the end and report the exact pass, fail and skip counts. It takes about 23 minutes; let it finish rather than stopping it at 10 minutes.
- Do this on a quiet machine. If audio specs fail with "Sound is paused", re-run those spec files alone before calling it an environment problem.
- Reviewers: run the full suite once as well, and quote the counts.

## 2026-12-07: answer to the turn 3 scan stop

The scan stopped the turn 3 commit because the UI reviewer saved a full test log, `turn-03/ui-scripts/e2e.log`, with absolute home paths. The log was moved to `.driver-logs/E19/`, and `comms/**/*.log` is now ignored. The turn 3 reviews stand as written; carry on with turn 4 from them. Keep logs as `.log` files and quote only the lines you need, with `~` for the home folder.
