# S12 — Spike: a retry keeps the key, and a Practise retry shows the guide

## Goal

The owner says: "On the You do for Mi–sol, when the You do is failed, it then chooses a different starting note. Is that intentional? Also, it doesn't show the feedback. I'd like for it to keep the same starting note as the rest of the exercise and, on a retry, show the feedback."

Two causes are in the code:

1. **The key changes after a miss.** E14 set Practise and Prove to pick a new key on every attempt. `Lesson.tsx` calls `rollTonic` after every scored You do, whether it passed or failed. The student hears the pattern in one key in I do and We do, misses, and the retry starts on a different note.
2. **A retry gets no more help.** At Practise, the note guide is hidden during You do. It fades in only after about 1 s off the note (S10 rescue). A retry after a miss gets the same reduced help as the first try.

This spike:
- keeps the key for a retry, and picks a new key only after a pass;
- shows the full guide from the start of a Practise retry.

Varied keys still happen. They now come after a success, which is where E15's research puts them: varied practice helps once a skill is acquired.

## What you will review

- **Practise, Mi–sol:** fail You do. "Starting on …" stays the same, and "Try again" is in that same key. Pass, and the next attempt is in a new key.
- **Practise retry:** after a failed You do, the next You do shows the note guide with its dot from the first note, as at Learn. A line above Start says "The guide is on for this try."
- After a pass, the next attempt is back to the normal Practise help (the guide appears only when you're off the note).
- **Prove:** a failed attempt's retry keeps the key. It still shows no guide while singing.
- **Today's practice reviews** behave the same: a failed review attempt retried in the lesson keeps its key.

## Depends on

S11 (run order). It also builds on:
- E14 levels and keys (`fit.ts` `pickTonic`, `Lesson.tsx` `chooseTonic` / `rollTonic`);
- E15 mastery (two proofs on different days, in different keys; `proofTonics`);
- S10 note guide and Practise rescue (`NoteGuide.tsx`, `useGuideRescue.ts`, `guide-helped`);
- E18 `?simSeq=` test singers.

## Owner decisions (2026-12-01)

- **Same key after a fail, at Practise and at Prove.** A new key is picked only after a pass.
- **Practise retry:** the full guide is shown from the start, for the attempt right after a failed one.
- **Prove retry:** same key, **no guide**. Prove stays a test. "Practise with help" is there for a student who keeps missing.

## Decisions made for the owner (change in `comms/S12/OWNER-NOTES.md` before the run if wanted)

- **A Practise pass with the retry guide on still counts** as a Practise pass, and still unlocks Prove. Practise is practice, and S10's rescue already counts the same way. The results show the `guide-helped` line, saying the guide was on for every note of that try.
- **What "retry" means:** the next You do attempt after a failed one, in the same lesson visit, at the same level. The retry help is cleared by a pass, a level change (`ADVANCE` / back a level), or leaving the lesson. Going back to We do and returning to You do doesn't clear it.
- **A silent take counts as a fail** for both rules.
- **Mastery is unchanged.** Mastery still needs two Prove passes on two different days, in two different keys. Only *when* a new key is rolled changes.
- **Applies to every lesson with levels** (all stages), and to mastery lessons without levels, because the same `rollTonic` call serves them all.

## Scope

**In:**
- when the next key is chosen;
- the Practise retry guide, with its line and results line;
- tests.

**Out:**
- Learn, which already keeps the centred key and always shows the guide;
- the Match lessons (Unit A);
- Prove's help, beyond keeping the key;
- the S11 call, gate and unlock rules;
- scoring, tolerances and pass marks;
- the competition (E18).

## Specification

### A. Keep the key after a fail (`Lesson.tsx`, with a pure helper)

- Move the "does the next attempt get a new key?" decision into a pure, tested helper, for example `rollsNewKey({ levels, level, mastery, passed })` in `src/core/exercise/fit.ts` or `src/core/session/`.
  - It returns true only when the attempt **passed** and today's rule would roll a key: a lesson with levels at Practise or Prove, or a mastery lesson without levels.
  - A failed attempt (including a silent one) returns false.
- In the You do completion path, roll the key only when the helper says so. Otherwise `tonic` stays as it is, so "Starting on …", the I do, We do and You do playback, and the S11 call all stay in that key.
- `ADVANCE`, going back a level, and opening the lesson still choose a key as today.
- `?sim=` runs stay centred as today unless `&key=random`.

### B. Show the guide on a Practise retry (`Lesson.tsx`)

- Add a `retryHelp` flag in the lesson's component state (not stored). It is set when a You do at **Practise** fails, and cleared:
  - by a passed You do;
  - by a level change;
  - when the lesson unmounts.
- While `retryHelp` is set and the step is You do at Practise, the guide is shown as at Learn:
  - the full `NoteGuide`, visible from the start, with the dot while singing and no fade-in;
  - the rescue timer is not needed for that attempt. `guide-helped` counts every scored note as helped.
- Above Start, while `retryHelp` is set: "The guide is on for this try." (`data-testid="retry-help"`). Plain text, not a button.
- The pitch graph and "Sung" label follow the guide: shown as at Learn for that attempt.
- **Prove:** no change to help. `retryHelp` is never set at Prove.

### C. Results

- After a failed Practise You do, keep the existing results. Add nothing beyond what a retry already shows, except that "Try again" now says "Try again (same key)" when the key won't change. Keep the S07 primary rule: "Try again" stays the primary.
- After a passed retry, the `guide-helped` line reads "The guide helped on every note this time." when every note was helped.

## Tests

**Unit:**
- The `rollsNewKey` helper:
  - a pass at Practise and at Prove rolls;
  - a fail or a silent take at either level doesn't;
  - Learn never rolls;
  - a mastery lesson without levels rolls on a pass only.
- If the retry flag logic lives in a pure reducer or helper: it is set on a Practise fail, kept across BACK_TO We do, and cleared by a pass, a level change or a reset. Never set at Prove.

**Playwright (1280 and 393 px):**
- **Same key on a fail:** Mi–sol at Practise with `?simSeq=flat70,flat70,perfect,perfect&key=random`.
  - Read "Starting on …".
  - Fail You do: the starting note is unchanged, and the button reads "Try again (same key)".
  - Fail again: still unchanged.
  - Pass: the next attempt's starting note differs when the range has more than one key.
- **Practise retry guide:**
  - before the first attempt, `note-guide` isn't shown;
  - after a fail, `retry-help` shows, and on the next You do the `note-guide` is visible from the first note with `data-state` set while singing, without waiting for the rescue;
  - after a pass, `retry-help` is gone and the next attempt uses the normal rescue.
- **Prove:** a failed attempt keeps the starting note, and no `note-guide` or `retry-help` shows on the retry.
- Update any existing spec that expects a new key after a failed Practise or Prove attempt. All other specs pass.

## Review script

1. Open Mi–sol at Practise. Note "Starting on …". Sing You do badly on purpose.
2. The starting note is the same. "Try again (same key)" is highlighted, and the line "The guide is on for this try." shows.
3. Try again: the guide and its dot are on from the first note. Sing it well and pass.
4. The next attempt is in a new key, with the normal Practise help.
5. At Prove, miss once: the retry stays in the same key, with no guide.
