# S13 — Spike: each singer picks their octave in Just for fun — Summary

**Approved:** 2026-12-08 · **Turns:** 1 · **Branch merged:** `epic/S13` into `main`

## What was accomplished

- In the Just for fun competition, each "Pass to …" screen now has an **Octave** choice: **Low**, **Middle** and **High**, each with its starting note (in C: C3, C4, C5).
- Tapping an octave selects it and plays do–re–mi in it. Tapping it again replays it. The preview does not use the microphone.
- The octave selected when you press "I'm ready" is used for that turn's piano and note guide.
- Each new singer starts at Middle. "Play again" keeps each singer's own choice.
- Scoring, octave folding and ranking are unchanged.
- The setup tip now reads "Everyone sings do–re–mi once. Each singer picks the octave that suits their voice."
- The component showcase (`#/dev/ui`) shows the new single-choice control.

## Changes made during review

None

## How to test it

1. Run `npm install`, then `npm run dev`. On the laptop, open `https://localhost:5173` and accept the certificate warning. Use headphones.
2. On Today, under "Just for fun", tap **Competition**. Keep two competitors and key C. You should see the new tip line. Press **Start** and allow the microphone.
3. On "Pass to Singer 1", Middle is selected. Tap **Low**: do–re–mi plays low (from C3).
4. Tap **High** while Low is still playing: Low stops and High plays (from C5). Tap High again: it replays.
5. Select **Low** and press **I'm ready**. The piano plays in the low octave and the guide shows C3, then D3, then E3. Sing it back. You get a percentage and a count out of 3 notes.
6. Pass to Singer 2. Middle is selected. Sing in the middle.
7. On the leaderboard, press **Play again**. Singer 1 starts at Low. Press **Skip**: Singer 2 starts at Middle.
8. With at least one score on the board, tap an octave and then the back link while it plays. The "Leave the competition?" dialog appears and the preview stops. Press **Stay**: your selection is still there.
9. To try it without singing, open `https://localhost:5173/#/?simSeq=octaveDown`, repeat steps 2 and 5, and do not sing. Singer 1 scores 100% from a simulated singer an octave below.
10. On the iPhone, run `npm run dev -- --host`, open `https://<laptop-ip>:5173` in Safari and repeat steps 2 to 7.
11. Automated checks: `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build`. All passed in the plan reviewer's run (809 unit tests; 226 browser tests passed, 1 skipped).

## Not verified by the agents

- **Sound:** whether the preview and the turn are audible and recognisably low, middle and high on your headphones, and whether the count-in clicks are heard.
- **Real voice:** singing in Low and Middle with a real microphone.
- **Real iPhone:** the iPhone screenshots come from Chromium at iPhone size. Check in Safari that tapping an octave makes sound, including with the ring/silent switch as you normally leave it. How Low (C3 and below) sounds on the iPhone speaker is also unchecked.
- **Key G#, High:** singing the top note with a real voice.
- **Leaving without a score:** there is no dialog then; whether the preview audibly stops on going back to Today.

## Known issues and deferred items

- **Nothing says that tapping an octave plays it** (UI-S13-T1-01, non-blocking, open; `turn-01/ui-review.md`). A guest may press "I'm ready" without listening first. The suggested fix is a line under "Octave", such as "Tap one to hear it."
- **G#, High:** the top note (C6, 1047 Hz) is near the 1100 Hz limit of pitch detection, so a singer more than about 85 cents sharp on it is not heard (`docs/epic-notes/S13.md`).

## For the owner to decide

1. **Changing octave on a retry:** after "We couldn't hear you. Try again?", the retry uses the same octave and cannot be changed. This follows the epic. Should the octave choice be added to that screen?
2. **Very distant octaves:** folding covers up to two octaves either side of the chosen one. A take three octaves away (for example, High chosen and sung at C2) is not folded back, although the epic says the choice never changes a score. Is that acceptable, or should a later change widen the fold?
3. **G#, High:** is the pitch detection limit above acceptable? A note that sharp would already miss the competition's 50-cent tolerance.
4. **The hint line:** do you want the "Tap one to hear it." fix from the known issues?

No changes to `planning/ui-requirements.md` were proposed.
