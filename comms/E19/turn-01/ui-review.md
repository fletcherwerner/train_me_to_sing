# E19 — Turn 1 — UI Review

**Verdict:** CHANGES REQUIRED

**Blocking open:** 10 · **Non-blocking open:** 5

## Summary

The four tabs, Today, Lessons, headers, action bar and dark mode work at both sizes, and the app looks like one product. The main problem is the piano: on the phone its keys are now about half as tall as before, so the graph is bigger than the piano although there is empty space below. Results and several focused screens also miss behaviour the epic specifies.

Full end-to-end suite (`npm run test:e2e`): **212 passed, 1 skipped, 0 failed** (23.1 min). A first run was discarded: after 59 passes the test server on port 5174 stopped answering and the rest failed with "connection refused", probably because another run was sharing it.

## Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Today: with range, no range, dark | OK | OK | `screenshots/home-laptop.png`, `screenshots/tabs-phone-today.png`, `screenshots/range-phone-00-today-empty.png`, `screenshots/home-phone-dark.png` |
| Lessons: folded, open, does not fit | OK | OK | `screenshots/lessons-laptop.png`, `screenshots/tabs-phone-lessons-open.png`, `screenshots/narrowrange-phone-lessons-open.png` |
| Progress: empty, with a run | OK | Issue | `screenshots/progress-laptop-dark.png`, `screenshots/s1b-04-perfect-phone-13-progress-after.png` |
| Settings, reset dialog, toast | OK | OK | `screenshots/settings-laptop-dark.png`, `screenshots/settings-phone.png`, `screenshots/dialogs-phone-reset.png`, `screenshots/dialogs-phone-toast.png` |
| Lesson: intro, I do, We do, You do (running, done, retry) | Issue | Issue | `screenshots/s1b-04-flat70-laptop-06-wedo-running.png`, `screenshots/s1b-04-flat70-phone-06-wedo-running.png`, `screenshots/s1b-04-octaveDown-phone-dark-06-wedo-running.png`, `screenshots/practise-04-retry-phone.png` |
| Lesson on a short phone window (393×660) | — | OK | `screenshots/s1b-04-flat70-short-09-youdo-running.png`, `screenshots/s1b-04-flat70-short-10-results.png` |
| Lesson results: pass, miss, wrong octave, silent song | Issue | Issue | `screenshots/s1b-04-perfect-laptop-10-results.png`, `screenshots/s1b-04-flat70-phone-10-results.png`, `screenshots/s1b-04-octaveDown-phone-dark-10-results-full.png`, `screenshots/s3-04-silent-phone-10-results-full.png` |
| "Find one note" lesson: running, results | Issue | Issue | `screenshots/match-flat70-02-phone.png`, `screenshots/match-perfect-02-laptop.png`, `screenshots/match-flat70-03-end-laptop.png` |
| Today's practice, stop dialog | OK | Issue | `screenshots/practice-laptop-01.png`, `screenshots/practice-phone-02-running.png`, `screenshots/dialogs-phone-practice-stop.png` |
| Range setup | Issue | Issue | `screenshots/range-phone-02-step01.png`, `screenshots/range-phone-02-step06.png` |
| Mic check, calibrate, import | Issue | Issue | `screenshots/mic-phone-02-running.png`, `screenshots/settings-calibrate-phone-dark.png`, `screenshots/misc-phone-import-error.png` |
| Competition: setup, hand-off, singing, result, leaderboard | Issue | Issue | `screenshots/comp-phone-01-setup.png`, `screenshots/comp-phone-02-handoff.png`, `screenshots/comp-laptop-04-sing.png`, `screenshots/comp-phone-09-leaderboard.png` |
| Not found, unknown lesson | OK | OK | `screenshots/no-such-page-phone.png`, `screenshots/misc-phone-bad-lesson.png` |

## Requirements checked

| Requirement | Met? | Finding |
|-------------|------|---------|
| UR-01 | No | UI-E19-T1-01, UI-E19-T1-02 |
| UR-02 | Yes | — |
| UR-03 | Yes | — |
| UR-04 | Yes | — |
| UR-05 | Partial | UI-E19-T1-08 |
| UR-06 | Yes | — |
| UR-07 | Partial | UI-E19-T1-09 |
| UR-08 | Yes | — |
| UR-09 | Yes | — |
| UR-10 | Yes | — |
| UR-11 | Yes | — |
| UR-12 | Yes | — |
| UR-13 | Yes | — |
| UR-14 | No | UI-E19-T1-04 |
| UR-15 | Yes | — |
| UR-16 | Yes | — |
| UR-17 | Yes | — |
| UR-18 | Yes (on the Lessons tab, per your 2026-12-02 decision) | — |
| UR-19 | Yes | — |
| UR-20 | Yes | — |
| UR-21 | Yes | UI-E19-T1-11 (wrapping only) |
| UR-22 | Yes | — |
| UR-23 | Yes | — |
| UR-24 | Partial | UI-E19-T1-10 |
| UR-25 | Partial | UI-E19-T1-04 |
| UR-26 | Yes (back button or tab bar) | — |
| UR-27 | Yes | — |

