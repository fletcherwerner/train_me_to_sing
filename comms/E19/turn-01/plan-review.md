# E19 — Turn 1 — Plan Review

**Verdict:** CHANGES REQUIRED

**Blocking open:** 14 · **Non-blocking open:** 5

## Summary

The shell, tokens, kit, folded Lessons list and the four owner-note fixes are in place, and all four checks pass, including the full end-to-end suite. The epic is not met yet: two earlier-epic behaviours were lost (S08 best-accuracy line on the lesson steps, accuracy on missed chips), match lessons did not get the D3 layout or result chips, several D2/D4/D6/D7 items are partly done, and the new Dialog has two keyboard defects.

## Checks run

| Command | Result | Matches coder report? |
|---------|--------|-----------------------|
| `npm run lint` | pass (eslint and CSS lint clean) | Yes |
| `npm test` | pass (786 of 786, 65 files) | Yes |
| `npm run test:e2e` | pass (212 passed, 1 skipped, 0 failed; 23.2 min) | Yes |
| `npm run build` | pass | Yes |

Not checked: the review script on a real iPhone, real microphone and sound, and visual quality (UI reviewer). Behaviour in PLAN-E19-T1-06, -12 and -13 comes from reading the code; a one-off browser script was not permitted.

## Specification coverage

| Item | Met? | Finding |
|------|------|---------|
| A, A1 colour roles, `--theme` removed, contrast script and recorded ratios | Yes | — |
| A2–A5 type, spacing, radius, elevation, motion tokens | Partial | PLAN-E19-T1-18 |
| B kit components, used wherever the pattern appears | Partial | PLAN-E19-T1-07, -18 |
| B Dialog: focus trapped, Esc closes | Partial | PLAN-E19-T1-12, -13 |
| B Toast, EmptyState | Partial | PLAN-E19-T1-07, -16 |
| B showcase `#/dev/ui`, not linked | Partial | PLAN-E19-T1-10 |
| C1, C2 places and tab bar | Yes | — |
| C3 focused screens, header, back, practice and range headers | Yes | — |
| C3 best-accuracy line moves into the screen body | No | PLAN-E19-T1-01 |
| C4 titles, focus, scroll, Not found, guards, competition setup kept | Yes | — |
| D1 Today | Partial | PLAN-E19-T1-11 |
| D2 Lessons | Partial | PLAN-E19-T1-09 |
| D3 before and during the run (melody lessons) | Partial | PLAN-E19-T1-01, -06, -19 |
| D3 before and during the run (match lessons) | Partial | PLAN-E19-T1-04 |
| D3 results: verdict card, score sentence, accuracy, actions, celebration | Yes | — |
| D3 results: note chips carry the reason | Partial | PLAN-E19-T1-02, -05 |
| D3 Focus next | Partial | PLAN-E19-T1-03 |
| D4 Progress | Partial | PLAN-E19-T1-07 |
| D5 Settings | Partial | PLAN-E19-T1-12 |
| D6 other focused screens | Partial | PLAN-E19-T1-08 |
| D7 Competition | Partial | PLAN-E19-T1-06 |
| E dark mode | Yes | — |
| Test: `contrast.test.ts` | Yes | PLAN-E19-T1-15 |
| Test: CSS lint | Yes | — |
| Test: Dialog, Badge, Stepper | Yes | — |
| Playwright: tabs, Today, Lessons, focused screens | Yes | — |
| Playwright: lesson (actions in view, piano width, chips, flat70 tip) | Partial | PLAN-E19-T1-06 |
| Playwright: navigation behaviour, axe, overflow, 44 px | Yes | — |
| Playwright: screenshots of every screen, both sizes and schemes | Partial | PLAN-E19-T1-17 |
| Existing specs updated and passing | Yes | — |
| Owner notes 1–4 | Yes | — |
| Architecture: dependency direction | No | PLAN-E19-T1-14 |
| Epic notes | Yes | — |

## Findings

