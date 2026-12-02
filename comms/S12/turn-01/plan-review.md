# S12 — Turn 1 — Plan Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 1

## Summary

The work meets the epic. The key is rolled only after a pass, through a pure `rollsNewKey` helper. A failed Practise You do sets `retryHelp`, which shows the full guide, dot, graph, Sung label and the "The guide is on for this try." line. Prove keeps its key and gets no guide. One minor wording point is left open, and I could not run the full e2e suite to the end.

## Checks run

| Command | Result | Matches coder report? |
|---------|--------|-----------------------|
| `npm run lint` | pass | Yes |
| `npm test` | 672 of 672 pass | Yes |
| `npm run test:e2e` | The full run exceeded the 10-minute limit and was stopped. I ran `retryKey.spec.ts` and `hardening.spec.ts` alone: 20 passed, at 1280 and 393 px. | Partly. The full run was not completed by me. |
| `npm run build` | pass | Yes |

## Specification coverage

| Item | Met? | Finding |
|------|------|---------|
| A. Pure `rollsNewKey` helper (`src/core/session/retryKey.ts`) | Yes | — |
| A. Key rolled only on a pass, in the You do completion path (`Lesson.tsx:512`) | Yes | — |
| A. `ADVANCE`, step down and open still choose a key | Yes | — |
| B. `retryHelp` state, set on a Practise fail, cleared by a pass, a level change or unmount | Yes | — |
| B. Full guide, dot, graph and Sung label from the first note; the rescue is not used (`helpedNotes` is 0) | Yes | — |
| B. `retry-help` line, never set at Prove | Yes | — |
| C. "Try again (same key)" label | Yes | PLAN-S12-T1-01 |
| C. "The guide helped on every note this time." | Yes | — |
| Unit tests for `rollsNewKey` and `nextRetryHelp` | Yes | — |
| Playwright: same key, retry guide and Prove at 1280 and 393 px | Yes | — |
| Existing specs updated | Yes | — |
| Scope: no changes to Learn, Match, scoring or the competition | Yes | — |

## Findings

### PLAN-S12-T1-01 — Review script says the retry-help line shows on the results screen

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** `src/ui/screens/Lesson.tsx:954`
- **Requirement:** `planning/epics/S12-retry-same-key.md`, Review script step 2: after the miss, the line "The guide is on for this try." shows.
- **Problem:** `retry-help` renders only when `step === 'youDo'`, so it does not show on the results screen. It shows once the student presses Try again. This matches the Specification ("while `retryHelp` is set and the step is You do"), so it is the script that is loose. The Playwright spec passes with the current behaviour.
- **Change needed:** None required. Optionally, also show the line near "Try again" on the results screen.

## Previous findings

None (turn 1).

## Questions for the owner

None
