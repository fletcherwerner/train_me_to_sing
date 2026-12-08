# E19 — Turn 2 — UI Review

**Verdict:** CHANGES REQUIRED

**Blocking open:** 1 · **Non-blocking open:** 2

## Summary

All 15 findings from turn 1 are fixed: the piano is large again on the laptop and a tall phone, results give one tip that names the miss, and the focused screens match the rest of the app. One small problem remains: the new "Mic check" link in the results tip is only 20 px tall on the phone, too small to tap reliably.

## Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Today (light, dark), Lessons, Settings, reset dialog, toast | OK | OK | `screenshots/tabs-phone-today.png`, `screenshots/home-laptop-dark.png`, `screenshots/lessons-laptop.png`, `screenshots/tabs-phone-lessons-open.png`, `screenshots/tabs-laptop-settings.png`, `screenshots/dialogs-phone-reset.png`, `screenshots/dialogs-phone-toast.png` |
| Progress: empty, with a run | OK | OK | `screenshots/progress-laptop-dark.png`, `screenshots/s1b-04-perfect-phone-13-progress-after.png` |
| Lesson: We do and You do, running, done, retry | OK | OK | `screenshots/s1b-04-perfect-laptop-06-wedo-running.png`, `screenshots/s1b-04-flat70-phone-06-wedo-running.png`, `screenshots/s1b-04-octaveDown-phone-dark-06-wedo-running.png`, `screenshots/s1b-04-perfect-phone-07-wedo-done.png`, `screenshots/practise-04-retry-phone.png` |
| Lesson on short phone windows (393×660) | — | OK | `screenshots/s1b-04-flat70-short-06-wedo-running.png`, `screenshots/s1b-04-flat70-short-09-youdo-running.png`, `screenshots/h660-retry-singing.png`, `screenshots/song-h660-wedo-running.png` |
| Lesson results: pass, flat, wrong octave, silent song | OK | Issue | `screenshots/s1b-04-perfect-laptop-10-results.png`, `screenshots/s1b-04-flat70-phone-10-results.png`, `screenshots/s1b-04-octaveDown-phone-dark-10-results-full.png`, `screenshots/s3-04-silent-phone-10-results.png` |
| "Find one note": running, pass, miss, silent | OK | Issue | `screenshots/match-perfect-02-laptop.png`, `screenshots/match-flat70-02-phone.png`, `screenshots/match-flat70-03-end-laptop.png`, `screenshots/match-perfect-03-end-full-phone.png`, `screenshots/x-silent-match-results.png` |
| Today's practice, stop dialog | OK | OK | `screenshots/practice-phone-02-running.png`, `screenshots/dialogs-phone-practice-stop.png` |
| Range setup, mic check (running, error), calibrate, import error | OK | OK | `screenshots/range-phone-02-step01.png`, `screenshots/range-phone-02-step06.png`, `screenshots/x-mic-held-2.png`, `screenshots/mic-phone-05-denied.png`, `screenshots/settings-calibrate-phone-dark.png`, `screenshots/misc-phone-import-error.png` |
| Competition: singing, leaderboard | OK | OK | `screenshots/comp-laptop-04-sing.png`, `screenshots/comp-phone-04-sing.png`, `screenshots/comp-phone-09-leaderboard.png` |
| Not found | OK | OK | `screenshots/no-such-page-phone.png` |

## Requirements checked

| Requirement | Met? | Finding |
|-------------|------|---------|
| UR-01 | Yes | UI-E19-T2-02 (short windows, non-blocking) |
| UR-02 | Yes | — |
| UR-03 | Yes | — |
| UR-04 | Yes | — |
| UR-05 | Yes (competition piano not counted, see below) | — |
| UR-06 | Yes | — |
| UR-07 | Yes | — |
| UR-08 | Yes | — |
| UR-09 | Yes | — |
| UR-10 | Yes | — |
| UR-11 | Yes | — |
| UR-12 | Yes | — |
| UR-13 | Yes | — |
| UR-14 | Yes | — |
| UR-15 | Yes | — |
| UR-16 | Yes | — |
| UR-17 | Yes | — |
| UR-18 | Yes (on the Lessons tab, per your 2026-12-02 decision) | — |
| UR-19 | Yes | — |
| UR-20 | Yes | — |
| UR-21 | Yes | — |
| UR-22 | Yes | — |
| UR-23 | Partial | UI-E19-T2-01 |
| UR-24 | Yes | UI-E19-T2-03 (wording, non-blocking) |
| UR-25 | Yes | — |
| UR-26 | Yes (back button or tab bar) | — |
| UR-27 | Yes | — |

