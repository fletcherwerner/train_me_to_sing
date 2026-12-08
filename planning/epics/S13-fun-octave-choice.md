# S13 — Spike: each singer picks their octave in Just for fun

## Goal

The owner says: "When doing Just for fun, let the person choose their octave on each round. This is done by selecting the octave and it playing that octave when selected. Whatever octave is still selected will be the octave used in the competition."

Today the competition plays do–re–mi in one octave for everyone: the key's tonic from A3 to G#4 (E18 A2). Octave folding (E18 A3) means a singer in another octave is still scored fairly. But the piano, and the note guide's target, are in that one octave. A low voice hears notes it can't comfortably match, and sees a guide aimed at the wrong place.

This spike adds an octave choice for each singer, on their hand-off screen. Tapping an octave plays do–re–mi in it, so the singer can hear which suits them. The octave still selected when they press "I'm ready" is the one their turn uses.

## What you will review

- Each hand-off screen ("Pass to Maya") has an **Octave** choice: **Low**, **Middle** and **High**, each with its starting note, for example "Low · C3", "Middle · C4", "High · C5". Middle is selected at first.
- Tapping an octave selects it and plays do–re–mi in that octave at once. Tapping it again plays it again. Tapping another octave stops the first preview and plays the new one.
- "I'm ready" starts the turn in the selected octave: the piano plays there, and the note guide's targets are in that octave.
- The next singer's hand-off starts at Middle again. A singer's own choice is kept for "Play again" in the same session.
- The scores are fair however people choose: a singer who picks Low and sings low scores the same as one who picks Middle and sings in the middle.

## Depends on

E19 (polish), because E19 restyles the competition screens with the new component kit. It also builds on:
- E18 competition (`src/core/fun/competition.ts`, `turns.ts`, `CompetitionRun.tsx`, `Competition.tsx`);
- E04 playback (`exercisePlayer.ts`: `playExercise`, `playNoteClip`);
- E18 octave folding (`foldToTarget`), which is unchanged;
- S10 note guide;
- E18 `?simSeq=` test singers.

## Owner decisions (2026-12-07)

- **Who chooses:** each person, on each turn, before singing.
- **How:** selecting an octave plays it. The octave still selected when the turn starts is the one used.

## Decisions made for the owner (change in `comms/S13/OWNER-NOTES.md` before the run if wanted)

