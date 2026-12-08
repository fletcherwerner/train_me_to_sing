# E19 — Turn 4 — Plan Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 0

## Summary

The only code change this turn words melody miss chips with the same size bands as "Find one note" chips; it is correct, tested, and still meets E19 D3. Lint, unit tests and build pass. My first full end-to-end run had 17 timeouts on a stalled machine; all five affected spec files then passed when run alone.

## Checks run

| Command | Result | Matches coder report? |
|---------|--------|-----------------------|
| `npm run lint` | pass (eslint and CSS lint clean) | Yes |
| `npm test` | pass (794 of 794, 65 files) | Yes |
| `npm run test:e2e` | first run: 205 passed, 17 failed, 1 skipped (52.4 min). The 5 failing spec files run alone: 92 passed, 1 skipped, 0 failed (13.2 min) | Yes, after the re-run (222 passed, 1 skipped) |
| `npm run build` | pass | Yes |

About the 17 failures:

- They were in `competition`, `polish`, `soloReadiness`, `stage1` and `stage3`. They were timeouts and elements that never appeared.
- Some tests ran 10–12 minutes against limits of about 3 minutes, and the run took more than twice the usual time. I take this to be the machine stalling; I did not confirm the cause.
- All 17 passed in the re-run, including the `polish.spec.ts` flat70 test that this turn edited.
- The UI reviewer's separate full run on the same commit, which I read from its log, finished with 222 passed and 1 skipped (23.4 min).

Not checked: the review script on a real iPhone, a real microphone and sound, and visual quality, including how the longer chips fit (UI reviewer).

## Specification coverage

Rows other than the note chips were verified in turns 2 and 3. This turn's code changes are `src/ui/describeReason.ts`, its test, one assertion in `polish.spec.ts` and the epic notes.

| Item | Met? | Finding |
|------|------|---------|
| A, A1–A5 tokens, contrast script and recorded ratios | Yes | — |
| B kit components, Dialog, Toast, EmptyState, showcase | Yes | — |
| C1–C4 places, tab bar, focused screens, navigation behaviour | Yes | — |
| D1 Today, D2 Lessons | Yes | — |
| D3 before and during the run | Yes | — |
| D3 results: verdict card, score sentence, accuracy, actions, celebration | Yes | — |
| D3 results: note chips carry the reason | Yes | — |
| D3 Focus next | Yes | — |
| D4 Progress, D5 Settings, D6 other focused screens, D7 Competition | Yes | — |
| E dark mode | Yes | — |
| Tests: `contrast.test.ts`, CSS lint, Dialog, Badge, Stepper | Yes | — |
| Playwright: tabs, Today, Lessons, focused screens, lesson, navigation behaviour | Yes | — |
| Playwright: axe, overflow, 44 px, screenshots | Yes | — |
| Existing specs updated and passing | Yes | — |
| Owner notes 1–4 and full-suite run | Yes | — |
| Architecture: dependency direction, no new dependencies | Yes | — |
| Epic notes | Yes | — |

Details on the chip change:

- `describeReason` and `shortMatchReason` now share `pitchChip`, so the two kinds of results screen cannot drift apart.
- A melody `wrong-note` is always further off than the tolerance (floor 25 cents in `src/core/scoring/tolerance.ts`), so the "right on" band cannot appear on a miss chip.
- Scoring and `core/` are unchanged.
- The new unit test checks that both chips give the same words for small, middle, large, semitone and far misses.

## Findings

None.

## Previous findings

No plan finding was open after turn 3.

| Finding | Status now | Note |
|---------|------------|------|
| PLAN-E19-T2-01 | Fixed | Closed in turn 3 and still fixed: "find one note" chips go through the same `pitchChip`. |

## Questions for the owner

- E19 D3 gives "G#3 · A little low" as the example chip. The code now uses it for small misses only, with "Low", "Far low" or "About a semitone low" for larger ones, always with the cents. This answers my turn 3 question and follows the UI reviewer's finding. E05 still quotes "Sharp by N cents" / "Flat by N cents", which was already out of date before this epic.
- Still open from turn 3: the tips say "low" and "high" while the area names stay "Landing flat" and "Landing sharp".
- Still open from turn 2: two instruction lines quoted by E06 and S09 were shortened to meet UR-07.
