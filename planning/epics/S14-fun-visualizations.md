# S14 — Spike: Just for fun shows the same visualizations as the trainings

## Goal

The owner says: "Have the 'for fun' exercise use the same collection of visualizations (including the line chart) as the trainings."

Today a competition turn shows the beat indicator, the note guide, the piano and the note strip. It has no scrolling pitch graph: E18 left it out to keep the screen simple at 393 px. This spike reverses that decision. A turn looks like a training run at the Learn level, and the result card shows the take as a graph.

## What you will review

- While singing, the screen shows everything a Learn-level **You do** shows: beat indicator, note guide, piano with the key you are singing lit, the "Target: … · Sung: …" line, the note strip, and the scrolling pitch graph with its "target / you" legend.
- While the piano plays do–re–mi (Listen), the graph shows the target notes and no line for you.
- Each singer's result card shows the whole take as a graph, under the hit and miss chips.
- Someone singing an octave or two away sees their line on the targets, not off the edge of the graph. Scores do not change.

## Depends on

S13 (octave choice) and E19 (kit and tokens). It reuses, without forking:
- `PitchGraph`, `ResultsGraph`, `GraphLegend` (`src/ui/components/PitchGraph.tsx`, S02/S04);
- `PianoKeyboard`, `NoteGuide`, `SequenceStrip`, `BeatIndicator`;
- `foldCents`, `foldToTarget` (`src/core/fun/competition.ts`);
- the run-screen layout classes in `src/ui/screens/Lesson.css`.

`src/ui/screens/Lesson.tsx` (the run screen at the Learn level) is the reference for order, spacing and behaviour.

## Decisions made for the owner (change in `comms/S14/OWNER-NOTES.md` before the run if wanted)

- **Learn level, always.** Competition has no help levels, so it shows the fullest set.
- **The line is shown in the target's octave.** Folding already makes scores fair (E18 A3); an unfolded line would be off the axis for many voices and would disagree with the score.
- **Not included:** range markers on the piano and graph (the stored range belongs to the profile's owner, not to the guest singing), the best-accuracy line (not a visualization; nothing is saved), and lyrics (do–re–mi has none).
- **The result card gets the graph** because training results have one. The leaderboard is unchanged.

## Scope

**In:** the turn screen, the result card, the graph's inputs for a guest singer, and tests.

**Out:** scoring, folding used for scores, tolerances, ranking, setup, hand-off, leaderboard, the lessons, and anything stored.

## Specification

### A. Turn screen (`src/ui/screens/fun/CompetitionRun.tsx`)

- Same order as the Lesson run screen: status and beat indicator in one toolbar row, note guide, piano, target/sung labels, note strip, pitch graph, legend, action bar.
- `PitchGraph`: `exercise` is the turn's exercise (the singer's chosen octave), `startSec` is the handle's, `frames` are the live recording's frames folded for display, `showSung` is true only while the singer is due to sing.
- Piano `sungMidi` and the "Sung:" label use the same folded value as the note guide, so all three agree.
- "Sung:" shows the folded note name, or "—" when silent or listening.

### B. Folding for display (`src/core/fun/competition.ts`)

- A pure function that moves each voiced frame by whole octaves to within 600 cents of the note due at its time (the nearest note outside the notes' spans). It does not change the recorded frames: scoring still receives them raw.
- The result card draws exactly the frames that were scored: `foldToTarget(frames, ex)`, the whole-take shift.

### C. The graph without a student range

- Competition passes `{ lowMidi, highMidi }` of the turn's exercise as the `range`, so the axis and labels come from the notes alone. `PitchGraph` itself does not change its behaviour for lessons.

### D. Result card

- Legend and `ResultsGraph` under the note strip, using the turn's exercise and folded frames. The frames live only in component state until the next singer; they are never stored.

### E. Layout

- At 393 × 750 and 1280 × 800 the turn screen fits without scrolling, with Stop visible and no sideways scroll. Use the same short-window rules as `.lesson-page`.
- The result card may scroll; "Pass to …" stays in the action bar.

## Tests

**Unit:** the display fold at 0, ±1 and ±2 octaves, at the ±600 cent edge, for unvoiced frames, and that the input array is not mutated.

**Component:** during the call no sung line is drawn; during the take the graph receives the chosen octave's exercise.

**Playwright (1280 and 393 px):**
- A turn shows `pitch-graph`, `graph-legend`, `note-labels`, the note guide, piano and three chips. This replaces the E18 spec's expectation of no `.pitch-graph`.
- With `?simSeq=octaveDown` the sung line is inside the axis (`graph-sung` has a path, `graph-sung-off` is empty) and the score is as before.
- The result card shows `results-graph`; a silent take's card ("Try again?") does not.
- The fit checks in E above, and nothing new in `localStorage` or `sessionStorage`.

## Review script

1. Open Just for fun, one singer, Start, "I'm ready".
2. While the piano plays, the graph shows three target notes. While you sing, a red line follows you and the key you are singing lights up.
3. On the result card, see the whole take as a graph.
4. Play again, pick High, and sing an octave below: the line still sits on the targets.
