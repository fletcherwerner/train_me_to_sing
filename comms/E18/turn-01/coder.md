# E18 — Turn 1 — Coder Report

**Status:** READY FOR REVIEW

## Summary

The party competition is built as the epic describes: Home card, setup, turns, octave-folded scoring, result cards, leaderboard and the `simSeq` test singers. Reviewers should know about two additions: the sing screen also has a one-octave piano (UR-01, UR-02), and the live guide ignores which octave you sing in. It has not been tried with a real microphone, real voices or an iPhone.

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Rules and turn flow | `src/core/fun/competition.ts`, `turns.ts` | Pure: exercise, keys, octave folding, scoring, ranking, names, state machine |
| Screens | `src/ui/screens/fun/*` | Route `#/fun/competition`; one mic for the competition; "Leave the competition?" on ‹ Lessons, "Back to lessons" and browser Back |
| Home | `Home.tsx`, `Home.css`, `routes.tsx` | "Just for fun" card below the lessons and My songs |
| Test singers | `simSinger.ts`, `pitch/index.ts`, `SyntheticPitchSource.ts`, `audioEngine.ts` | `?simSeq=`; its frames have no one-frame read-ahead, so a perfect singer scores 100%. `?sim=` is unchanged |
| Shared | `BackLink.tsx`, `LessonHeader.tsx`, `MicCheck.tsx`, `storage/micCheck.ts` | Optional back-link handler; the mic check now saves that it passed |
| Tests | `competition.test.ts`, `CompetitionSetup.test.tsx`, `simSinger.test.ts`, `tests/e2e/competition.spec.ts` | Epic tests, plus Stop, lost mic, paused sound and browser Back |
| Notes | `docs/epic-notes/E18.md`, `tsconfig.tsbuildinfo` | The build file changed because there are new source files |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (665 of 665) |
| `npm run test:e2e` | pass (177 passed, 0 failed, 1 skipped: an existing laptop-only test at phone size) |
| `npm run build` | pass |

`npm run scan -- --uncommitted` was clean. The e2e suite took about 21 minutes. Much of that is the twenty-player test, which sings 20 real takes (about 4.5 minutes) at each of the two sizes.

## Response to findings

None: this is turn 1.

## Not done

Nothing in the epic's scope is missing. The review script with real voices, a real microphone and an iPhone is left for the owner.

## Assumptions and deviations

- **Piano:** C3 doesn't list one. I added it for UR-01 and UR-02. It shows the target and your voice moved into the target's octave. It has no range markers (UR-05), because the singer may not be the person whose range is saved.
- **Live octave:** the guide and piano use the nearest octave, so a low voice isn't told to "go up". The score still uses one shift for the whole take (A3). A singer who jumps octaves mid-take therefore looks on the note live but loses those notes.
- **Bleed gate (C2):** "Listen…" frames are dropped and no dot or sung pitch is shown. No loudness gate applies while singing, because the piano is silent.
- **Mic check "passed" (B):** S03 saved nothing. I added a separate key, `tmts.micCheckPassed`, outside `tmts.v1` and exports. Anyone who passed the check earlier sees the hint until they run it again.
- **`scoreTurn`:** it also returns `noteHits` for the result chips. "Silent" counts only frames during the three notes.
- **Exercise (A1):** read as three notes of 2 beats each.
- **Names:** the 20-character limit applies before a " (2)" suffix.
- **Silent first take:** "Try again" is the only button apart from ‹ Lessons.
- **Joint winners:** three or more read "A, B and C". If everyone is skipped there is no winner line.
- **While singing:** metronome clicks continue, as in lessons, and the device's saved microphone delay is applied.
- **Leaving:** the app's router can't block navigation, so browser Back is caught with an extra history entry. Showing the question cancels a running take. Reload and close don't ask.
- **`simSeq`:** like `?sim=`, it is a URL switch present in every build; there is no separate test build.

## How to see it

Run `npm run dev`, then on Home scroll to "Just for fun" and tap "Competition". Without a microphone, open `https://localhost:5173/#/fun/competition?simSeq=perfect,flat40,octaveDown,silent,silent` and set four competitors.