## Findings

### UI-E19-T2-01 — The links in the results tip are too small to tap

- **Severity:** Blocking
- **Status:** Open
- **Where:** results "Focus next" card after a silent run, iPhone; `screenshots/x-silent-match-results.png`, `screenshots/s3-04-silent-phone-10-results.png`
- **Requirement:** `UR-23` "Tap targets are at least 44 px in both dimensions on the phone."; epic Tests "every interactive element is at least 44 × 44 at 393 px (UR-23)"
- **Problem:** "Mic check" measures 80 × 20 px. It is the next action when the app did not hear you. The "Practise: …" link uses the same style: it reaches 44 px only when its title wraps onto two lines (`screenshots/match-flat70-03-end-phone.png`).
- **Change needed:** Give both tip links a tap area at least 44 px tall on the phone, as was done for "Calibrate timing first", and include a silent result in the 44 px check.

### UI-E19-T2-02 — Keys are small on a short phone window

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** any lesson at 393×660, about what iPhone Safari leaves with its toolbars showing; `screenshots/s1b-04-flat70-short-06-wedo-running.png`, `screenshots/s1b-04-flat70-short-09-youdo-running.png`
- **Requirement:** `UR-01`; epic D3 "The graph is secondary, its height reduced to fit."
- **Problem:** The keys are 46 px tall (88 px on a tall window), while the graph stays 80 px. Some height is also unused above the Stop button. This meets what I asked for last turn, so it does not block.
- **Change needed:** On short windows, shrink the graph (about 55 px) and give that height and any spare height to the keys, keeping UR-22.

### UI-E19-T2-03 — The same miss is called "low" and "flat"

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** results after singing low, both sizes; `screenshots/match-flat70-03-end-laptop.png`, `screenshots/s1b-04-flat70-phone-10-results.png`
- **Requirement:** `UR-24` "The same meaning uses the same colour and wording on every screen."
- **Problem:** The chips say "A little low". The tip says "Landing flat", and in "Find one note" "5 of 5 notes were flat".
- **Change needed:** Say "low" and "high" in the tip's title and text.

## Previous findings

| Finding | Status now | Note |
|---------|------------|------|
| UI-E19-T1-01 | Fixed | Keys 88 px on a tall phone and the graph is shorter than the piano. Short windows: see UI-E19-T2-02. |
| UI-E19-T1-02 | Fixed | Guide, piano, then graph. |
| UI-E19-T1-03 | Fixed | No "New best!" on "Not yet". |
| UI-E19-T1-04 | Fixed | One tip; wrong octave and no sound are named; silent runs link to Mic check. |
| UI-E19-T1-05 | Fixed | Chips with ✗ or ✓ and a reason, under the verdict card. |
| UI-E19-T1-06 | Fixed | Piano fills the column at both sizes. |
| UI-E19-T1-07 | Fixed | Card bodies on all four; import has an action bar. |
| UI-E19-T1-08 | Fixed | Low and high markers on mic check. |
| UI-E19-T1-09 | Fixed | One short line that follows the phase. |
| UI-E19-T1-10 | Fixed | Your voice is orange in range setup and mic check. |
| UI-E19-T1-11 | Fixed | Two secondary buttons per row on a tall phone. Short windows use three, with labels on two lines at most. |
| UI-E19-T1-12 | Fixed | Said once. |
| UI-E19-T1-13 | Fixed | "Focus next" is above the chips for the long song. |
| UI-E19-T1-14 | Fixed | "Calibrate timing first" is the link. |
| UI-E19-T1-15 | Fixed | Values on both axes and solid navy bars. |

## Not verified

- Review script steps 1, 2, 3 and 7 with a real microphone, headphones and an iPhone: nothing was heard or sung. The simulated singer was used.
- Real iPhone Safari: safe-area insets, toolbars and the actual window height were only emulated. Please check that the keys look big enough on your phone.
- The pass celebration and ring-fill motion, and reduced motion.
- Review script step 4 (Lessons keeps its place) was not repeated by hand.
- The full end-to-end suite was not run by me this turn.

## Proposed requirement changes

- UR-18: "The Lessons tab shows every lesson's status …", to match your 2026-12-02 navigation decision.
- UR-26: "Every screen has an obvious way back: the tab bar on main screens, a back button on focused screens."
- UR-05: say whether it applies to the competition piano, where other people sing in any octave. It shows no range limits and this review did not count that against it.
- New: each of target, your voice, hit, miss and danger has one colour on every screen.
