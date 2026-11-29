# E18 — Just for fun: a singing competition — Summary

**Approved:** 2026-11-29 · **Turns:** 1 · **Branch merged:** `epic/E18` into `main`

## What was accomplished

- Home has a new "Just for fun" card, **Competition**, below the lessons and My songs. It opens `#/fun/competition`.
- **Setup:** choose 1–20 competitors (starts at 2), their names (default "Singer N") and one of 12 keys (default C).
- **Turns:** each singer gets a "Pass to …" screen with **I'm ready** and **Skip**. The piano plays do–re–mi, a count-in follows, and they sing with the melody silent. The sing screen shows the note guide with its dot, three note chips, **Stop** and a small piano (an addition to the epic).
- **Results:** each singer gets a percentage, notes hit and a short line of encouragement. A silent take gets one retry; a second one scores 0%.
- **Leaderboard:** ranks, medals, shared places, a winner line, and **Play again**, **New competition** and **Back to lessons**.
- Singing in another octave isn't penalised: one octave shift is applied to the whole take. The live display accepts the nearest octave.
- Leaving through "‹ Lessons", "Back to lessons" or browser Back asks first once someone has a score.
- Names and scores aren't saved, and a competition doesn't count as practice. The one new saved item is a flag saying the mic check has passed, used to hide "Check the mic first".

## Changes made during review

None

## How to test it

1. Run `npm install`, then `npm run dev`. Open `https://localhost:5173` and accept the certificate warning. A new private window gives a clean start. Note your week ring and Progress.
2. On Home, find "Just for fun" and tap **Competition**. Set 3 competitors, type three names and leave the key at C. Expect "Check the mic first" beside **Start** if the check hasn't passed since this change. If you use it, do so before typing names (see Known issues).
3. Press **Start** and allow the microphone. Expect "Singer 1 of 3" and "Pass to <name>".
4. Tap **I'm ready**. Expect "Listen…" while do–re–mi plays, then a count-in and "Your turn: sing it back". Sing: the dot should show whether you are on, above or below the note.
5. Check the result card, then tap "Pass to <next name>". Have one singer go an octave lower: they should still be able to score well.
6. After the last singer, tap **See the leaderboard**. Expect ranks, medals, percentages, notes hit and a winner line.
7. Tap **Play again**: expect the same names, starting at singer 1. Finish one turn, tap "‹ Lessons" and expect "Leave the competition? Scores will be lost." Tap **Leave**. Reopen Competition: setup should be fresh, and your week ring and Progress unchanged.
8. **Without singing:** open `https://localhost:5173/#/fun/competition?simSeq=perfect,flat40,octaveDown,silent,silent` and reload the page so the sequence starts at the beginning. Enter Ana, Ben, Cy and Di, and run all four turns, tapping **Try again** for Di. Expect Ana and Cy at 100% sharing 🥇, then Ben, then Di at 0%, and "Joint winners: Ana and Cy with 100%". You can also try **Skip** in a new round: that singer should be listed last as "skipped".
9. **Automated checks:** run `npm run lint`, `npm test`, `npm run test:e2e` and `npm run build`. The plan reviewer got: lint and build passed, 665 of 665 unit tests passed, and 177 end-to-end tests passed with 1 skipped. The end-to-end run took about 21 minutes.

For an iPhone on the same Wi-Fi, run `npm run dev -- --host` and open `https://<laptop-ip>:5173` in Safari.

## Not verified by the agents

- A real microphone and real voices: whether the dot responds well, whether scores and ranking feel fair, and whether a real person singing an octave lower scores well. Only simulated singers were used.
- Hearing do–re–mi and the count-in clicks.
- iPhone Safari or the installed app: the keyboard covering name fields, the key picker, safe areas, the mic permission prompt, call or app-switch interruptions, and swipe-back or browser Back with the leave question.
- Comfort and readability while passing a real phone, including at arm's length.
- By eye, the UI reviewer didn't try a key other than C, see 20 *scored* leaderboard rows (their 20 rows were all skipped), or recheck that the week ring, Progress and setup reset after leaving. The coder reports automated tests for the last item, and the full test run passed for the plan reviewer.
- The lost-microphone and stopped-sound screens were triggered by test hooks.

## Known issues and deferred items

All the review findings below are open and non-blocking.

- **Status flash:** "Your turn: sing it back" and the dot may appear for one render before "Listen…". This comes from reading the code and wasn't observed (PLAN-E18-T1-01, `comms/E18/turn-01/plan-review.md`).
- **Back after Leave:** the next Back from Home may reopen a fresh competition setup. Also from reading the code (PLAN-E18-T1-02, same file).
- **Paused-sound message:** it says "tap Try again" on screens whose button is **Start** or **I'm ready** (PLAN-E18-T1-03, same file, which also notes duplicated mic error wording).
- **Mic check loses setup:** following "Check the mic first" discards your setup; a typed name was reset when the reviewer came back. The one on-screen link they found there goes Home (UI-E18-T1-01, `comms/E18/turn-01/ui-review.md`).
- **Coder's limitations** (`docs/epic-notes/E18.md`):
  - Octave fairness has been tested only with synthetic shifts.
  - Anyone who passed the mic check before this change sees the hint until they run it again.
  - Reloading or closing the page ends the competition without asking.

## For the owner to decide

From `comms/E18/FOR-OWNER.md`. To change how a requirement applies, use `comms/E18/OWNER-NOTES.md` or the requirements file. Proposed changes aren't enforced.

1. **Exemptions:** confirm or reject treating the competition as exempt from parts of these lesson requirements:
   - UR-04: any octave counts, including nearest-octave live display.
   - UR-05: no range marks. Say if you want your own range shown.
   - UR-08: one turn each.
   - UR-12: hit or miss with no reason.
   - UR-13: no pass mark.
   - UR-14: encouragement instead of a tip.
2. **Missed notes:** should the result card give a short reason, such as "too low"?
3. **Percentage:** should the card explain it? A singer can see 3 of 3 notes hit, 67% and "Not bad." together.
4. **Piano:** the epic's sing screen (C3) doesn't list one, but UR-01 calls for a piano on training screens. The plan reviewer accepted the addition. Should C3 list it, or is the competition not a training screen?
5. **Live octave:** someone who changes octave mid-song could see "On it" and still miss that note, because scoring uses one shift for the whole take. This wasn't reproduced. Is that what you want?
6. **Test switch:** the epic says "test builds only", but there is no separate test build. `?simSeq=`, like `?sim=`, works in every build, so a score can be faked from the address bar. Is that acceptable?
7. **Long duplicate names:** a suffix such as " (2)" can take a name past 20 characters. Which rule should win?
8. **`tsconfig.tsbuildinfo`:** it is still tracked in git although E13 said to stop. This predates E18; `docs/epic-notes/E13.md` leaves `git rm --cached tsconfig.tsbuildinfo` for you to run.
9. **Hardware check:** try review steps 2–7 on real hardware, including Back on iPhone Safari.
