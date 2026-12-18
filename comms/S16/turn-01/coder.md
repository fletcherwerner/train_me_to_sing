# S16 — Turn 1 — Coder Report

**Status:** READY FOR REVIEW

## Summary

Added three Stage 3 lessons after Happy Birthday: Jingle Bells (`s3-07`), Silent Night (`s3-08`, 3/4) and Deck the Halls (`s3-09`). I transcribed the tunes from memory and could not hear them, so the owner must listen first. Deck the Halls' "fa la la" line is the least certain (see `docs/epic-notes/S16.md`, which also holds the notation and lyrics to copy into the catalog).

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Lessons | `src/content/builtin/stage3.ts` | Three `song()` entries, all `t4`; phrases one per lyric line (`[6,5,7,7]`, `[4,4,3,3,9,9]`, `[8,9,8,9]`) |
| Unit tests | `src/content/stage3.test.ts` | Nine songs: tolerances, tempi, note counts, beats, phrase coverage, meters, slice from 0 |
| E2E | `tests/e2e/stage3.spec.ts` | Counts now "of 9"; new test passes `s3-07` and checks the three rows |
| Notes | `docs/epic-notes/S16.md` | Notation, lyrics, uncertainties |

No other code lists songs by id, so nothing else changed.

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (842 of 842) |
| `npm run test:e2e` | pass (230 passed, 1 skipped, 0 failed) |
| `npm run build` | pass |

## Response to findings

Turn 1: none.

## Not done

Nothing in scope. Silent Night stops after "Holy infant so tender and mild" (16 bars), not the full verse. The tunes are unverified by ear.

## Assumptions and deviations

- `t4` kept for Silent Night (longest note 3 beats). Switch to `t3` if it feels unfair.
- Silent Night's held syllable uses `–` on the second note, as the epic says.
- Deck the Halls is verse plus "fa la la" line, twice through (40 beats).

## How to see it

`npm run dev`, Lessons, Stage 3: nine songs. Open `s3-07`..`s3-09` in I do and listen.
