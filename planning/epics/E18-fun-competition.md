# E18 — Just for fun: a singing competition

## Goal

A party mode. Friends or family pass the phone around, and each sings the same three-note scale (do–re–mi) once. The app scores each one, then shows a leaderboard with each singer's accuracy as a percentage.

It is separate from the lessons. It doesn't need a range test, doesn't change anyone's progress, and keeps nothing once it is closed.

## What you will review

- Home has a "Just for fun: Competition" card. It opens a setup screen with these choices:
  - how many competitors, 1 to 20;
  - a name for each, prefilled "Singer 1", "Singer 2" and so on;
  - the key, which is C unless you change it.
- Press Start. Each turn starts with a hand-off screen, "Pass to Maya", and a big "I'm ready" button.
- In each turn:
  1. The piano plays do–re–mi once.
  2. A count-in follows.
  3. The singer sings it back with the piano silent.
  4. A result card shows, for example "Maya: 87% · 3 of 3 notes".
  5. The next button reads "Pass to Sam".
- After the last singer, a leaderboard ranks everyone by accuracy. It shows rank, name, accuracy % and notes hit, with medals for the top three. The buttons are "Play again" (same names), "New competition" and "Back to lessons".
- A man and a woman singing in their own octaves score the same, because singing the scale an octave lower or higher is not marked wrong.

## Depends on

S11 (run order). It also builds on:
- E04 exercise and playback (`exercisePlayer.ts`, `makeLesson`);
- E05 scoring (`evaluate.ts`, tolerances);
- S08 accuracy (`accuracy.ts`);
- E02 live pitch and the mic, with S03 mic check;
- S06 bleed gate;
- S07 design tokens and the header;
- S10 note guide.

## Owner decisions (2026-11-29)

- **Players:** pass the phone around, with names. There are 1–20 competitors, and names are optional (the "Singer N" default).
- **Key:** the same key for everyone. Singing in another octave is folded to the target octave before scoring (A3), so the shared key is fair to low and high voices.
- **"Percentage agreement"** means how closely each singer matched the notes: S08's accuracy, 0–100%. The leaderboard is ranked by it.
- **One turn each.** "Play again" starts a new round with the same names.

## Scope

**In:**
- the Home card and route;
- setup;
- the turn flow;
- octave-folded scoring;
- the per-turn result;
- the leaderboard;
- play again;
- one test-only singer sequence.

**Out:**
- online or multi-device play;
- saving results or names;
- E17 activity, insights, best runs or progress;
- other exercises or lengths;
- sharing or exporting the leaderboard;
- a per-player range test or voice choice.

## Specification

### A. Pure logic (`src/core/fun/competition.ts`)

**A1. The exercise.**
- `competitionExercise(tonicMidi)` is do–re–mi: offsets `0 2 4`, two beats each at 80 bpm, with the last note held for 2 beats, and the beginner tolerance `t1`.
- The default tonic is C4 (MIDI 60).
- It is built with the same exercise types as lessons (`ResolvedExercise`), so playback, the live display and scoring are reused.

**A2. The key.**
- Setup offers the 12 keys, C to B, labelled by note name. The tonic is placed in the octave from A3 to G#4.
- Octave folding (A3) makes the octave matter little.

**A3. Octave folding.**
- `foldToTarget(frames, ex)` finds the octave shift that best fits the singer: the whole number of octaves, from −2 to +2, that minimises the median absolute cents error over the voiced frames, measured against the targets.
- It applies that one shift to every frame. One shift for the whole take means the intervals still have to be right.
- Scoring then runs on the shifted frames. That covers `evaluateAttempt` for notes hit, and `accuracyOf` for accuracy.
- A singer who jumps octaves in the middle of the take still loses those notes.

**A4. Scoring a turn.**
- `scoreTurn(ex, frames, tol)` returns `{ accuracy, hits, notes: 3, silent }`.
- `accuracy` is the S08 per-note accuracy, averaged over the three notes, from 0 to 1.
- `silent` is true when fewer than 10% of the frames are voiced.

