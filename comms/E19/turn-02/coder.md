# E19 — Turn 2 — Coder Report

**Status:** READY FOR REVIEW

## Summary

All 24 blocking findings from turn 1 are fixed, and so are the 10 non-blocking ones. The main visible change is the piano: it now fills the column with keys 88 px tall on a tall phone and 92 px on the laptop, and runs still fit above the action bar.

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Piano | `PianoKeyboard.tsx`, `usePianoKeyPx.ts`, `Lesson.tsx`, `MatchRun.tsx`, `Warmup.tsx`, `CompetitionRun.tsx` | Fixed key height in screen pixels; graph shorter than the piano; no-target sung key uses `--sung`. |
| Results and tip | `runFocus.ts`, `RunFocus.tsx`, `SequenceStrip.tsx`, `BestAccuracy.tsx`, `MatchRun.tsx` | One tip; chips for "find one note"; accuracy on miss chips; "New best!" only on a pass. |
| Lesson steps | `Lesson.tsx`, `MatchRun.tsx` | Short You do line; best accuracy on every step; match run order is instruction, guide, piano, graph. |
| Dialog, toast | `Dialog.tsx`, `Toast.tsx`, `Settings.tsx` | Safe button focused; Esc works after a click; repeated toast shows. |
| Screens | `Progress`, `RangeSetup`, `MicCheck`, `Calibrate`, `ImportMidi`, `Today`, `Lessons` | Kit cards; import action bar; range markers on mic check. |
| Structure | `src/ui/navigation/` | `navTrail` and `routeMeta` moved out of `app/`. |
| Tests | `polish`, `hardening`, `stage1`, `practice` specs; `kit`, `runFocus`, `contrast`, `PianoKeyboard`, `NoteGuide` unit tests | See Assumptions for assertions that changed. |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (792 of 792) |
| `npm run test:e2e` | pass (220 passed, 1 skipped, 0 failed; 23.4 min) |
| `npm run build` | pass |

After the full end-to-end run I added one test for PLAN-E19-T1-11 to `polish.spec.ts` (no app code changed) and ran it alone: 2 of 2 passed. A full run now should therefore show 222 passed, 1 skipped.

## Response to findings

| Finding | Response | What was done, or why disputed or deferred |
|---------|----------|--------------------------------------------|
| PLAN-E19-T1-01 | Fixed | Best accuracy is on I do, We do, You do and the match run, in the graph's legend row. |
| PLAN-E19-T1-02 | Fixed | Miss chips read "✗ A little low (70 cents) · 33%"; asserted in the flat70 spec. |
| PLAN-E19-T1-03 | Fixed | Low, high, early, late, drifted, slid, silent and wrong octave are each named; unit tests added. |
| PLAN-E19-T1-04 | Fixed | Piano above graph; "Note n of m" is a chip; one leading line. |
| PLAN-E19-T1-05 | Fixed | One hit or miss chip per target, with the same test ids. |
| PLAN-E19-T1-06 | Fixed | Keys fill the column; specs measure the keys, in the lesson and the competition. |
| PLAN-E19-T1-07 | Fixed | `Card` sections; `EmptyState` for empty best runs and patterns. |
| PLAN-E19-T1-08 | Fixed | Cards on all four screens; import has an action bar ("Choose MIDI file", "Add lesson"). |
| PLAN-E19-T1-09 | Fixed | One sentence with an inline link "Calibrate timing first", 44 px tall. |
| PLAN-E19-T1-10 | Fixed | Showcase link removed. |
| PLAN-E19-T1-11 | Fixed | "Every lesson that fits your range is passed", with review and redo range test. |
| PLAN-E19-T1-12 | Fixed | A danger button is never auto-focused; Replace comes after Merge and Cancel; spec asserts Merge. |
| PLAN-E19-T1-13 | Fixed | Keys are heard on the document; unit and end-to-end tests click the text, then press Esc. |
| PLAN-E19-T1-14 | Fixed | Moved to `src/ui/navigation/`. |
| PLAN-E19-T1-15 | Fixed | The test now fails for a colour the dark block does not set. |
| PLAN-E19-T1-16 | Fixed | The toast takes a sequence number. |
| PLAN-E19-T1-17 | Fixed | Both schemes for I do, We do, You do, results, match, competition and empty Today. |
| PLAN-E19-T1-18 | Fixed | Kit buttons; durations are tokens, with a new `--dur-live` (30 ms). |
| PLAN-E19-T1-19 | Fixed | Chip dropped on a retry; the info text has a retry version. |
| UI-E19-T1-01 | Fixed | Keys 88 px on a 393×852 phone (46 px on a 660 px high window). |
| UI-E19-T1-02 | Fixed | Piano directly under the note guide. |
| UI-E19-T1-03 | Fixed | No "New best!" unless the run passed. |
| UI-E19-T1-04 | Fixed | One tip; silent runs link to Mic check; "find one note" shows one item. |
| UI-E19-T1-05 | Fixed | Chips directly under the verdict card. |
| UI-E19-T1-06 | Fixed | Competition keys fill the column at both sizes. |
| UI-E19-T1-07 | Fixed | As PLAN-E19-T1-08. |
| UI-E19-T1-08 | Fixed | Mic check shows low and high markers. |
| UI-E19-T1-09 | Fixed | "Your turn: listen, then sing it back.", then "Listen first." and "Now sing it back." |
| UI-E19-T1-10 | Fixed | With no target the sung key is `--sung`. |
| UI-E19-T1-11 | Fixed | Two secondary buttons per row on phones over 720 px high; short windows keep one row. |
| UI-E19-T1-12 | Fixed | Said once, under the instruction. |
| UI-E19-T1-13 | Fixed | With more than 12 notes, "Focus next" is above the chips. |
| UI-E19-T1-14 | Fixed | As PLAN-E19-T1-09. |
| UI-E19-T1-15 | Fixed | Larger labels, values on both axes, solid navy bars. |

## Not done

Not checked: the review script on a real iPhone, and singing into a real microphone.

## Assumptions and deviations

- Assertions changed because the specified behaviour changed: match results say "✓ hit" with "Found in …" under it; a piano with no target is no longer "match"; the note-guide easing test reads the `--dur-live` token.
- A missed "find one note" chip says why once, then "Not found". The status line during that run is now short ("✓ Found it."); the full line is in the list under the graph.
- "Find one note" shows at most one focus item. Melody lessons still show up to two, as E17 specifies.
- On a phone window under 720 px high, keys are 46 px so everything still fits (UR-22).
- The warm-up now has the piano above the graph.

## How to see it

`npm run dev`: open "Find one note" and "Do–re–mi", then Progress, Mic check and Add a song. `npx playwright test tests/e2e/polish.spec.ts` writes screenshots to `test-results/e19-screens/`.