### PLAN-E19-T1-01 — Best accuracy is gone from I do, We do and You do

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/screens/Lesson.tsx:614` and `:627`; `src/ui/screens/MatchRun.tsx:422` and `:438`
- **Requirement:** E19 C3: "The lesson's best-accuracy line moves into the screen body." S08, "Before": "under the lesson goal (intro) and in the header block on every step, a line `data-testid=\"best-accuracy\"`".
- **Problem:** The line was taken out of the header and rendered only in the intro card. The step screens of a melody lesson, and the running screen of a match lesson, no longer show it. E19 says it moves, not that it is removed.
- **Change needed:** Render `BestAccuracyLine` in the body of the I do, We do and You do screens (and the match run screen), where it does not push anything under the action bar. Add an e2e assertion for it on a step.

### PLAN-E19-T1-02 — Missed note chips no longer show accuracy

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/components/SequenceStrip.tsx:69`
- **Requirement:** S08: "Each note chip in the results gets its accuracy as a small second line under hit/miss". E19 Goal: "Nothing about lessons, scoring, audio or stored data changes. The same … results are reached".
- **Problem:** A miss chip renders `reasons[i] ?? "miss · N%"`. The lesson results always pass a reason, so the percentage is dropped on every missed note. Hit chips still show it.
- **Change needed:** Show both on a miss, for example "✗ A little low (70 cents) · 33%", and assert it in the flat70 spec.

### PLAN-E19-T1-03 — Focus next only names consistent high or low misses

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/core/insights/runFocus.ts:61`
- **Requirement:** E19 D3: "when every scored note missed the same way (for example all low), the tip names it and says what to change. Use the E17 run-focus categories. Only fall back to \"You kept going\" when nothing is consistent". UR-14.
- **Problem:** `consistentMiss` returns null for any reason other than `wrong-note`. The `timing` category needs 4 notes (`RUN_MINIMUMS`), so a 2- or 3-note run with every note late (or every note early) falls to `positiveLine`, which has no tip and reads "You kept going" when the pitch is more than 10 cents off. A short run with every note silent does the same.
- **Change needed:** Handle each shared miss reason (late, early, silent, wavered, scooped), mapping to the matching E17 category and tip where one exists, and add unit tests for at least all-late and all-silent short runs.

### PLAN-E19-T1-04 — Match lesson run screen does not follow the D3 layout

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/screens/MatchRun.tsx:535-583`
- **Requirement:** E19 D3: "**One line leads.** The current instruction … is the most prominent text" and "**Layout priority**, top to bottom: instruction, note guide …, piano, sequence strip, graph. The piano is the main visualization (UR-01) … The graph is secondary".
- **Problem:** `PitchGraph` (line 573) is above `PianoKeyboard` (line 577). "Note 1 of 3" and the status both use `.lesson-instruction`, so two lines lead. These are the first lessons a student meets (Unit A).
- **Change needed:** Put the piano above the graph, and make "Note n of m" a secondary line or chip so only the instruction uses `.lesson-instruction`. Check the run still fits the window (UR-22).

### PLAN-E19-T1-05 — Match results have no hit or miss chips

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/screens/MatchRun.tsx:499-508`
- **Requirement:** E19 D3, Results: "**Note chips carry the reason:** \"G#3 · A little low\" on `--miss-soft` with ✗, and \"✓ hit\" on `--hit-soft`." UR-24: the same meaning uses the same colour and wording on every screen.
- **Problem:** Match results are still a plain text list ("Note 1 (G3): ✗ Not found · …") with no chip, `--hit-soft` or `--miss-soft`.
- **Change needed:** Render one chip per target with the note name, hit or miss reason and accuracy (for example with `SequenceStrip`), keeping the `match-result-<i>` and `note-accuracy-<i>` test ids on the same meaning.

