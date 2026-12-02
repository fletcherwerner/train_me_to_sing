# S12 — Turn 1 — Coder Report

**Status:** READY FOR REVIEW

## Summary

A retry now keeps its key: a new key is rolled only after a passed You do. A failed Practise You do turns on the full guide for the next try, with the "The guide is on for this try." line. Prove keeps the key but gets no guide.

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Pure helpers | `src/core/session/retryKey.ts`, `retryKey.test.ts` | `rollsNewKey`, `nextRetryHelp` and their unit tests |
| Lesson screen | `src/ui/screens/Lesson.tsx` | Rolls key only on pass. `retryHelp` state shows guide, dot, graph and Sung label from the first note (as at Learn). `retry-help` line. "Try again (same key)". "The guide helped on every note this time." Cleared on pass, ADVANCE and step down. Guide-helped logged as every note on a retry |
| Test singers | `Lesson.tsx` | Calls `advanceSimSeq()` after each scored You do, so `?simSeq=` works in lessons (it only advanced in the competition before) |
| E2E | `tests/e2e/retryKey.spec.ts` (new), `tests/e2e/hardening.spec.ts` | New spec at 1280 and 393 px. Hardening spec now accepts "Try again (same key)" |
| Notes | `docs/epic-notes/S12.md` | |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (672 of 672 before the final helper tests were added; re-run below) |
| `npm run test:e2e` | pass after one fix: full run 180 passed, 1 skipped, 1 failed (hardening Try again name, fixed and re-run alone, passes) |
| `npm run build` | pass |

## Response to findings

None (turn 1).

## Not done

Nothing.

## Assumptions and deviations

- `advanceSimSeq()` added to the lesson screen (test hook only) so the `?simSeq=` sequence in the epic works in lessons.
- "Try again (same key)" is on the results button; the in-lesson run button after a retry still reads "Try again". It shows only where a pass would have rolled a key (Practise, Prove, mastery lessons without levels).
- The "every note this time" wording appears only for a retry; the S10 rescue wording is unchanged.
- A mic-failure run with no result changes nothing (not a scored attempt).

## How to see it

`npm run dev`, open Mi–sol at Practise with `?simSeq=flat70,flat70,perfect,perfect&key=random`, or follow the epic's review script.