**A5. Ranking.**
- `rankPlayers(players)` sorts by:
  1. accuracy, highest first;
  2. notes hit, as a tie-break;
  3. equal after both: they share the rank (1, 2, 2, 4).
- Skipped players (D4) come last with no rank.
- Accuracy is shown rounded to the nearest whole %. Ties are judged on the rounded value, so "87%" and "87%" share a rank.

**A6. Names.**
- Names are trimmed and limited to 20 characters. An empty name becomes "Singer N".
- If two names are identical, the later one gets " (2)", " (3)" and so on.

### B. Setup (`src/ui/screens/fun/CompetitionSetup.tsx`, route `#/fun/competition`)

- The header shows "‹ Lessons" and the title "Competition".
- **Competitors:** a stepper (− / number / +) from 1 to 20, starting at 2 (`competitor-count`).
- **Names:** one text field per competitor (`competitor-name-<n>`). The fields grow and shrink with the count, and they keep what was typed when the count goes up again. Everything is on one screen, which scrolls on a phone.
- **Key:** a select, "Key: C", with the 12 keys (`competition-key`).
- **Tip line:** "Everyone sings do–re–mi once. Sing in whatever octave suits your voice."
- **Mic:**
  - If the microphone hasn't been allowed yet, Start asks for it first, as lessons do.
  - If the app's mic check (S03) has never passed, show a quiet "Check the mic first" link beside Start. It doesn't block Start.
- **Start** (`competition-start`) is the primary button.

### C. Turns (`CompetitionRun.tsx`, the same route, in a state machine)

**C1. Hand-off.**
- The screen shows "Singer 3 of 8" and "Pass to **Maya**". The primary button is "I'm ready" (`turn-ready`).
- There is also a plain "Skip" (`turn-skip`).
- The previous singer's result isn't shown here, so the next singer starts fresh.

**C2. Listen.**
- The status reads "Listen…" while the piano plays do–re–mi once at the key's tonic.
- The guide line (S10) shows the target note name, with no dot.
- The bleed gate treats this like I do (S06).

**C3. Sing.**
- A count-in leads into the turn. The status reads "Your turn: sing it back".
- The piano is silent. A three-chip sequence strip shows which note is next.
- The S10 note guide is shown **with the dot**. It is just for fun, so help is on, and every singer gets the same help.
- The pitch graph is not shown; this keeps the screen simple at 393 px.
- A "Stop" button ends the turn without scoring and returns to the hand-off for the same singer.

**C4. Result card.**
- The card shows "Maya: 87%" in large type, with "3 of 3 notes" under it, and three chips coloured hit or miss (`turn-result`).
- It adds one short line, by the result:
  - 90% or more: "Spot on!"
  - 70% or more: "Nicely done."
  - 40% or more: "Not bad."
  - below 40%: "Good effort!"
- **Silent:** if the take was silent, the card says "We couldn't hear you. Try again?", with "Try again" as the primary. This retry doesn't count as a turn, and it is allowed **once** per singer. A second silent take scores 0%.
- **Primary button:**
  - "Pass to <next name>" (`turn-next`);
  - "See the leaderboard" after the last singer.

**C5. Interruptions.**
- If the mic is lost, or audio is interrupted (E13), the current turn is cancelled and the hand-off shows again for the same singer.
- Leaving the route (back, or "‹ Lessons") asks to confirm, with "Leave the competition? Scores will be lost.", once any turn has been scored.

### D. Leaderboard (`CompetitionResults.tsx`)

