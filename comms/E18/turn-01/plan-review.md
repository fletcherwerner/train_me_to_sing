# E18 — Turn 1 — Plan Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 3

## Summary

The work meets the epic and fits the plan: the folding, scoring, ranking, naming and turn-flow rules match A–G, every listed test exists, and all four checks pass. `core/fun` imports only from `core`, no runtime dependency was added, and a competition writes no names, frames or scores to storage. The three open findings are small and do not need to hold the epic.

## Checks run

| Command | Result | Matches coder report? |
|---------|--------|-----------------------|
| `npm run lint` | pass | Yes |
| `npm test` | pass (665 of 665, 60 files) | Yes |
| `npm run test:e2e` | pass (177 passed, 1 skipped, 20.6 min) | Yes |
| `npm run build` | pass | Yes |

## Specification coverage

| Item | Met? | Finding |
|------|------|---------|
| A1 exercise: offsets 0 2 4, 2 beats each, 80 bpm, `t1`, default C4, `ResolvedExercise` | Yes | — |
| A2 12 keys, tonic from A3 to G#4 | Yes | — |
| A3 `foldToTarget`: one shift from −2 to +2, smallest median error on voiced frames; hits and accuracy scored on the shifted frames | Yes | — |
| A4 `scoreTurn`: S08 accuracy, hits, `silent` under 10% voiced (also returns `noteHits`) | Yes | — |
| A5 `rankPlayers`: percent, then hits, shared ranks, skipped last | Yes | — |
| A6 names: trim, 20 characters, default, duplicate suffix (suffix added after the limit) | Yes | — |
| B setup: route, header, stepper 1–20 from 2, name fields kept, key select, tip, mic on Start, mic-check link, test ids | Yes | PLAN-E18-T1-03 (error wording) |
| C1 hand-off: count, name, I'm ready, Skip, no earlier result | Yes | — |
| C2 listen: status, call played once, guide without dot, piano frames dropped | Yes | PLAN-E18-T1-01 |
| C3 sing: count-in, silent piano, three chips, guide with dot, no graph, Stop (a piano was added) | Yes | — |
| C4 result card, four lines, one silent retry then 0%, next button | Yes | — |
| C5 lost mic or interrupted audio cancels the turn; leaving after a scored turn asks | Yes | PLAN-E18-T1-02 |
| D leaderboard: rows, medals, bar, winner lines, skipped last, three buttons | Yes | — |
| E nothing stored, no audio kept, not a lesson run (the only new key is the mic-check "passed" flag) | Yes | — |
| F Home card, text, link, test id, placement | Yes | — |
| G `?simSeq=`: next singer per scored take, wraps, retries advance, `?sim=` unchanged | Yes | — |
| Unit tests: exercise, folding (4 cases), `scoreTurn`, `rankPlayers`, names | Yes | — |
| Component test: names kept from 3 to 2 to 3; stepper 1–20 | Yes | — |
| Playwright at 1280 and 393: four players | Yes | — |
| Playwright: skip | Yes | — |
| Playwright: twenty players, no horizontal overflow, scrolls at 393 | Yes | — |
| Playwright: Play again and New competition | Yes | — |
| Playwright: nothing stored, week ring and Progress unchanged | Yes | — |
| Playwright: leaving after a scored turn asks | Yes | — |
| All existing specs pass | Yes | — |
| Definition of done: four commands, `core/` imports, `docs/epic-notes/E18.md` (review script is left for the owner) | Yes | — |

## Findings

### PLAN-E18-T1-01 — The sing status can show for one render before "Listen…"

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** `src/ui/screens/fun/CompetitionRun.tsx:253`
- **Requirement:** E18 C2: "The status reads “Listen…” while the piano plays do–re–mi once". "The guide line (S10) shows the target note name, with no dot."
- **Problem:** Found by reading the code; I did not observe it in a browser. On the first render after `setHandle(h)`, `usePlaybackPosition` still holds its idle value (`phase: 'done'`), because its effect has not run yet (`src/ui/hooks/usePlaybackPosition.ts:74`). `listening` is then false. For that one render the status reads "Your turn: sing it back" and `showDot` is true, and the `aria-live` status may announce it.
- **Change needed:** Also treat the idle position before the call ends as listening, for example `handle === null || live.position.phase === 'call' || (live.position.phase === 'done' && handle.callEndSec !== null && now() < handle.callEndSec)`. Keep the `done` period at the end of the take reading as it does now.

### PLAN-E18-T1-02 — After "Leave", the browser's Back reopens the competition screen

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** `src/ui/screens/fun/useLeaveGuard.ts:23` and `src/ui/screens/fun/Competition.tsx:41`
- **Requirement:** E18 C5: "Leaving the route (back, or “‹ Lessons”) asks to confirm". The student chooses to leave, so the history should not lead straight back into the route.
- **Problem:** From code reading. The history is `[Home, competition, copy]`. `leave()` goes Home with `replace`, which replaces only the top entry and leaves `[Home, competition, Home]`. The next Back from Home opens a fresh competition setup, and one more Back is needed to reach the first Home. This includes the case where the student started leaving with the browser's Back.
- **Change needed:** In `leave()`, remove the extra entry before going Home. For example, when the guard has pushed its entry, call `history.back()` and then navigate to `/` with `replace` in a one-time `popstate` handler. Add an e2e step: after `leave-confirm`, `goBack()` does not show `competitor-count`.

### PLAN-E18-T1-03 — The paused-sound message names a button this screen does not have

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** `src/ui/screens/fun/Competition.tsx:46` (also the mic messages at lines 23–30)
- **Requirement:** `planning/ui-requirements.md` UR-25: "Problems are explained in plain words with the next action".
- **Problem:** `prepare()` returns `SOUND_PAUSED_MSG`, which ends "then tap Try again." It is shown on setup, where the button is "Start", and as the hand-off notice, where the button is "I’m ready". Neither screen has "Try again". `micError` also restates the mic-missing text instead of building on the shared wording in `src/ui/audioMessages.ts`. The notices in `CompetitionRun.tsx:29-31` already name "I’m ready".
- **Change needed:** Use competition wording for paused sound that names the button on screen ("Start" or "I’m ready"). Keep the first sentence the same as `SOUND_PAUSED_MSG`.

## Previous findings

None: this is turn 1.

## Questions for the owner

- **Piano on the sing screen.** E18 C3 lists the status, chips, guide and Stop, with no piano. UR-01 says the piano is the main visualization on every training screen. The coder added a one-octave piano without range markers (UR-05). I accepted it. Should C3 list it, or should the competition not count as a training screen?
- **Live octave.** The guide and piano compare the voice within the nearest octave, but the score uses one shift for the whole take (A3). A singer who changes octave mid-take looks on the note live and still loses those notes. C3 does not say how the dot should treat octaves. Is this what you want?
- **Test-only switch.** G says "test builds only", but the project has no separate test build. `?simSeq=` works in every build, as `?sim=` does, so someone who types it into the address can fake a score. I treated this as following the existing convention.
- **Long duplicate names.** With a suffix, a name can be longer than the 20 characters in A6. A6 does not say which rule wins.
- **`tsconfig.tsbuildinfo`.** It is still tracked in git although E13 D2 says to stop tracking it. This predates E18: `docs/epic-notes/E13.md` leaves `git rm --cached tsconfig.tsbuildinfo` for you to run.
- **Left for you to check.** I could not test a real microphone, real voices (including one an octave lower), audible playback or an iPhone: review script steps 1–5 on real hardware. This includes the browser's Back on iPhone Safari, which is caught with an extra history entry.
