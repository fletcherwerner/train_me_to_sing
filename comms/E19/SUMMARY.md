# E19 — Polish: navigation, components, and a warm, consistent look — Summary

**Approved:** 2026-12-07 · **Turns:** 4 · **Branch merged:** `epic/E19` into `main`

## What was accomplished

- **Four places:** Today, Lessons, Progress and Settings, as a bottom tab bar on the phone and top tabs on the laptop.
- **Today** is now short: week ring, a Continue card for your next lesson, Today's practice, reviews due, Just for fun, and "Check your mic" until a mic check has passed.
- **Lessons** holds the full path in folding units, with My songs and "Add a song from a MIDI file" at the end. Mic check moved to Settings.
- **Other screens** (lesson, practice, range, mic check, calibrate, import, competition) have no tab bar, one header with a back button, and their actions in a bar at the bottom.
- **One look:** the same colours, type, buttons, cards, badges and dialogs, in light and dark, including the pitch graph.
- **Lessons and results:** a larger piano, one short instruction, a calm "Not yet" or a short celebration, a reason on each missed note, and a tip that names the miss.
- **Small touches:** browser tab titles, a "Not found" screen, and Lessons keeps your scroll position.
- A page showing every component, at `#/dev/ui`.

Lesson content, scoring, audio and stored data were not meant to change. What did change is wording (see "For the owner to decide").

## Changes made during review

Turn 1 (where both reviewers found the same problem, it is one line):

- Best accuracy had vanished from I do, We do and You do: restored (PLAN-T1-01).
- Missed note chips had lost their accuracy %: restored (PLAN-T1-02).
- The tip didn't name many shared misses, and results could show two tips: now one tip, covering wrong octave and no sound too (PLAN-T1-03, UI-T1-04).
- "Find one note" had the graph above the piano: piano moved up (PLAN-T1-04, UI-T1-02).
- "Find one note" results were plain text: now hit and miss chips (PLAN-T1-05, UI-T1-05).
- The competition piano, and narrow-range lesson pianos, didn't fill the column: they do now (PLAN-T1-06, UI-T1-06).
- Progress didn't use the shared cards and empty states: it does now (PLAN-T1-07).
- Range, mic check, calibrate and import had no card body: added, plus an action bar on import (PLAN-T1-08, UI-T1-07).
- The Stage 2 timing note repeated itself with a button mid-sentence: now one inline link (PLAN-T1-09).
- The component page was linked from Settings: link removed (PLAN-T1-10).
- Today could say "Every lesson passed" when some only didn't fit your range: separate wording (PLAN-T1-11).
- The import dialog opened with "Replace" focused, so Enter could wipe progress: a safe button is focused (PLAN-T1-12).
- Esc stopped closing a dialog after clicking its text: fixed (PLAN-T1-13).
- A code-structure rule was broken (shared components depended on the app shell): fixed (PLAN-T1-14).
- The phone piano keys were half their old height: enlarged on tall screens (UI-T1-01).
- "New best!" showed under "Not yet": now only on a pass (UI-T1-03).
- Mic check's piano had no range markers: added (UI-T1-08).
- The You do instruction ran to three lines: now one short line (UI-T1-09).
- Your voice lit green in range setup: now the same colour as elsewhere (UI-T1-10).

Later turns:

- "Find one note" called every pitch miss "A little": now sized by how far off (PLAN-T2-01).
- The links in the results tip were too small to tap: now 44 px (UI-T2-01).
- Melody chips still called every miss "A little": same size words as "Find one note" (UI-T3-01).

## How to test it

