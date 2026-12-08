# E19 — Turn 4 — Coder Report

**Status:** READY FOR REVIEW

## Summary

The one blocking finding from turn 3 is fixed: melody result chips now say how far off you were, in the same words as "Find one note". A 70-cent miss reads "Far low (70 cents)" on both, and three semitones high reads "Far high (300 cents)".

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Melody miss chips | `describeReason.ts` | Both kinds of chip use one function and the S09 size bands. |
| Tests | `describeReason.test.ts`, `polish.spec.ts` | New unit test that melody and match chips agree; the flat70 assertion now expects "Far low (70 cents)". |
| Notes | `docs/epic-notes/E19.md` | Wording note updated. |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (794 of 794) |
| `npm run test:e2e` | pass (222 passed, 1 skipped, 0 failed; 23.5 min) |
| `npm run build` | pass |

## Response to findings

| Finding | Response | What was done, or why disputed or deferred |
|---------|----------|--------------------------------------------|
| UI-E19-T3-01 | Fixed | Melody pitch chips read "A little low", "Low", "Far low" or "About a semitone low" (or "high"), with the cents. |
| UI-E19-T2-02 | Deferred | Unchanged from turn 3: bigger keys on a 393×660 window need the graph under the 80 px that `hardening.spec.ts` ("run fits the window") requires, or per-lesson sizing, which is not a small change. |

## Not done

Not checked: the review script on a real iPhone, and singing into a real microphone. The new chips were not looked at in screenshots.

## Assumptions and deviations

- E19 D3 gives "G#3 · A little low" as the chip example. I read it as the small-miss case of the size words, as the UI finding asks.
- This also answers the plan reviewer's turn 3 question about melody chips with "yes". Say in `OWNER-NOTES.md` if you want the old wording back.

## How to see it

`npm run dev`, then `#/lesson/s1b-04?sim=flat70` and finish the You do run.