- The heading reads "Leaderboard".
- The list (`leaderboard`) has one row per singer (`leaderboard-row`). Each row shows the rank, with 🥇🥈🥉 for ranks 1–3 (shared ranks share the medal), then the name, accuracy %, and "3/3 notes".
- A thin bar in each row is as wide as the singer's accuracy.
- Under the list, one line: "Winner: Maya with 87%". Joint winners read "Joint winners: Maya and Sam with 87%".
- Skipped singers are listed last as "skipped".
- **Buttons:**
  - "Play again" (primary): the same names and key, starting a new round at singer 1.
  - "New competition": back to setup, keeping the count and names.
  - "Back to lessons".
- The list fits 20 rows. At 393 px it scrolls, with the winner line and buttons after the list.

### E. Privacy and storage

- Names, frames and scores stay in memory, in component or session state. Nothing goes to `localStorage`, `StoredData`, `progress.json`, the E17 history or exports.
- Closing or reloading the page ends the competition.
- No audio is recorded or kept. Only pitch frames are used, to score each turn.
- A competition is not a lesson run. It doesn't count toward active days, practice time or best runs, because the singing may be other people's.

### F. Home

- Add a "Just for fun" card below the lesson path and Today's practice, so it doesn't compete with them for attention: "Competition: Who can sing do–re–mi best? Pass the phone around." It links to `#/fun/competition` (`home-fun-competition`).

### G. Test singer sequence (`simSinger.ts`, test builds only)

- `?simSeq=perfect,flat40,octaveDown,silent` gives each scored take the next behaviour in the list, starting again at the first when the list runs out. That lets one Playwright run give each competitor a different singer.
- Retries take the next one too.
- `?sim=` alone still applies one behaviour to all.

## Tests

**Unit (`competition.test.ts`):**
- The exercise: 3 notes, offsets 0 2 4, at the chosen tonic.
- `foldToTarget`:
  - an octave-low take scores the same as the same take in the octave;
  - two octaves high folds;
  - a take that jumps octaves in the middle still misses the jumped notes;
  - a flat take is not "rescued" to a different octave.
- `scoreTurn`: perfect gives 100% and 3/3; silent gives `silent`; flat by 40 cents scores a lower accuracy that matches S08's rule.
- `rankPlayers`:
  - ordering;
  - the notes-hit tie-break;
  - shared ranks (1, 2, 2, 4) on the rounded %;
  - skipped players last.
- Names: trimming, the 20-character limit, the empty-name default, and duplicate suffixes.

**Component:** setup keeps names typed when the count goes from 3 to 2 and back to 3. The stepper is limited to 1–20.

**Playwright (1280 and 393 px):**
- **Four players**, `simSeq=perfect,flat40,octaveDown,silent,silent`, with names Ana, Ben, Cy and Di:
  - each turn shows the hand-off, then the listen and sing statuses;
  - Cy (`octaveDown`) scores the same as Ana (both 100%);
  - Di is offered one retry and then gets 0%;
  - the leaderboard rows read Ana and Cy sharing 🥇, then Ben, then Di;
  - the winner line says "Joint winners".
- **Skip:** a skipped singer appears last as "skipped".
- **Twenty players:** the count stops at 20. With `sim=perfect`, the leaderboard has 20 rows, and the page scrolls at 393 px with no horizontal overflow.
- **Play again** keeps the names and starts at singer 1. **New competition** returns to setup with the names kept.
- **Nothing stored:** after a competition, `localStorage['tmts.v1']` is unchanged. Home's week ring and Progress show no new activity.
- **Leaving after a scored turn** asks to confirm.
- All existing specs pass.

## Review script

1. On Home, open "Just for fun: Competition". Set 3 competitors and type three names. Leave the key at C. Press Start.
2. Hand the phone over at "Pass to …". Tap "I'm ready", listen to do–re–mi, then sing it back. The dot shows above or below the note while you sing.
3. Read the result card, then pass to the next singer. Have one person sing an octave lower: they still score well.
4. After the last singer, the leaderboard ranks everyone with their accuracy, medals and a winner line.
5. Press Play again: same names, a new round. Leave and come back: the competition is gone, and your lesson progress and week ring haven't changed.