1. In the repo run `npm install`, then `npm run dev`. Open `https://localhost:5173` in a private window and accept the certificate warning. For an iPhone use `npm run dev -- --host` and open `https://<laptop-ip>:5173`.
2. With no range saved, Today shows a welcome, "Find my range" and "Load a profile". Do the range test with headphones on.
3. Today shows the week ring, Continue, "Start today's practice" and Just for fun, with no lesson list. Tap **Continue**: the lesson opens in one tap, with no tab bar.
4. Go through the lesson. The instruction is the clearest line, the piano is large, and the buttons stay at the bottom without scrolling.
5. To see results without singing, open `#/lesson/s1b-04?sim=flat70` and finish You do. Expect "Not yet", chips reading "Far low (70 cents)", and a tip saying the notes were low.
6. Repeat with `?sim=perfect`: "Passed" with a short celebration. With `?sim=silent`: the tip says you weren't heard and links to Mic check. Remove `?sim=` afterwards. These runs may save progress; reset it in step 9.
7. Open **Lessons**: only your current unit is open. Open another unit, scroll, enter a lesson and go back: you return to the same place.
8. Open **Progress**: cards, a labelled chart, and no default-blue links.
9. Open **Settings**: your voice and microphone, profiles, your data, danger zone. "Reset progress" opens a dialog, and Esc closes it.
10. Start Today's practice: it has a header and "Part … of …". "Stop for today" asks to confirm.
11. Open Competition, enter names, tap "Check the mic first", then go back: the names are still there. The singing piano fills the width.
12. Switch the system to dark mode and revisit the screens, including a lesson's pitch graph.
13. On the laptop at about 1280 × 800: tabs are at the top, content is centred, and lesson buttons are visible.
14. Visit `#/no-such-page`: "Not found" with "Go to Today".
15. Automated checks: `npm test`, `npm run test:e2e` (about 23 minutes; use a quiet machine), `npm run lint`, `npm run build`. The last turn reported 794 unit tests passing, and 222 end-to-end tests passing with 1 skipped.

## Not verified by the agents

- Singing into a real microphone, and any sound through headphones or speakers (Review script steps 1, 2, 3 and 7). All singing was simulated.
- A real iPhone: safe areas, Safari toolbars, window height and tab bar position were only emulated.
- The pass celebration and ring-fill motion, and reduced motion.
- In the last turn the UI reviewer did not recapture Today's practice, range setup, mic check, competition, import, the reset dialog or "Not found".
- Some full end-to-end runs during review had failures (timeouts or a refused test server). The affected files passed when run again; the cause of the timeouts was not confirmed.

## Known issues and deferred items

- **Small keys on short phone windows** (393 × 660, about what Safari leaves with toolbars showing): 46 px, against 88 px on a tall window. Deferred because an existing layout test requires an 80 px graph (UI-E19-T2-02, `turn-04/ui-review.md`).
- **A steady but low song is also told its notes "wobbled or faded".** This comes from E17's rule; suggested for a later epic (UI-E19-T4-01, `turn-04/ui-review.md`).
- Stages 2 and 3 have no units, so each folds as one ("All scales", "All songs") (`docs/epic-notes/E19.md`).

## For the owner to decide

Proposed requirement changes:

- **Pitch wording:** "Pitch is always described as low or high, never flat or sharp, with one set of size words." The tip is still headed "Landing flat" or "Landing sharp" (E17), and some "Find one note" text still says "flat".
- **UR-14:** does "one concrete tip" allow the two "Focus next" areas E17 specifies for longer runs?
- **UR-18:** "The Lessons tab shows every lesson's status …"
- **UR-26:** "Every screen has an obvious way back: the tab bar on main screens, a back button on focused screens."
- **UR-05:** does it apply to the competition piano, where others sing in any octave?
- **New:** target, your voice, hit, miss and danger each have one colour on every screen.

Wording changes to accept or reverse (in `comms/E19/OWNER-NOTES.md`):

- Miss chips now read "A little low", "Low", "Far low" or "About a semitone low" (or "high"), with cents. E19's "A little low" example is used only for small misses. E05 still quotes "Sharp by N cents" / "Flat by N cents".
- Two instruction lines quoted by E06 and S09 were shortened to meet UR-07.
