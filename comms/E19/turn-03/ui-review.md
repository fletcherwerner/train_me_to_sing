# E19 — Turn 3 — UI Review

**Verdict:** CHANGES REQUIRED

**Blocking open:** 1 · **Non-blocking open:** 1

## Summary

The tip links are now easy to tap, and "Find one note" chips now say how far off you were. Melody lesson chips were not changed, so they call every pitch miss "A little", including a note three semitones high, and the same 70-cent miss reads differently on the two kinds of results screen.

## Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| "Find one note": running, results after singing low, silent (light and dark) | OK | OK | `screenshots/match-live-phone-6.png`, `screenshots/match-flat70-laptop-results.png`, `screenshots/match-flat70-phone-results.png`, `screenshots/match-silent-phone-dark-results-full.png` |
| Melody lesson: We do and You do running, including a 393×660 window | OK | OK | `screenshots/s1b04-flat70-laptop-wedo-running.png`, `screenshots/s1b04-flat70-phone-youdo-running.png`, `screenshots/s1b04-flat70-short-youdo-running.png` |
| Melody results: low, three semitones high | Issue | Issue | `screenshots/s1b04-flat70-phone-results.png`, `screenshots/s1b04-sharp300-phone-results.png` |
| Melody results: pass (dark), silent | OK | OK | `screenshots/s1b04-perfect-phone-dark-results.png`, `screenshots/s1b04-silent-phone-results.png` |
| Today, Lessons, Progress, Settings | OK | OK | `screenshots/home-phone-dark.png`, `screenshots/tabs-laptop-lessons.png`, `screenshots/s1b04-flat70-phone-progress.png`, `screenshots/tabs-phone-dark-settings.png` |
| Mic check, range setup | OK | OK | `screenshots/tabs-laptop-mic.png`, `screenshots/tabs-phone-dark-range.png` |

## Requirements checked

| Requirement | Met? | Finding |
|-------------|------|---------|
| UR-01 | Yes | UI-E19-T2-02 (short windows, non-blocking) |
| UR-02 | Yes | — |
| UR-03 | Yes | — |
| UR-04 | Yes (not repeated this turn) | — |
| UR-05 | Yes | — |
| UR-06 | Yes | — |
| UR-07 | Yes | — |
| UR-08 | Yes | — |
| UR-09 | Yes | — |
| UR-10 | Yes | — |
| UR-11 | Yes | — |
| UR-12 | Partial | UI-E19-T3-01 |
| UR-13 | Yes | — |
| UR-14 | Yes | — |
| UR-15 | Yes (not repeated this turn) | — |
| UR-16 | Yes (not repeated this turn) | — |
| UR-17 | Yes (not repeated this turn) | — |
| UR-18 | Yes (on the Lessons tab, per your 2026-12-02 decision) | — |
| UR-19 | Yes (not repeated this turn) | — |
| UR-20 | Yes | — |
| UR-21 | Yes | — |
| UR-22 | Yes | — |
| UR-23 | Yes | — |
| UR-24 | No | UI-E19-T3-01 |
| UR-25 | Yes | — |
| UR-26 | Yes (back button or tab bar) | — |
| UR-27 | Yes | — |

## Findings

### UI-E19-T3-01 — Melody chips call every pitch miss "A little"

- **Severity:** Blocking
- **Status:** Open
- **Where:** melody lesson results, both sizes; `screenshots/s1b04-sharp300-phone-results.png`, `screenshots/s1b04-flat70-phone-results.png`, compared with `screenshots/match-flat70-phone-results.png`
- **Requirement:** `UR-24` "The same meaning uses the same colour and wording on every screen."; `UR-12` "for misses the reason in plain words"
- **Problem:** Singing three semitones high shows "A little high (300 cents)" on every chip, which tells a beginner they were nearly there. Singing 70 cents low shows "A little low (70 cents)" in Do–re–mi and "Far low (70 cents)" in "Find one note". The second difference started this turn, when only the "Find one note" chips changed.
- **Change needed:** Word melody chips (`describeReason`, pitch misses) with the same size bands as the "Find one note" chips: "A little low (20 cents)", "Low (45 cents)", "Far low (70 cents)", "About a semitone low (100 cents)", "Far high (300 cents)". Update the tests that expect the old text.

## Previous findings

| Finding | Status now | Note |
|---------|------------|------|
| UI-E19-T2-01 | Fixed | "Mic check" and "Practise: …" are 44 px tall on silent and low results; no link or button under 44 px was found on the results screens. |
| UI-E19-T2-02 | Open | Non-blocking. Keys are still small at 393×660 (`screenshots/s1b04-flat70-short-youdo-running.png`). The coder deferred it because an existing layout check requires an 80 px graph, which is a fair reason for now. |
| UI-E19-T2-03 | Withdrawn | E17 names the areas "Landing flat" and "Landing sharp", so the title stays. The sentence under it now says "low" or "high". See Proposed requirement changes. |

## Not verified

- Review script steps 1, 2, 3 and 7 with a real microphone, headphones and an iPhone: nothing was heard or sung. The simulated singer was used.
- Real iPhone Safari: safe-area insets, toolbars and the actual window height were only emulated.
- The pass celebration and ring-fill motion, and reduced motion.
- Review script steps 4, 5 (reset dialog) and 8, Today's practice, the competition and import were not recaptured this turn. They were checked in turn 2, and this turn's code changes do not touch their layout.
- Full end-to-end suite, run once by me: 218 passed, 4 failed, 1 skipped (20.0 min). All 4 failures were in `stage1.spec.ts`, each "connection refused" from the test server rather than a screen fault. That file run alone: 18 of 18 passed. The coder reported 222 passed, 1 skipped.

## Proposed requirement changes

- Pitch wording: "Pitch is always described as low or high, never flat or sharp, with one set of size words." Today "Find one note" shows "A little low: go up (−70 cents)" while you sing, then "mostly far flat (−70 cents)" for the same note (`screenshots/match-live-phone-6.png`). Those two texts follow earlier epics (S10 and S09) that disagree, so this review does not block on them. It would also rename E17's "Landing flat" and "Landing sharp".
- UR-18: "The Lessons tab shows every lesson's status …", to match your 2026-12-02 navigation decision.
- UR-26: "Every screen has an obvious way back: the tab bar on main screens, a back button on focused screens."
- UR-05: say whether it applies to the competition piano, where other people sing in any octave.
- New: each of target, your voice, hit, miss and danger has one colour on every screen.
