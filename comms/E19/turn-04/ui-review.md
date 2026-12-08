# E19 — Turn 4 — UI Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 2

## Summary

Melody and "Find one note" results now describe a miss in the same words: 70 cents low reads "Far low (70 cents)" on both, and three semitones high reads "Far high (300 cents)". Two small issues remain: keys are small in a short phone window, and a song sung steadily but low also says the notes "wobbled or faded".

## Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Do–re–mi results: 70 cents low, three semitones high | OK | OK | `screenshots/s1b04-flat70-laptop-results.png`, `screenshots/s1b04-flat70-phone-results.png`, `screenshots/s1b04-sharp300-phone-results.png` |
| Hot Cross Buns results: 70 cents low (phone in dark) | OK | OK | `screenshots/s301-flat70-laptop-results.png`, `screenshots/s301-flat70-phone-dark-results-full.png` |
| Chips with the longest wording, "About a semitone high (100 cents)" (text swapped in by my script to test the layout) | OK | OK | `screenshots/s301-flat70-laptop-longest-wording.png`, `screenshots/s301-flat70-phone-dark-longest-wording.png` |
| "Find one note" results: 70 cents low | OK | OK | `screenshots/match-flat70-laptop-results.png`, `screenshots/match-flat70-phone-results.png` |
| Do–re–mi, You do running | OK | OK | `screenshots/s1b04-flat70-laptop-youdo-running.png`, `screenshots/s1b04-flat70-phone-youdo-running.png` |
| Today, Lessons, Progress, Settings | OK | OK | `screenshots/tabs-phone-today.png`, `screenshots/tabs-phone-lessons.png`, `screenshots/tabs-laptop-dark-progress.png`, `screenshots/tabs-laptop-dark-settings.png` |

## Requirements checked

Rows marked "turn 3" or "turn 2" were not recaptured. The only app code changed since turn 3 is the wording of melody miss chips.

| Requirement | Met? | Finding |
|-------------|------|---------|
| UR-01 | Yes | UI-E19-T2-02 (short windows, non-blocking) |
| UR-02 | Yes (turn 3) | — |
| UR-03 | Yes (turn 3) | — |
| UR-04 | Yes (turn 2) | — |
| UR-05 | Yes | — |
| UR-06 | Yes | — |
| UR-07 | Yes | — |
| UR-08 | Yes | — |
| UR-09 | Yes (turn 3) | — |
| UR-10 | Yes | — |
| UR-11 | Yes | — |
| UR-12 | Yes | — |
| UR-13 | Yes | — |
| UR-14 | Yes | UI-E19-T4-01 (non-blocking) |
| UR-15 | Yes (turn 2) | — |
| UR-16 | Yes (turn 2) | — |
| UR-17 | Yes (turn 2) | — |
| UR-18 | Yes (on the Lessons tab, per your 2026-12-02 decision) | — |
| UR-19 | Yes (turn 2) | — |
| UR-20 | Yes | — |
| UR-21 | Yes | — |
| UR-22 | Yes | — |
| UR-23 | Yes | — |
| UR-24 | Yes | — |
| UR-25 | Yes (turn 3) | — |
| UR-26 | Yes (back button or tab bar) | — |
| UR-27 | Yes | — |

## Findings

### UI-E19-T4-01 — A steady but low song is also told its notes "wobbled or faded"

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** Hot Cross Buns results, both sizes; `screenshots/s301-flat70-laptop-results.png`, `screenshots/s301-flat70-phone-dark-results-full.png`
- **Requirement:** `UR-14` "Results give one concrete tip for what to change next time."
- **Problem:** The simulated singer held every note perfectly steady, 70 cents low. "Focus next" correctly says the notes were low, then adds "17 of 17 notes wobbled or faded before the end", which is not what happened and gives you a second thing to fix. This follows E17's rule for "Holding steady" (a note held on pitch for under 60% counts), so E19 did not introduce it.
- **Change needed:** In a later epic, do not count a note as "Holding steady" when its only fault is that it was steadily low or high, so that only the pitch tip shows.

## Previous findings

| Finding | Status now | Note |
|---------|------------|------|
| UI-E19-T3-01 | Fixed | "Far low (70 cents)" on Do–re–mi and "Find one note"; "Far high (300 cents)" for three semitones high. The longest wording fits at both sizes. |
| UI-E19-T2-02 | Open | Non-blocking. Piano keys are still small in a 393×660 phone window (Safari toolbars showing). Not recaptured this turn, as the layout code has not changed. The coder deferred it for the same reason as turn 3. |

## Not verified

- Review script steps 1, 2, 3 and 7 with a real microphone, headphones and an iPhone: nothing was heard or sung. The simulated singer was used.
- Real iPhone Safari: safe-area insets, toolbars and the actual window height were only emulated.
- The pass celebration and ring-fill motion, and reduced motion.
- Review script steps 4, 5 (reset dialog), 6 on every screen and 8, Today's practice, range setup, mic check, the competition and import were not recaptured this turn.
- Full end-to-end suite: by mistake it ran three times for this review. The last run, at about 21:51: 222 passed, 1 skipped, 0 failed (23.5 min). The first two overlapped: one passed with the same counts, the other had one failure, `stage1.spec.ts:252` "after a perfect Unit B run … (laptop)". That test passed in both other runs, so I take the failure to be caused by the load of two runs at once.

## Proposed requirement changes

- Pitch wording: "Pitch is always described as low or high, never flat or sharp, with one set of size words." The tip is still headed "Landing flat" or "Landing sharp" (E17) above text and chips that say "low" or "high".
- UR-14: say whether "one concrete tip" allows the two "Focus next" areas that E17 specifies for longer runs.
- UR-18: "The Lessons tab shows every lesson's status …", to match your 2026-12-02 navigation decision.
- UR-26: "Every screen has an obvious way back: the tab bar on main screens, a back button on focused screens."
- UR-05: say whether it applies to the competition piano, where other people sing in any octave.
- New: each of target, your voice, hit, miss and danger has one colour on every screen.
