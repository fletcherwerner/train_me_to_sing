# E19 — Turn 3 — Plan Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 0

## Summary

The one blocking finding from turn 2 is fixed: "find one note" miss chips now say how far off you were, using the same size bands as the run list. All four checks pass, including the full end-to-end suite (222 passed, 1 skipped), and the other changes this turn break nothing in the plan.

## Checks run

| Command | Result | Matches coder report? |
|---------|--------|-----------------------|
| `npm run lint` | pass (eslint and CSS lint clean) | Yes |
| `npm test` | pass (793 of 793, 65 files) | Yes |
| `npm run test:e2e` | pass (222 passed, 1 skipped, 0 failed; 23.4 min) | Yes |
| `npm run build` | pass | Yes |

Not checked: the review script on a real iPhone, a real microphone and sound, and visual quality (UI reviewer).

## Specification coverage

Rows other than the chip, tip and tap-target items were verified in turn 2. This turn's changes (`git diff 5804ef9 HEAD`) were checked against them.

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
| Architecture: dependency direction (as changed by E19) | Yes | — |
| Epic notes | Yes | — |

## Findings

None.

## Previous findings

| Finding | Status now | Note |
|---------|------------|------|
| PLAN-E19-T2-01 | Fixed | `shortMatchReason` (`src/ui/describeReason.ts`) shares the S09 bands with `describeCents` and says low or high. Unit tests cover a small, middle, semitone and far miss, and the flat70 e2e assertion expects "Far low (70 cents)". "About a semitone" now means 85–115 cents, so a 300-cent miss reads "far" in the run list too, which matches S09's "near 100". |

## Questions for the owner

- Melody lesson chips say "A little low (N cents)" however large the miss, while "find one note" chips now size it ("Far low (70 cents)"). The melody wording is older than this epic and no document gives it size bands, so it is not counted here. Should melody chips use the same bands?
- The results tip and Progress now say notes were "low" or "high", while the area names stay "Landing flat" and "Landing sharp". E17's example sentence reads "4 of 6 notes were flat". Say in `OWNER-NOTES.md` if you want the old wording back.
- Still open from turn 2: two instruction lines quoted by E06 and S09 were shortened to meet UR-07.
