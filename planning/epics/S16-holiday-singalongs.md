# S16 — Spike: the three most popular holiday singalongs

## Goal

The owner says: "also add 'happy birthday' and the top 3 most popular singalong holiday songs." Happy Birthday is S15. This spike adds three holiday songs to Stage 3 as ordinary lessons.

Decided for the owner (change in `comms/S16/OWNER-NOTES.md` before the run if wanted): **Jingle Bells, Silent Night, Deck the Halls.** There is no authoritative "top 3"; these are the three that most lists agree on. All three tunes are public domain.

## What you will review

- Stage 3 on the Lessons screen lists three more songs after Happy Birthday, in this order: Jingle Bells (`s3-07`), Silent Night (`s3-08`), Deck the Halls (`s3-09`).
- Each plays and is sung like the other songs: lyrics, the "now singing" line, phrase lines in We do, a graded You do.

## Depends on

S15 (the same lesson shape, `beatsPerBar: 3` support). Reuses `makeLesson`, `linesFromLengths` and `song()` in `src/content/builtin/stage3.ts`.

## Scope

**In:** three lessons, and every place that counts or lists Stage 3 songs (same list as S15).

**Out:** scoring, tolerances, new mechanics, other songs, and Just for fun.

## Specification

### Melodies need a person's ear

The owner could not supply note data, and a builder cannot verify a tune by reading numbers (`planning/02-lesson-catalog.md`, "Rules for adding lessons"). So:

- Transcribe each song's **first verse or chorus, one section** from the traditional tune, as semitone offsets from the tonic, in the catalog notation. Put it in `stage3.ts`, and copy the notation and lyrics into the coder's report. The coder may not edit `planning/`, so the owner copies approved entries into `planning/02-lesson-catalog.md` after listening.
- Keep each song to one section of **about 8–16 bars** so a beginner can finish it: Jingle Bells the chorus ("Jingle bells, jingle bells, jingle all the way; oh what fun it is to ride in a one-horse open sleigh"), Silent Night the first verse, Deck the Halls the first verse and its "fa la la" line.
- Where a syllable is held over two notes, put the syllable on the first note and a `–` on the second. The lyric count equals the note count (existing test).
- Meter: Jingle Bells and Deck the Halls in 4/4; Silent Night in 3/4 (`beatsPerBar: 3`, from S15). Tempi: Jingle Bells 112, Silent Night 66, Deck the Halls 108. Tolerance `t4` for all three; Silent Night may use `t3` if its held notes make `t4` unfair, and the coder says so in its report.
- Phrases: one per line of the lyric (`linesFromLengths`).
- Titles, ids and goals: "Jingle Bells" `s3-07`, "Silent Night" `s3-08`, "Deck the Halls" `s3-09`; each goal one plain sentence.
- Spans of 12 semitones or more are fine; the "doesn't fit your range" handling applies.
- Record in the epic notes anything the coder is unsure of in a tune, so the owner can listen for it first.

### Everywhere else

Same as S15: tests that count songs, Playwright catalog specs, Today's practice order, the dev exercise page. Existing progress is untouched.

## Tests

**Unit:** `stage3.test.ts` covers nine songs; for each new song lyric count equals non-rest notes, phrases cover every note once in order, total beats match the expected bars × beats per bar, `slicePhrase` on each line starts at 0.

**Playwright:** with `?sim=perfect`, complete `s3-07` and pass; the Lessons screen shows nine Stage 3 songs.

## Review script

1. Lessons, Stage 3: nine songs, the last three Jingle Bells, Silent Night, Deck the Halls.
2. For each, in I do, **listen**: is it recognisably the song? Report any wrong note or rhythm; the builder could not hear it.
3. Silent Night: the beat indicator counts to three.
4. Pick one, practise a line in We do, then sing it in You do.