- **Three octaves:** Low (the key's tonic one octave below today's), Middle (today's, A3 to G#4) and High (one octave above). That covers bass to soprano for a three-note scale. The labels show the starting note, so a singer who knows their range can pick by note.
- **The choice is on the hand-off screen**, not in setup, because the hand-off is where the phone is in the singer's hands. Setup keeps the shared key.
- **Default Middle for each new singer**, not the previous singer's choice. Otherwise a high voice could inherit a low octave from the person before them without noticing. "Play again" keeps each singer's own choice, matched by position in the list; "New competition" starts everyone at Middle. Nothing is saved after the competition closes (E18).
- **The preview is do–re–mi, quicker than the turn** (about 0.4 s per note), so it is a quick "is this my range?" check, not a replay of the whole turn.
- **Scoring is unchanged.** Folding still applies to every take, against the singer's chosen octave. The choice changes what the singer hears and sees, not how they are scored, so the competition stays fair between singers who chose differently.
- **The tip line in setup** changes from "Sing in whatever octave suits your voice." to "Each singer picks the octave that suits their voice."

## Scope

**In:**
- the octave choice and its preview on the hand-off screen;
- the turn's exercise in the chosen octave;
- remembering each singer's choice for "Play again";
- the setup tip line;
- tests.

**Out:**
- the shared key and how setup picks it;
- scoring, folding, tolerances, ranking;
- a range test, saved voice types or saved octaves;
- the lessons;
- showing the octave on the result card or leaderboard.

## Specification

### A. Pure logic (`src/core/fun/competition.ts`, `turns.ts`)

- `type Octave = 'low' | 'middle' | 'high'`, with `OCTAVE_SHIFT = { low: -12, middle: 0, high: 12 }`.
- `octaveTonic(keyTonic, octave)` returns the turn's tonic: `keyTonic + OCTAVE_SHIFT[octave]`.
- `octaveLabel(keyTonic, octave)` returns, for example, "Low · C3", using `midiToName` from `src/core/music/notes.ts` (C4 = MIDI 60).
- The turn state (`turns.ts`) holds an `octaves: Octave[]` list, one per singer, all `'middle'` at start.
  - A new `SET_OCTAVE { octave }` action sets the current singer's octave. It is accepted only at the hand-off.
  - `PLAY_AGAIN` keeps `octaves`. A new competition starts a fresh state.
- `competitionExercise(octaveTonic(keyTonic, octaves[current]))` is the exercise for the current turn. `foldToTarget` and `scoreTurn` are used as today against that exercise.

### B. Hand-off screen (`CompetitionRun.tsx`)

- Under "Pass to **Maya**", above "I'm ready": a labelled group, "Octave", with three options (`data-testid="octave-low"`, `octave-middle`, `octave-high`).
  - It is a single-choice group: `role="radiogroup"` with `role="radio"` and `aria-checked` on each option, arrow keys to move, and a visible focus ring. Each option is at least 44 px tall and the three fit side by side at 393 px.
  - Build it from the E19 kit and tokens. If the kit has no single-choice control, add one to the kit (for example `ChoiceGroup`), with an entry in the `#/dev/ui` showcase, and use it here.
  - The selected option uses the kit's selected style. The label shows the octave name and the starting note.
- **Preview:** selecting an option (by tap, click or keyboard) sets the octave and plays do–re–mi in it once, about 0.4 s per note, with the app's piano voice.
  - A new selection, or tapping the selected option again, stops any preview still playing and starts a new one.
  - "I'm ready", "Skip", leaving the screen and the leave dialog all stop the preview.
  - The preview needs no microphone and doesn't open it.
  - The group carries `data-previewed="<tonic midi>"`, set when a preview starts, so tests can check which octave played.
- "I'm ready" starts the turn with the selected octave: the Listen phase plays the exercise at that tonic, and the S10 note guide shows its targets there.
- The hand-off for each singer starts from their entry in `octaves`: Middle in the first round, their own choice after "Play again".

### C. Setup (`CompetitionSetup.tsx`)

- Change the tip line to: "Everyone sings do–re–mi once. Each singer picks the octave that suits their voice."
- Nothing else in setup changes.

## Tests

**Unit:**
- `octaveTonic` for each octave and a few keys, including A (57) and G# (68): Low is 12 below, High is 12 above.
- `octaveLabel` gives "Low · C3", "Middle · C4", "High · C5" for C, and the right names for A and G#.
- The turn reducer:
  - starts every singer at Middle;
  - `SET_OCTAVE` changes only the current singer, and only at the hand-off;
  - `PLAY_AGAIN` keeps the octaves.
- Scoring with folding: a take sung at the Low tonic against the Low exercise scores the same as the same take against Middle (folding), so the choice never changes a score.

**Component (`CompetitionRun` or the kit control):**
- The group has `role="radiogroup"`, one option checked, arrow keys move the selection and trigger a preview.

**Playwright (1280 and 393 px):**
- **Choice and preview:** two singers. At Singer 1's hand-off, Middle is checked. Select Low: Low is checked, and `data-previewed` is the Low tonic (for C, 48). Select High: `data-previewed` is 72.
- **The turn uses the selection:** select Low, then "I'm ready" with `?simSeq=octaveDown`. The turn scores as today, and `note-guide-note` shows the low octave's names (for C: C3, then D3, then E3).
- **Next singer resets:** Singer 2's hand-off shows Middle checked.
- **Play again keeps choices:** after the leaderboard, "Play again": Singer 1's hand-off shows Low checked.
- **Leaving stops the preview:** start a preview, open the leave dialog, and confirm no preview continues (`data-previewed` is cleared, or the player reports nothing playing).
- The phone layout has no horizontal scroll and the three options are at least 44 px tall.
- All existing competition specs pass, updated only for the new tip text.

## Review script

1. Open Just for fun, keep key C, two singers, Start.
2. On "Pass to Singer 1", tap Low: you hear do–re–mi low (C3). Tap High: you hear it high (C5). Leave Low selected.
3. Press "I'm ready". The piano plays in the low octave and the guide shows C3, D3, E3. Sing it.
4. On "Pass to Singer 2", Middle is selected. Sing in the middle.
5. On the leaderboard, press "Play again". Singer 1 starts at Low.