### PLAN-E19-T1-06 — Piano does not span the content width in the competition or for narrow ranges

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/screens/Lesson.css:32-34`; `src/ui/screens/fun/CompetitionRun.tsx` (sing screen, `keyHeight={54}`)
- **Requirement:** E19 D7: "The sing screen's piano spans the content width, with at least the octave around the key (C1)." E19 D3: "on the laptop it uses the content width, up to 720 px".
- **Problem:** One octave has a viewBox of 168 × 94. `.lesson-page .piano` caps the height at 190 px (150 px on the phone), and the SVG keeps its aspect ratio, so the keys are drawn about 340 px wide in a 688 px column (about 270 of 361 on the phone). This applies to the competition in keys C to G, and to a lesson when the student's range fits in one octave. The e2e check (`tests/e2e/polish.spec.ts:351`) measures the SVG element, which is full width either way.
- **Change needed:** Make the drawn keys fill the column: choose `keyHeight` from the number of white keys, or show a second octave. Measure the keys' extent, not the `<svg>`, in the lesson spec and add the same check for the competition sing screen.

### PLAN-E19-T1-07 — Progress does not use kit cards or EmptyState

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/screens/Progress.tsx` (every `section.progress__card`; best-runs and patterns empty texts); `src/ui/screens/Progress.css:2`
- **Requirement:** E19 D4: "Cards from the kit." and "Empty states use `EmptyState` (L7)." E19 B: "The old ad-hoc markup it replaces is removed".
- **Problem:** The screen keeps its own card markup and CSS. Only the "Getting started" section uses `EmptyState`; "Your best scores show here…" and the patterns message are plain paragraphs.
- **Change needed:** Use `Card` for the sections (keeping test ids) and `EmptyState` for the empty best-runs and patterns states, without repeating the card heading.

### PLAN-E19-T1-08 — Range, mic check, calibrate and import lack a card body; import has no action bar

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/screens/RangeSetup.tsx`, `src/ui/screens/MicCheck.tsx`, `src/ui/screens/Calibrate.tsx`, `src/ui/screens/ImportMidi.tsx`
- **Requirement:** E19 D6: "Range setup, mic check, calibrate and import get the `ScreenHeader`, a card body and the action bar."
- **Problem:** Range setup, mic check and calibrate put bare paragraphs on the page (no `Card`). Import has a `Card` only for the options after a track is chosen, and no `ActionBar`: "Choose MIDI file" and "Add lesson" are inline.
- **Change needed:** Wrap each screen's content in a `Card`, and move the import screen's main action for each state into an `ActionBar`.

### PLAN-E19-T1-09 — Stage 2 note still has a button in the middle of a sentence

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/screens/Lessons.tsx:107-116`
- **Requirement:** E19 D2: "Stage 2's \"Calibrate timing first\" note becomes an inline info row with a link, not a button in the middle of a sentence."
- **Problem:** The row reads "… Calibrate timing first. Calibrate timing", where the second part is a `ButtonLink` inside the same text span, so the wording is doubled and the control is a button.
- **Change needed:** Make the row one sentence with an inline text link (or an info row that is itself the link), with a 44 px target on the phone.

### PLAN-E19-T1-10 — The component showcase is linked from Settings

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/screens/Settings.tsx:182`
- **Requirement:** E19 B: "add `#/dev/ui` that renders every kit component in each state … It isn't linked from the app."
- **Problem:** Settings has a "Component showcase" link in dev builds, which is how the owner runs the app.
- **Change needed:** Remove the link.

### PLAN-E19-T1-11 — Today says "Every lesson passed" when lessons are only unavailable

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/screens/Today.tsx:158-165`
- **Requirement:** E19 D1: "When everything is passed, it is \"Review\" or \"Free practice\"." UR-19, UR-25.
- **Problem:** The card is shown whenever `nextLesson` is null. `nextLesson` skips lessons that do not fit the range, so a narrow-range student who passes every fitting lesson is told every lesson is passed while others are unpassed and unavailable.
- **Change needed:** Say "Every lesson passed" only when all built-in lessons are passed. Otherwise say that every lesson that fits the range is passed and offer review or redoing the range test.

### PLAN-E19-T1-12 — The import dialog opens with focus on "Replace"

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/components/kit/Dialog.tsx:33`; `src/ui/screens/Settings.tsx:221`
- **Requirement:** E19 B: `Dialog` has "title, text, two buttons". E19 D5, "Your data". The dialog itself says of Replace: "This cannot be undone."
- **Problem:** `Dialog` focuses the first focusable element in DOM order. The import dialog puts the danger "Replace" button in the dialog text, which comes before the actions, so it gets focus and one press of Enter deletes the range and progress. Before this epic focus went to the heading. `tests/e2e/hardening.spec.ts` was relaxed to "focus is somewhere inside".
- **Change needed:** Never autofocus a danger button: focus a safe control (Merge or Cancel) or the title, move Replace after the safe actions in DOM order, and assert the focused element in the spec.

