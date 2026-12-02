# S12 — Turn 1 — UI Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 2

## Summary

The owner can use what this epic delivers. After a failed You do the key stays the same ("Starting on …" unchanged, button reads "Try again (same key)", primary). At Practise the retry shows "The guide is on for this try.", the guide strip and the "Sung" label from the first note, and the results say "The guide helped on every note this time." At Prove the retry keeps the key and shows no guide and no retry line. Two wording and layout rough edges are non-blocking.

## Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Practise You do, first attempt (no guide) | OK | OK | `screenshots/practise-laptop-1-before.png`, `practise-phone-1-before.png` |
| Practise fail results ("Try again (same key)") | OK | OK | `practise-*-2-fail-results.png` |
| Practise retry ready (retry-help line) | OK | Issue (non-blocking) | `practise-*-3-retry-ready.png`, `practise-phone-3b-retry-help-scrolled.png` |
| Practise retry, singing (guide on) | Issue (non-blocking) | Issue (non-blocking) | `practise-*-4-retry-singing.png` |
| Practise retry results (guide-helped line) | OK | OK | `practise-*-5-retry-results.png` |
| Prove fail, retry ready, singing, results | OK | OK | `prove-*-2..5-*.png` |

## Requirements checked

| Requirement | Met? | Finding |
|-------------|------|---------|
| UR-07 | Partial | UI-S12-T1-01 |
| UR-08 | Yes | — |
| UR-12 / UR-13 / UR-14 | Yes (results unchanged apart from button and guide line) | — |
| UR-21 | Yes (no horizontal scroll at 393 px, scrollWidth 393) | — |
| UR-22 | Yes during the run | UI-S12-T1-02 (ready state only) |
| UR-24 | Yes (same wording and colours as earlier screens) | — |

## Findings

### UI-S12-T1-01 — "Less help" caption contradicts the guide on a retry

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** Practise You do on a retry, ready and singing, both sizes; `screenshots/practise-phone-4-retry-singing.png`, `practise-laptop-4-retry-singing.png`
- **Requirement:** UR-07 (one short line of what to do now); epic section B
- **Problem:** The level caption still reads "Less help: the piano shows the targets, but not your voice. The graph comes after." while the guide, the dot and the graph are showing. The strip also says "Sing to see your dot" under a "Your turn" count-in, which is fine, but the caption is wrong for this try.
- **Change needed:** While `retryHelp` is on, replace or drop the "Less help…" caption (for example, "Guide on: your voice shows as you sing.").

### UI-S12-T1-02 — Retry line is low on the phone

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** Practise retry ready, 393 px; `screenshots/practise-phone-3-retry-ready.png`
- **Requirement:** epic section B ("A line above Start")
- **Problem:** The page is 955 px tall. "The guide is on for this try." sits at about y 735, under the old miss chips and the target strip, so it is at the very bottom of the first screen. A student could press Try again without seeing it. The in-lesson run button still reads "Try again" (the coder noted this), while the results button reads "Try again (same key)".
- **Change needed:** Move the line next to the Start/Try again button, or above the piano. Optionally use "Try again (same key)" on the in-lesson run button too, for consistency.

## Previous findings

Turn 1: none.

## Not verified

- Real microphone and speakers: the sound and sung dot with a human voice (the simulated singer was used).
- Real iPhone behaviour (Playwright at 393×852 only).
- Dark mode and the pass-then-new-key step were not screenshotted. The coder's e2e spec covers the new key after a pass.

## Proposed requirement changes

None
