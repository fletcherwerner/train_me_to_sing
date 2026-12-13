# S14 — Turn 2 — UI Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 0

## Summary

The owner can use this: a turn shows the same visualizations as a Learn-level **You do**, the three target notes are in the graph for the whole of Listen, and the result card graphs the take. All three findings from turn 1 are fixed. One thing to know: during Listen the graph stands still while the piano and note strip follow do–re–mi, and it starts scrolling at the count-in.

## Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Setup | OK | OK | `screenshots/laptop-setup.png`, `screenshots/phone-setup.png` |
| Hand-off | OK | OK | `screenshots/laptop-handoff.png`, `screenshots/phone-handoff.png` |
| Turn: Listen | OK | OK | `screenshots/phone-listen-late-c.png`, `screenshots/laptop-listen-late-cs.png` |
| Turn: count-in | OK | OK | `screenshots/short-perfect-2-countin.png` |
| Turn: singing, on and off target | OK | OK | `screenshots/short-sharp300-3-sing-early.png`, `screenshots/laptop-sharp300-4-sing-late-dark.png` |
| High octave, sung an octave below | OK | OK | `screenshots/short-high-octavedown-3-sing-early.png`, `screenshots/laptop-high-octavedown-4-sing-late.png` |
| Result card with graph, long names | OK | OK | `screenshots/short-sharp300-5-result.png`, `screenshots/phone-sharp300-5-result-dark.png`, `screenshots/laptop-wobble-longname-5-result.png` |
| Silent take card (no graph) | OK | OK | `screenshots/laptop-silent-card.png`, `screenshots/phone-silent-card.png` |
| Leaderboard | OK | OK | `screenshots/laptop-leaderboard.png`, `screenshots/short-leaderboard.png` |
| Lesson You do at Learn, for comparison | OK | OK | `screenshots/laptop-ref-lesson-youdo.png`, `screenshots/phone-ref-lesson-youdo.png` |

"short" is 393×750, "phone" is 393×852, "laptop" is 1280×800. No captured state measured wider than its window, and the turn screen did not scroll at any of the three sizes.

## Requirements checked

| Requirement | Met? | Finding |
|-------------|------|---------|
| UR-01 | Yes. The piano sits above the graph, the same arrangement as a lesson. | — |
| UR-02 | Yes | — |
| UR-03 | Yes. Green or orange key, plus the guide's words and dot position. | — |
| UR-04 | Not applied. Octaves are folded by design (E18, and this epic's "The line is shown in the target's octave"). | — |
| UR-05 | Not applied. This epic excludes range markers for guest singers. | — |
| UR-06 | Yes | — |
| UR-09 | Yes (shown; the sound was not heard) | — |
| UR-10 | Yes. Strip, piano and graph show the notes in every phase of the turn. | — |
| UR-11 | Yes. Stop is visible throughout the turn; not clicked in this review. | — |
| UR-12 | Partial by design. Hit or miss per note with no reason, unchanged since E18. | — |
| UR-21 | Yes | — |
| UR-22 | Yes | — |
| UR-23 | Yes. Action-bar buttons measured 48 px high or more on the phone. | — |
| UR-24 | Yes. Same "target / you" legend, colours and line styles as lessons. | — |
| UR-26 | Yes | — |
| UR-27 | Yes | — |

## Findings

None.

## Previous findings

| Finding | Status now | Note |
|---------|------------|------|
| UI-S14-T1-01 | Fixed | Sampled every 0.4 s in keys C and C# on both sizes (`ui-scripts/timeline.mjs`): 3 target bars inside the graph in every Listen sample, with no "you" line (`screenshots/phone-listen-late-c.png`, `screenshots/laptop-listen-late-cs.png`). The graph stands still and does not scroll with the piano; the epic asks only that the target notes are shown, so this is accepted. |
| UI-S14-T1-02 | Fixed | The 20-"W" name wraps inside "Pass to …" at 393×750 and in dark mode at 393×852 (`screenshots/short-sharp300-5-result.png`, `screenshots/phone-sharp300-5-result-dark.png`). Setup, hand-off and leaderboard buttons are not harmed. |
| UI-S14-T1-03 | Fixed | In key B, High, the labels are now "D#5" and "B4" with no "C5" beside them (`screenshots/short-high-octavedown-3-sing-early.png`). |

## Not verified

- Review script steps 1–4 with real sound and a real voice. I ran them with the simulated singer and a fake audio output. That the piano and clicks are heard, and that the graph stays in time with them, is for the owner.
- Whether the still graph during Listen, followed by the switch to scrolling at the count-in, reads clearly in motion. Screenshots and position samples cannot settle this. If the owner wants it to scroll with the piano, as a lesson's I do does, that belongs in `OWNER-NOTES.md`.
- A real iPhone: Safari toolbars, safe areas, performance of the scrolling graph, and legibility at arm's length.
- Reduced-motion mode.
- Stop, lost microphone and paused-sound states.

## Proposed requirement changes

- State in `UR-05`, `UR-12` and `UR-14` that they do not apply to Just for fun (no guest range, hit or miss only, one line of encouragement), so that each review does not rely on epic text for the exception.