### PLAN-E19-T1-13 — Esc stops working after a click on the dialog's text or backdrop

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/components/kit/Dialog.tsx:70`
- **Requirement:** E19 B, `Dialog`: "focus trapped, Esc closes".
- **Problem:** The key handler is on the scrim element. Clicking non-focusable content moves focus to `body`; no `focusin` fires, so focus is not pulled back and later key presses never reach the handler. Esc then does nothing.
- **Change needed:** Listen for `keydown` on `document` while the dialog is open (or give the dialog `tabIndex={-1}` and keep focus in it), and add a test that clicks the text and then presses Esc.

### PLAN-E19-T1-14 — The kit imports from `app/`

- **Severity:** Blocking
- **Status:** Open
- **Where:** `src/ui/components/kit/ScreenHeader.tsx:3-4`
- **Requirement:** `planning/01-architecture.md`, Folder layout: "Dependency direction: `ui → audio, content, storage, core`".
- **Problem:** `ScreenHeader` imports `app/navTrail` and `app/routeMeta`, while `app/` imports `ui/`, so the two folders now depend on each other.
- **Change needed:** Move the trail, tab labels and parent-tab helpers under `src/ui/` (for example `src/ui/navigation/`) and import them from `app/`.

### PLAN-E19-T1-15 — The "dark value for every colour" test cannot fail

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** `src/styles/contrast.test.ts:78-82`
- **Requirement:** E19 E: "Every token has a dark value."
- **Problem:** `themes.dark` is merged from the light values, so `!(k in themes.dark)` is never true.
- **Change needed:** Compare against the keys parsed from the dark block only, with an explicit list of colours allowed to stay the same.

### PLAN-E19-T1-16 — A repeated confirmation shows no toast

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** `src/ui/components/kit/Toast.tsx:11-16`; `src/ui/screens/Settings.tsx` (`onExport`)
- **Requirement:** E19 B, `Toast`: "Short confirmations".
- **Problem:** The effect depends on the message string, so exporting twice sets the same string and nothing appears the second time.
- **Change needed:** Clear the message before setting it again, or key the toast on a counter.

### PLAN-E19-T1-17 — Screenshots miss some lesson states

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** `tests/e2e/polish.spec.ts:250-279`, `:377`, `:405`
- **Requirement:** E19 Tests: "save full-page screenshots of every screen (both sizes, both schemes)".
- **Problem:** No shots of I do, We do, You do, a match run, the competition turn and leaderboard, or Today with no range. Pass results are light only and "Not yet" dark only.
- **Change needed:** Add those states in both schemes.

### PLAN-E19-T1-18 — Some ad-hoc buttons and raw values remain

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** `src/ui/screens/RangeSetup.tsx:268-276`; `src/ui/components/ProfileNotices.tsx:19`; `src/ui/components/UpdateBanner.tsx:14`; `src/ui/screens/Lesson.tsx:846`; `src/ui/screens/MicCheck.css:12`, `src/ui/screens/RangeSetup.css:72`, `src/ui/components/NoteGuide.css:79`, `src/ui/components/CentsMeter.css:37`
- **Requirement:** E19 B: "Each component is used wherever its pattern appears." E19 A: "All colour, type, spacing, radius, elevation and motion values come from tokens."
- **Problem:** Raw `<button>` markup stands in for `Button` and `IconButton`, and some transitions use literal durations.
- **Change needed:** Use the kit components and the duration tokens.

### PLAN-E19-T1-19 — Retry help is said twice and the info text contradicts it

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** `src/ui/screens/Lesson.tsx:831`, `:841`, `:861`
- **Requirement:** E19 D3: "a Practise retry with the guide on (S12) says \"Guide on for this try\", not \"Less help…\"".
- **Problem:** "Guide on for this try" appears both as a line and as a chip, and the info button still shows "Less help: …" during that retry.
- **Change needed:** Show it once, and give the info text a retry variant.

## Questions for the owner

None

## Previous findings

None: this is the first review of E19.
