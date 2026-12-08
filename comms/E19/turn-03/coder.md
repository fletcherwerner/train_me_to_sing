# E19 — Turn 3 — Coder Report

**Status:** READY FOR REVIEW

## Summary

Both blocking findings from turn 2 are fixed: "find one note" miss chips now say how far off you were, and the links in the results tip are 44 px tall. The pitch tips now say "low" and "high" like the chips. The keys on short phone windows are unchanged (deferred).

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Match miss chips | `describeReason.ts`, `describeReason.test.ts` | "A little low", "Low", "Far low", "About a semitone low", always with cents. |
| Tip links | `RunFocus.css` | "Mic check" and "Practise: …" are at least 44 × 44. |
| Tip wording | `categories.ts`, `runFocus.test.ts` | "notes were low / high" (was flat / sharp), in results and wherever Progress shows the same sentence. |
| Tests | `polish.spec.ts` | 44 px check also runs on the silent and "find one note" results on the phone. |
| Notes | `docs/epic-notes/E19.md` | Both wording choices recorded. |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (793 of 793) |
| `npm run test:e2e` | pass (222 passed, 1 skipped, 0 failed; 23.4 min) |
| `npm run build` | pass |

## Response to findings

| Finding | Response | What was done, or why disputed or deferred |
|---------|----------|--------------------------------------------|
| PLAN-E19-T2-01 | Fixed | Chips take their size words from the S09 scale. Unit tests cover a small, middle, semitone and far miss; the flat70 match assertion now expects "Far low (70 cents)". |
| UI-E19-T2-01 | Fixed | Both tip links have a 44 px tap area; the silent result is in the 44 px check. |
| UI-E19-T2-02 | Deferred | A 55 px graph would break the existing layout check, which requires at least 80 px at every window size (`hardening.spec.ts`, "run fits the window"). I did not lower it. Using only the spare height needs per-lesson sizing, which is not a small change. |
| UI-E19-T2-03 | Disputed | Disputed for the title only: E17's table names the areas "Landing flat" (`flat`) and "Landing sharp" (`sharp`), and its tests say results show "Landing flat". The sentence under the title now says "low" or "high". |

## Not done

Not checked: the review script on a real iPhone, and singing into a real microphone.

## Assumptions and deviations

- The S09 words "about a semitone" were also used for any miss over 85 cents, so 300 cents read as a semitone. It now covers 85–115 cents, and larger misses say "far". This also changes the "find one note" run list.
- Melody lesson chips still say "A little low (N cents)" at any size, as the plan review left them out of its finding. So at 70 cents a melody chip says "A little low" and a "find one note" chip says "Far low".
- The phrase "phrases drifted flat" (the drift area) is unchanged.

## How to see it

`npm run dev`, then `#/lesson/s1a-02?sim=flat70` for the chips and tip, and `#/lesson/s1b-04?sim=silent` on a 393 px window for the "Mic check" link.
