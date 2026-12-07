# E19 — Turn 1 — Coder Report

**Status:** BLOCKED - NEEDS OWNER

## Summary

Turn 1 delivered the E19 polish: design tokens, a component kit, a four-tab shell with focused-screen headers, restyled Today, Lessons, Progress, Settings, Lesson and results screens, dark mode, and the "Focus next" wording fix. The earlier attempt left this work uncommitted and had no report; this turn commits it and reports the real check results. Full details are in `docs/epic-notes/E19.md`. The e2e result needs reading with care: see Checks.

## What was built or changed

| Area | Files | Notes |
|------|-------|-------|
| Tokens, contrast | `src/styles/tokens.css`, `colors.ts`, `contrast.test.ts`, `src/index.css` | Light and dark roles, type, spacing, motion. WCAG ratios tested. |
| CSS lint | `scripts/lint-css.mjs`, `lint-css.test.ts`, `package.json`, `eslint.config.js` | No raw colours or px font sizes outside tokens; part of `npm run lint`. |
| Component kit | `src/ui/components/kit/*`, `Icon.tsx`, `src/ui/screens/dev/UiDev.tsx` | Button, Card, Dialog, Toast, Stepper, fields and more; showcase at `#/dev/ui`. |
| Shell and routes | `src/app/Shell.tsx`, `routes.tsx`, `navTrail.ts`, `routeMeta.ts`, `shell.css`, `App.tsx` | Four tabs, focused screens, back behaviour, titles, Not found. |
| Screens | `Today`, `Lessons`, `Settings`, `Progress`, `Lesson`, `MatchRun`, `Practice`, `RangeSetup`, `MicCheck`, `Calibrate`, `ImportMidi`, `fun/Competition*` | Restyled on kit; `Home` replaced by `Today`. |
| Results and focus | `runFocus.ts` and test, `SequenceStrip.tsx`, `BestAccuracy.tsx` | Reasons on miss chips; run focus names consistently low or high misses. |
| E2E specs | `tests/e2e/*.spec.ts`, `tests/e2e/nav.ts`, `polish.spec.ts` | Updated for the new navigation and class names; new polish spec. |
| Notes | `docs/epic-notes/E19.md` | Built, deviations, contrast. |

## Checks

| Command | Result |
|---------|--------|
| `npm run lint` | pass (eslint and CSS lint clean) |
| `npm test` | pass (786 of 786, 65 files) |
| `npm run test:e2e` | FAIL / NOT COMPLETED. Two full runs were stopped by me before finishing (each exceeded 10 minutes; specs that need audio wait out 120 s timeouts). Observed failures, all audio-dependent: `accuracy.spec.ts` (both), `exercise.spec.ts`, `attempt.spec.ts` "sim=perfect passes". The page showed "Sound is paused on this device". No other spec was seen failing, but the suite did not finish, so there is no pass count. |
| `npm run build` | pass |

## Response to findings

Turn 1: none.

## Not done

Nothing in scope is missing. See the e2e note under Assumptions.

## Assumptions and deviations

- E2E: on this machine `accuracy.spec.ts` ("perfect then flat40", "match lesson") and `exercise.spec.ts` failed repeatedly with the page showing "Sound is paused on this device", so the audio clock did not advance within `ensureAudioRunning`'s 300 ms check. I did not change `src/audio`, and I could not run the old code to compare, because the harness forbids stashing or switching. I believe this is the machine (it was heavily loaded, with other audio and indexing processes running), not the change, but I have not proven it. Reviewers should re-run those specs.
- See `docs/epic-notes/E19.md` for class-name, SVG font-size and dark-piano deviations.

## How to see it

`npm run dev`, open the app: tabs Today, Lessons, Progress, Settings. Component showcase at `#/dev/ui`.

## Blocker

`npm run test:e2e` cannot pass in this environment. Specs that need audio (`accuracy`, `exercise`, `attempt`, likely others) fail because the browser's audio clock does not start ("Sound is paused on this device"), and the suite takes over 10 minutes. I changed nothing in `src/audio` and could not compare with the previous commit (the harness forbids stashing). Options: (a) the owner confirms audio works in the e2e browser on their machine and re-runs `npm run test:e2e`; (b) approve review with this known environmental failure. Decision needed from the owner.