## Findings

### UI-E19-T1-01 — The phone piano is half as tall as before

- **Severity:** Blocking
- **Status:** Open
- **Where:** every lesson, "Find one note" and the warm-up, iPhone; `screenshots/s1b-04-flat70-phone-06-wedo-running.png`, `screenshots/s1b-04-perfect-phone-02-ido-idle.png`, `screenshots/match-flat70-02-phone.png`, `screenshots/practice-phone-02-running.png`
- **Requirement:** `UR-01` "The piano keyboard is the main visualization on every training screen"; epic D3 "The graph is secondary, its height reduced to fit."
- **Problem:** White keys are about 40 px tall (about 82 px before this epic, see `comms/S11/turn-01/screenshots/phone-perfect-04-yourturn.png`). The whole piano is 67 px and the graph is 111 px. The lit keys are small at arm's length, while 150 to 190 px above the action bar is empty.
- **Change needed:** On the phone, make the keys at least as tall as before (about 80 px) and the graph shorter than the piano. Use the spare height. Trim only on short windows, keeping UR-22.

### UI-E19-T1-02 — "Find one note" puts the graph above the piano

- **Severity:** Blocking
- **Status:** Open
- **Where:** "Find one note" running, both sizes; `screenshots/match-flat70-02-phone.png`, `screenshots/match-perfect-02-laptop.png`
- **Requirement:** epic D3 "Layout priority, top to bottom: instruction, note guide (current note name at `--text-display`), piano, sequence strip, graph."; `UR-01`
- **Problem:** The order is guide, graph, piano. This is the first lesson Continue opens, and it differs from every other lesson.
- **Change needed:** Put the piano directly under the note guide and the graph below it.

### UI-E19-T1-03 — "New best!" still sits under "Not yet"

- **Severity:** Blocking
- **Status:** Open
- **Where:** every failed result, both sizes; `screenshots/s1b-04-flat70-phone-10-results.png`, `screenshots/s3-04-silent-phone-10-results.png`
- **Requirement:** epic D3 "A best appears as "Your best so far" under accuracy, not as a celebration beside "Not yet" (R4)."
- **Problem:** The card reads "Not yet" then "Your best so far: 33% **New best!**". It even says "0% New best!" after a silent run.
- **Change needed:** Remove "New best!" when the run did not pass. Keep "Your best so far: N%".

### UI-E19-T1-04 — The tip does not name the miss, and there are two tips

- **Severity:** Blocking
- **Status:** Open
- **Where:** results, wrong octave and silent runs, and "Find one note"; `screenshots/s1b-04-octaveDown-phone-dark-10-results-full.png`, `screenshots/s3-04-silent-phone-10-results-full.png`, `screenshots/match-flat70-03-end-laptop.png`
- **Requirement:** epic D3 "when every scored note missed the same way … the tip names it and says what to change … Only fall back to "You kept going" when nothing is consistent"; `UR-14` "Results give one concrete tip"; `UR-25` "no sound heard"
- **Problem:** With every note in the wrong octave, "Focus next" says "You kept going", and a separate "Tip:" below gives the real advice. After a silent run it says "You kept going: you sang through 42 notes", which is false, and gives no next action. "Find one note" shows a "Tip:" and then two "Focus next" items.
- **Change needed:** Show one tip. For all wrong octave, name the octave and what to change. For no sound, say we did not hear you and link to Mic check. Never show "You kept going" in either case.

### UI-E19-T1-05 — "Find one note" results have no note chips

- **Severity:** Blocking
- **Status:** Open
- **Where:** "Find one note" results, both sizes; `screenshots/match-flat70-03-end-laptop.png`, `screenshots/match-flat70-03-end-full-phone.png`
- **Requirement:** epic D3 "Note chips carry the reason … on `--miss-soft` with ✗, and "✓ hit" on `--hit-soft`."; `UR-24`
- **Problem:** The notes are five plain, dense lines of text with no hit or miss colour. On the phone they fall behind the action bar.
- **Change needed:** Use the same chips as other results, directly under the verdict card, with a short reason on each.

### UI-E19-T1-06 — The competition piano is still narrow

- **Severity:** Blocking
- **Status:** Open
- **Where:** competition singing screen, both sizes; `screenshots/comp-laptop-04-sing.png`, `screenshots/comp-phone-04-sing.png`
- **Requirement:** epic D7 "The sing screen's piano spans the content width, with at least the octave around the key (C1)."
- **Problem:** The piano is about 340 px in a 688 px column on the laptop, and about 270 px of 361 px on the phone.
- **Change needed:** Make it fill the content width at both sizes.

### UI-E19-T1-07 — Range setup, mic check, calibrate and import have no card body

- **Severity:** Blocking
- **Status:** Open
- **Where:** those four screens, both sizes; `screenshots/range-phone-02-step06.png`, `screenshots/mic-phone-02-running.png`, `screenshots/settings-calibrate-phone-dark.png`, `screenshots/misc-phone-import-error.png`
- **Requirement:** epic D6 "Range setup, mic check, calibrate and import get the `ScreenHeader`, a card body and the action bar."
- **Problem:** The content is bare text and controls on the page background. Import also has no action bar: "Choose MIDI file" sits in the text.
- **Change needed:** Put each screen's body in the kit card, and move "Choose MIDI file" to the action bar.

