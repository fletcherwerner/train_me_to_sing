# S12 — A retry keeps the key, and a Practise retry shows the guide — Summary

**Approved:** 2026-12-01 · **Turns:** 1 · **Branch merged:** `epic/S12` into `main`

## What was accomplished

- After a failed You do, the next attempt now keeps the same starting note. This applies at Practise and at Prove, and a silent take counts as a fail. A new key is picked only after a pass. Learn, Match lessons and the competition are unchanged.
- The results button reads "Try again (same key)" after a miss that would otherwise have changed the key.
- At Practise, the attempt right after a failed You do shows the full note guide, the dot, the pitch graph and the "Sung" label from the first note. A line, "The guide is on for this try.", sits above Start.
- After a passed retry, the results say "The guide helped on every note this time." A retry pass still counts as a Practise pass.
- The retry guide is cleared by a pass, a level change or leaving the lesson. It is never set at Prove, so Prove stays a test with no guide.
- `?simSeq=` now also advances per scored You do in lessons (test singers only).

## Changes made during review

None. Approved in turn 1.

## How to test it

1. Run `npm run dev` and open `/#/lesson/s1b-02?simSeq=flat70,flat70,perfect,perfect&key=random` (Mi–sol, with a simulated singer). Practise must be the current level. The e2e spec seeds this level.
2. At Practise You do, note "Starting on …". There is no note guide at first. Fail the attempt (the simulated singer is flat).
3. On the results screen, the starting note is unchanged and the button reads "Try again (same key)", highlighted as primary.
4. Press Try again. "The guide is on for this try." shows, and the guide and dot are on from the first note. Fail again: the starting note is still unchanged.
5. Pass (the third and fourth simulated takes are perfect). The results say "The guide helped on every note this time."
6. The next attempt is in a new key, with no retry line and the normal Practise help (the guide appears only when you are off the note).
7. At Prove, miss once. The retry keeps the same key and shows no guide and no retry line.
8. Automated checks: `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`. For S12 alone, run `npx playwright test tests/e2e/retryKey.spec.ts` (1280 and 393 px).

## Not verified by the agents

- Real microphone and speakers: the sound, and the sung dot with a human voice. Only the simulated singer was used.
- A real iPhone. Playwright ran at 393×852 only.
- Dark mode, and the pass-then-new-key step, were not screenshotted. The e2e spec covers the new key after a pass.
- The plan reviewer could not finish the full `npm run test:e2e` within 10 minutes. It ran `retryKey.spec.ts` and `hardening.spec.ts` (20 passed). Unit tests (672), lint and build passed.

## Known issues and deferred items

All non-blocking, and left open:

- PLAN-S12-T1-01: the "guide is on" line shows only once You do is open, not on the results screen after the miss. This matches the spec. The review script is looser than the spec (`comms/S12/turn-01/plan-review.md`).
- UI-S12-T1-01: on a retry, the caption still says "Less help: the piano shows the targets, but not your voice…" while the guide is showing (`comms/S12/turn-01/ui-review.md`).
- UI-S12-T1-02: on the phone, the retry line sits near the bottom of the first screen and could be missed. The in-lesson run button says "Try again", not "(same key)" (`comms/S12/turn-01/ui-review.md`).
- The logged `guideHelped` counts every note on a retry (`docs/epic-notes/S12.md`).

## For the owner to decide

None. There is no `FOR-OWNER.md`. You may want to ask for the three wording and layout fixes above in a later spike.
