# S13 — Turn 1 — Coder Report

**Status:** READY FOR REVIEW

## Summary

Each singer now picks Low, Middle or High on their hand-off screen: choosing one plays do–re–mi there, and the turn's piano and note guide use it. Scoring, folding and ranking are unchanged. I have not listened to it or tried it on a real iPhone.

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Pure logic | `src/core/fun/competition.ts`, `turns.ts` | `Octave`, `octaveTonic`, `octaveLabel`, preview exercise (0.4 s a note); `octaves` per singer, `SET_OCTAVE` at the hand-off only, kept by "Play again" |
| Kit | `src/ui/components/kit/ChoiceGroup.tsx`, `kit.css`, `index.ts`, `src/ui/screens/dev/UiDev.tsx` | New single-choice radio group with arrow keys, shown on `#/dev/ui` |
| Hand-off | `src/ui/screens/fun/CompetitionRun.tsx`, `Competition.css` | The choice and preview; "I'm ready", "Skip", the leave dialog and leaving stop the preview |
| Setup | `CompetitionSetup.tsx` | New tip line |
| Tests | `competition.test.ts`, `CompetitionRun.test.tsx`, `tests/e2e/octave.spec.ts` | Unit, component, and browser tests at 1280 and 393 px |
| Notes | `docs/epic-notes/S13.md` | |

`tsconfig.tsbuildinfo` is also in the commit; the build rewrote it. No existing test needed a change for the new tip text.

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass |
| `npm test` | pass (809 of 809) |
| `npm run test:e2e` | pass (226 of 227, 0 failed, 1 skipped) |
| `npm run build` | pass |

The skipped test is the existing laptop-only guide height rule in `soloReadiness.spec.ts`, which skips itself at phone width.

## Response to findings

None: this is turn 1.

## Not done

Nothing in the epic's scope. The review script's listening steps need a person: the tests check which notes are asked for, not what comes out of the speaker.

## Assumptions and deviations

- `data-previewed` stays after a preview finishes by itself; it is cleared when the app stops the preview.
- The selected option has a tick as well as the filled style, so it does not rely on colour (UR-24).
- Leaving only asks to confirm once someone has a score (as before), so the leave-dialog test runs at Singer 2's hand-off.
- Known issue: in G#, High's top note (C6, 1047 Hz) is near the 1100 Hz limit of pitch detection, so a singer more than about 85 cents sharp on it is not heard.

## How to see it

`npm run dev`, then Today → Just for fun competition → Start. On "Pass to Singer 1", tap Low, then High.
