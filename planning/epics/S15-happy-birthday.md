# S15 — Spike: a "Happy Birthday" training

## Goal

The owner says: "Add a spike - 'happy birthday song' training."

Add Happy Birthday as a sixth Stage 3 song, a normal lesson with I do / We do / You do, lyrics, phrase practice, Learn / Practise / Prove levels, scoring and progress. No new screens and no new mechanics.

## What you will review

- Stage 3 on the Lessons screen lists a sixth song, **Happy Birthday**, after Frère Jacques.
- It plays and is sung like the other songs: lyrics under the notes, the "now singing" line, four lines to practise in We do, a graded You do.

## Depends on

E09 (songs, phrases), E14 (levels), E19 (kit). It reuses `makeLesson`, `linesFromLengths` and the stage 3 `song()` helper in `src/content/builtin/stage3.ts`.

## Scope

**In:** the lesson data, its catalog entry, tests that count songs, and anything that lists lessons by id and would miss the new one (the Playwright catalog specs, the lesson order in Today's practice, the dev exercise page).

**Out:** scoring, tolerances, new help levels, anything about the three-beat feel beyond `beatsPerBar: 3`, other songs, and the Just for fun mode.

## Specification

### Lesson `s3-06` (`src/content/builtin/stage3.ts`)

- Title "Happy Birthday", goal "Sing the birthday song with its words, including the jump up on the third line." Stage 3, order 6, tempo 96 bpm, tolerance `t4`, `beatsPerBar: 3`, `passScore` 0.8.
- Notes, in semitones from the tonic (the same data is in `planning/02-lesson-catalog.md`; copy it exactly, do not "fix" it):

  `0:.75 0:.25 2 0 5 4:3 0:.75 0:.25 2 0 7 5:3 0:.75 0:.25 12 9 5 4 2:2 12:.75 12:.25 9 5 7 5:3`

- Lyrics, one syllable per note: Hap / py / birth / day / to / you / Hap / py / birth / day / to / you / Hap / py / birth / day / dear / bud / dy / Hap / py / birth / day / to / you
- Phrases (`linesFromLengths`): `[6, 6, 7, 6]`, one per line of the song.
- Span is 12 semitones. The existing "doesn't fit your range" handling applies; no transposition tricks.
- Total length is 28 beats (7 per line). A test asserts it.
- `beatsPerBar: 3` must work end to end: the lead-in clicks, the beat indicator and bar lines in the strip and graph show three beats a bar. If any of these assume four, fix that code and add a test; do not change the other lessons.

### Everywhere else

- Any place that says "five songs" or lists stage 3 ids (tests, specs, Today's practice order) includes `s3-06`. Progress is stored against the id; existing saved progress is untouched.
- Do not add a README to a subdirectory (CLAUDE.md).

## Tests

**Unit:** `stage3.test.ts` covers six songs; lyric count equals non-rest note count (25); total beats 28; phrases cover every note once, in order; `slicePhrase` on each line starts at 0. A test that a three-beat lesson reports three beats a bar in the lead-in and the beat indicator.

**Playwright:** with `?sim=perfect`, complete `s3-06` and pass; in We do, "Line 3" shows only that line's chips.

## Review script

1. Lessons, Stage 3: six songs, Happy Birthday last.
2. Open it. In I do, **listen**: it must be recognisably Happy Birthday, including the jump up on line 3 ("dear …") and the high start of line 4. Report any wrong note; the builder cannot hear it.
3. We do: practise "Line 3", the hardest.
4. You do: sing the whole song; misses are grouped by line.
5. The beat indicator counts to three, not four.
