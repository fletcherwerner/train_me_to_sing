# S13 — Turn 1 — Plan Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 0

## Summary

The work meets the S13 Specification and lists of tests, and fits the E18 competition without changing scoring, folding or ranking. All four checks pass in my own run and match the coder report. The audible steps of the review script still need a person.

## Checks run

| Command | Result | Matches coder report? |
|---------|--------|-----------------------|
| `npm run lint` | pass | Yes |
| `npm test` | pass (809 of 809, 66 files) | Yes |
| `npm run test:e2e` | pass (226 passed, 1 skipped, 0 failed) | Yes |
| `npm run build` | pass | Yes |

Not checked: how the preview and the turn sound, singing into a real microphone, and iPhone Safari (S13 review script, steps 2 to 4; Definition of done item 2). These are left for the owner.

## Specification coverage

| Item | Met? | Finding |
|------|------|---------|
| A: `Octave`, `OCTAVE_SHIFT` | Yes | — |
| A: `octaveTonic`, `octaveLabel` using `midiToName` | Yes | — |
| A: `octaves` per singer, all Middle; `SET_OCTAVE` for the current singer at the hand-off only | Yes | — |
| A: `PLAY_AGAIN` keeps `octaves`; a new competition starts fresh | Yes | — |
| A: turn exercise at the chosen octave; `foldToTarget` and `scoreTurn` unchanged | Yes | — |
| B: labelled "Octave" group under the name, above "I'm ready", with the three test ids | Yes | — |
| B: radiogroup, radios, `aria-checked`, arrow keys, focus ring, 44 px, side by side at 393 px | Yes | — |
| B: built from the kit and tokens; `ChoiceGroup` added and shown on `#/dev/ui` (the existing `RadioGroup` is vertical native radios, which do not report a second tap) | Yes | — |
| B: selected style; label has octave name and starting note | Yes | — |
| B: preview on tap, click or keyboard, 0.4 s a note, piano voice; a new or repeated selection restarts it | Yes | — |
| B: "I'm ready", "Skip", leaving and the leave dialog stop the preview | Yes | — |
| B: the preview does not open the microphone | Yes | — |
| B: `data-previewed` set when a preview starts | Yes | — |
| B: Listen phase and note guide use the chosen tonic | Yes | — |
| B: Middle in the first round, own choice after "Play again" | Yes | — |
| C: new setup tip line, nothing else changed | Yes | — |
| Test: unit `octaveTonic` (including 57 and 68) | Yes | — |
| Test: unit `octaveLabel` for C, A, G# | Yes | — |
| Test: unit reducer (start, `SET_OCTAVE`, `PLAY_AGAIN`) | Yes | — |
| Test: unit scoring with folding across octaves | Yes | — |
| Test: component radiogroup, one checked, arrows move and preview | Yes | — |
| Test: Playwright choice and preview (1280 and 393 px) | Yes | — |
| Test: Playwright turn uses the selection (C3, D3, E3) | Yes | — |
| Test: Playwright next singer resets | Yes | — |
| Test: Playwright "Play again" keeps choices | Yes | — |
| Test: Playwright leaving stops the preview | Yes | — |
| Test: Playwright no horizontal scroll, options at least 44 px | Yes | — |
| Test: existing competition specs pass | Yes | — |
| Scope Out: key setup, scoring, saved octaves, lessons, result and leaderboard unchanged | Yes | — |
| Architecture: `core/` imports only `core/`, no new dependencies, nothing stored | Yes | — |
| Definition of done: epic notes (`docs/epic-notes/S13.md`) | Yes | — |

## Findings

None.

## Previous findings

None: this is turn 1.

## Questions for the owner

Neither of these blocks approval.

1. S13 says the choice never changes a score, and also keeps `foldToTarget` as it is (E18 A3: −2 to +2 octaves). Folding is measured from the chosen octave, so a take three octaves away from it is not folded back. An example is picking High (C5) and singing at C2. This is unlikely in practice. Is that acceptable, or should a later change widen the fold?
2. In G#, High's top note (C6, 1047 Hz) is close to the 1100 Hz pitch detection limit in `planning/01-architecture.md`, "Audio rules". A singer more than about 85 cents sharp on it is not heard; at the competition's 50-cent tolerance that note is already a miss. The coder has recorded this as a known issue.
