# S14 — Spike: Just for fun shows the same visualizations as the trainings — Summary

**Approved:** 2026-12-13 · **Turns:** 2 · **Branch merged:** `epic/S14` into `main`

## What was accomplished

- A **Competition** turn now shows what a Learn-level **You do** shows: beat indicator, note guide, piano, the "Target: … · Sung: …" line, note strip, and the scrolling pitch graph with its "target / you" legend.
- While the piano plays do–re–mi ("Listen…"), the graph stands still with all three notes in view and draws no line for you. It starts scrolling at the count-in. Your line appears when it is your turn to sing.
- A singer an octave or two away sees their line on the targets. Scoring and ranking are unchanged.
- Each singer's result card shows the take as a graph, under the hit and miss chips. A silent take ("Try again?") has no graph. Nothing new is stored.

## Changes made during review

- The graph was empty for about the first 3 seconds of "Listen…". It now stands still with all three notes in view until the count-in.
- A very long next-singer name spilled out of the "Pass to …" button on the phone. It now wraps inside the button.

## How to test it

1. Run `npm install`, then `npm run dev`. Open `https://localhost:5173` and accept the certificate warning. Allow the microphone and turn your sound on. Reload the page if a competition is already open.
2. On the home screen, under **Just for fun**, tap **Competition**. Set Competitors to 1 (it starts at 2) and tap **Start**. You should see "Pass to Singer 1" with an Octave choice.
3. Tap **I'm ready**. During "Listen…" you should hear do–re–mi, and the graph should show three target bars, holding still, with no red line.
4. At the count-in you should hear four clicks and see the graph start scrolling.
5. At "Your turn: sing it back", sing. A red line should follow you, the key you are singing should light, and "Sung:" should name your note. **Stop** should be visible without scrolling.
6. On the result card, you should see your score, the three chips and a graph of the whole take.
7. Tap **See the leaderboard**, then **Play again**. At the hand-off pick **High** (you should hear a preview), tap **I'm ready**, and sing an octave below. Your line should still sit on the targets.
8. Without a microphone: open `https://localhost:5173/#/?simSeq=octaveDown` and repeat steps 2–6. The simulated singer sings an octave low. You should still hear the piano, and the line should sit on the targets.
9. On a narrow window (393 × 750) and a laptop window (1280 × 800), the turn screen should not scroll in either direction. The result card may scroll.
10. Automated checks: `npm test`, `npm run test:e2e` (about 24 minutes), `npm run lint`, `npm run build`. The last reported results were 815 of 815 unit tests, 228 end-to-end passed with 1 skipped, and lint and build passing.

## Not verified by the agents

- Steps 3–7 with real sound and a real voice. That the piano and clicks are heard, and that the graph stays in time with them, is unchecked. End-to-end tests run on a fake audio output.
- Whether the still graph, then the jump to scrolling at the count-in, reads clearly in motion.
- A real iPhone: Safari toolbars, safe areas, smoothness of the scrolling graph, legibility at arm's length, and the fit on screen.
- Reduced-motion mode.
- Stop, lost-microphone and paused-sound states were not checked in the UI review.

## Known issues and deferred items

No review findings are open. From the coder's notes (`docs/epic-notes/S14.md` unless stated):

- The live line is moved by octaves note by note; the result card moves the whole take, as the score does. A take that jumps octaves part-way can look different on the card.
- End-to-end tests run Chromium with `--disable-audio-output` (in `playwright.config.ts`). Without it, tests that wait for playback still failed with the lid open. The cause is not proven.
- The twenty-player end-to-end test failed once: the page was back on setup with default names, as after a reload. Cause unknown; it passed on later runs.
- In turn 2, the first full end-to-end run had 3 failures, all waiting on audio playback. They passed alone and in the second full run. The coder thinks the test machine stalled once, but has not proved it (`comms/S14/turn-02/coder.md`).

## For the owner to decide

1. **Graph during Listen.** It stands still with all three notes in view, then scrolls from the count-in. The epic's specification would have scrolled the notes in from the right, leaving the graph mostly empty while the piano plays. Keep it still, or scroll it in step with the piano? Scrolling in step would move "do" off the left edge before Listen ends. Put your answer in `comms/S14/OWNER-NOTES.md`.
2. **Proposed requirement change** (UI reviewer): state in `UR-05`, `UR-12` and `UR-14` that they do not apply to Just for fun (no guest range, hit or miss only, one line of encouragement), so that each review does not rely on epic text for the exception.