### UI-E19-T1-08 — Mic check piano has no range limits

- **Severity:** Blocking
- **Status:** Open
- **Where:** mic check with a saved range, both sizes; `screenshots/mic-phone-02-running.png`
- **Requirement:** `UR-05` "The student's range limits are marked on the piano wherever the piano is shown after range setup."
- **Problem:** No "low" or "high" markers, unlike the lesson and warm-up pianos.
- **Change needed:** Show the range markers on this piano when a range is saved.

### UI-E19-T1-09 — The You do instruction is three lines of large bold text

- **Severity:** Blocking
- **Status:** Open
- **Where:** You do, both sizes; `screenshots/s1b-04-flat70-short-09-youdo-running.png`, `screenshots/practise-04-retry-phone.png`
- **Requirement:** `UR-07` "in one short line, what the student should do right now"; epic D3 "One line leads."
- **Problem:** "Your turn. Listen to the piano play the notes, then sing them back. The piano is silent while you sing." takes three lines on the phone and two on the laptop.
- **Change needed:** Lead with a short line that follows the phase, such as "Listen first." then "Now sing it back." Any extra explanation goes in smaller text or the info button.

### UI-E19-T1-10 — Your voice is green during range setup

- **Severity:** Blocking
- **Status:** Open
- **Where:** range setup while holding a note, both sizes; `screenshots/range-phone-02-step01.png`
- **Requirement:** epic A1 "`--sung` | Your voice: piano key … Same colour everywhere"; `UR-24`
- **Problem:** The held key is the "hit" green, although there is no note to match. In lessons your voice is orange and green means "on the note".
- **Change needed:** When the piano has no target, light the sung key in `--sung` (range setup and mic check).

### UI-E19-T1-11 — Secondary buttons are squeezed on the phone

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** We do done and You do retry, iPhone; `screenshots/s1b-04-perfect-phone-07-wedo-done.png`, `screenshots/practise-04-retry-phone.png`
- **Requirement:** epic D3 action bar; `UR-21`
- **Problem:** Three or four buttons share a row and labels such as "Hear it again" break over three lines.
- **Change needed:** Use at most two buttons per row.

### UI-E19-T1-12 — "Guide on for this try" appears twice

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** Practise retry, both sizes; `screenshots/practise-04-retry-phone.png`
- **Requirement:** epic D3 "Captions follow the help shown"
- **Problem:** The same words show as a line and again as a chip, which pushes the chips onto two rows.
- **Change needed:** Keep the line under the instruction and drop or reword the chip.

### UI-E19-T1-13 — Song results bury the tip

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** Twinkle results, iPhone; `screenshots/s3-04-silent-phone-10-results-full.png`
- **Requirement:** `UR-14`
- **Problem:** 42 chips, two per row, put "Focus next" about 1,900 px down.
- **Change needed:** Put "Focus next" above the chips for long songs, or make the chips more compact.

### UI-E19-T1-14 — Stage 2 note repeats "Calibrate timing"

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** Lessons, Stage 2, both sizes; `screenshots/tabs-phone-lessons-open.png`, `screenshots/lessons-laptop.png`
- **Requirement:** epic D2 "an inline info row with a link"
- **Problem:** It reads "Calibrate timing first. Calibrate timing", with an awkward break on the phone.
- **Change needed:** Make "Calibrate timing first" itself the link.

### UI-E19-T1-15 — Trend chart is hard to read on the phone

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** Progress with a run, iPhone; `screenshots/s1b-04-perfect-phone-13-progress-after.png`
- **Requirement:** epic D4 "a legend using `--primary` and `--accent`"
- **Problem:** Date and axis labels are tiny, there are no values on the y-axis, and the minutes bar and swatch look pale grey rather than the navy accent pair.
- **Change needed:** Enlarge the labels, add the top value to the axis and use solid `--primary` for minutes.

## Previous findings

None: this is turn 1.

## Not verified

- Review script steps 1, 2, 3 and 7 with a real microphone, headphones and an iPhone: nothing was heard or sung. The simulated singer was used.
- Real iPhone Safari: safe-area insets, the toolbars and the tab bar's position were only emulated.
- The pass celebration and ring-fill motion cannot be judged from still images; reduced motion was not checked.
- Playback of the range notes and any audio.
- Step 4 (Lessons keeps its place) was left to the end-to-end test, not repeated by hand.

## Proposed requirement changes

- UR-18: "The Lessons tab shows every lesson's status …", to match your 2026-12-02 navigation decision.
- UR-26: "Every screen has an obvious way back: the tab bar on main screens, a back button on focused screens."
- UR-05: say whether it applies to the competition piano, where other people sing in any octave. It shows no range limits and this review did not count that against it.
- New: each of target, your voice, hit, miss and danger has one colour on every screen.
