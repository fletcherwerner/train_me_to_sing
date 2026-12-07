# E19 — Turn 2 — Plan Review

**Verdict:** CHANGES REQUIRED

**Blocking open:** 1 · **Non-blocking open:** 0

## Summary

All 19 findings from turn 1 are fixed, and all four checks pass, including the full end-to-end suite (222 passed, 1 skipped). One new defect stands in the way: the new result chips for "find one note" lessons call every pitch miss "A little low" or "A little high", however far off it was.

## Checks run

| Command | Result | Matches coder report? |
|---------|--------|-----------------------|
| `npm run lint` | pass (eslint and CSS lint clean) | Yes |
| `npm test` | pass (792 of 792, 65 files) | Yes |
| `npm run test:e2e` | pass (222 passed, 1 skipped, 0 failed; 23.4 min) | Yes: the report gives 220 for its full run and expects 222 with the two tests added after it |
| `npm run build` | pass | Yes |

Not checked: the review script on a real iPhone, a real microphone and sound, and visual quality (UI reviewer).

## Specification coverage

| Item | Met? | Finding |
|------|------|---------|
| A, A1 colour roles, contrast script and recorded ratios | Yes | — |
| A2–A5 type, spacing, radius, elevation, motion tokens | Yes | — |
| B kit components, Dialog, Toast, EmptyState | Yes | — |
| B showcase `#/dev/ui`, not linked | Yes | — |
| C1, C2 places and tab bar | Yes | — |
| C3 focused screens, header, back, best-accuracy line in the body | Yes | — |
| C4 titles, focus, scroll, Not found, guards, competition setup kept | Yes | — |
| D1 Today | Yes | — |
| D2 Lessons | Yes | — |
| D3 before and during the run (melody and match lessons) | Yes | — |
| D3 results: verdict card, score sentence, accuracy, actions, celebration | Yes | — |
| D3 results: note chips carry the reason | Partial | PLAN-E19-T2-01 |
| D3 Focus next | Yes | — |
| D4 Progress | Yes | — |
| D5 Settings | Yes | — |
| D6 other focused screens | Yes | — |
| D7 Competition | Yes | — |
| E dark mode | Yes | — |
| Tests: `contrast.test.ts`, CSS lint, Dialog, Badge, Stepper | Yes | — |
| Playwright: tabs, Today, Lessons, focused screens, lesson, navigation behaviour | Yes | — |
| Playwright: axe, overflow, 44 px, screenshots | Yes | — |
| Existing specs updated and passing | Yes | — |
| Owner notes 1–4 and full-suite run | Yes | — |
| Architecture: dependency direction (as changed by E19) | Yes | — |
| Epic notes | Yes | — |

## Findings

### PLAN-E19-T2-01 — Match result chips call a far miss "A little low"

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/describeReason.ts:40-43` (`shortMatchReason`), used at `src/ui/screens/MatchRun.tsx` in the results `SequenceStrip` (`reasons=`)
- **Requirement:** S09 C: "After each target (in the run list) and in the results list, one line per target" with "Cents wording: within ±10 \"right on\"; 10–30 \"a little flat/sharp\"; 30–60 \"flat/sharp\"; above 60 \"far flat/sharp\" or \"about a semitone flat/sharp\" near 100. Always with the number." E19 Goal: "Nothing about lessons, scoring, audio or stored data changes."
- **Problem:** The chips replace the S09 results list, and `shortMatchReason` writes "A little low/high (N cents)" for any N above 10. A target missed by 300 or 500 cents reads "A little high (500 cents)". The run list for the same note says "far sharp (+500 cents)", and `test-results/e19-screens/match-results-phone-light.png` shows "A little low (70 cents)" where the run list says "far flat". The function has no unit test.
- **Change needed:** In `shortMatchReason`, take the size words from the S09 scale (`describeCents`), keeping low/high if wanted: for example "A little low (20 cents)", "Low (45 cents)", "Far high (300 cents)", "About a semitone low (100 cents)". Add unit tests for a small, a middle, a semitone and a far miss, and update the match flat70 assertion in `tests/e2e/polish.spec.ts` to the new wording. Melody chips (`describeReason`) are not part of this finding.

## Previous findings

| Finding | Status now | Note |
|---------|------------|------|
| PLAN-E19-T1-01 | Fixed | `best-accuracy` is on I do, We do, You do (all levels) and the match run; asserted in e2e. |
| PLAN-E19-T1-02 | Fixed | Miss chips show reason and accuracy. |
| PLAN-E19-T1-03 | Fixed | `consistentMiss` covers low, high, early, late, drifted, slid, silent and octave; unit tests added. |
| PLAN-E19-T1-04 | Fixed | Piano above graph; "Note n of m" is a chip; one leading line. |
| PLAN-E19-T1-05 | Fixed | One chip per target with the same test ids. Its wording is PLAN-E19-T2-01. |
| PLAN-E19-T1-06 | Fixed | `keyPx` makes the keys fill the column; specs measure the keys in the lesson and the competition. |
| PLAN-E19-T1-07 | Fixed | `Card` sections and `EmptyState`. |
| PLAN-E19-T1-08 | Fixed | Cards on all four screens; import has an action bar. |
| PLAN-E19-T1-09 | Fixed | One sentence with an inline link. |
| PLAN-E19-T1-10 | Fixed | Link removed. |
| PLAN-E19-T1-11 | Fixed | Separate wording when only the fitting lessons are passed; e2e test added. |
| PLAN-E19-T1-12 | Fixed | Danger buttons are never auto-focused; the spec asserts Merge has focus. |
| PLAN-E19-T1-13 | Fixed | `keydown` is on `document`; unit and e2e tests. |
| PLAN-E19-T1-14 | Fixed | Helpers moved to `src/ui/navigation/`. The one other `ui → app` import (`UpdateBanner.tsx`) dates from E10. |
| PLAN-E19-T1-15 | Fixed | The test now fails for a colour the dark block does not set. |
| PLAN-E19-T1-16 | Fixed | Toast takes a sequence number. |
| PLAN-E19-T1-17 | Fixed | Both schemes for the listed states. |
| PLAN-E19-T1-18 | Fixed | The listed buttons use the kit; durations are tokens. |
| PLAN-E19-T1-19 | Fixed | Said once; the info text has a retry version. |

## Questions for the owner

Turn 2 shortened two instruction lines that earlier documents quote word for word, to meet UR-07 ("one short line"). E06 gives "Your turn. The piano is silent; follow the lit key." and the screen now says "Your turn: follow the lit key.". S09 keeps "Now sing it and hold the note." for the whole sing time, and it is now replaced by "✓ Found it — keep holding." once the note is found. This review does not count either against the epic; say in `OWNER-NOTES.md` if you want the old wording back.
