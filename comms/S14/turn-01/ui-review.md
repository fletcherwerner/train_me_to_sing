# S14 — Turn 1 — UI Review

**Verdict:** CHANGES REQUIRED

**Blocking open:** 2 · **Non-blocking open:** 1

## Summary

While singing, a turn now looks like a Learn-level training run, and the result card graphs the take; an octave-down singer's line sits on the targets. The main problem is that the graph is empty for about the first 3 seconds of "Listen…", while the piano is playing do–re–mi. A 20-letter wide name also spills out of the "Pass to …" button on the phone.

## Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Turn: Listen | Issue | Issue | `screenshots/laptop-listen-late-c.png`, `screenshots/phone-listen-late-c.png`, `screenshots/phone-sharp300-1-listen.png` |
| Turn: count-in | OK | OK | `screenshots/phone-sharp300-2-countin.png` |
| Turn: singing, off target | OK | OK | `screenshots/laptop-sharp300-4-sing-late.png`, `screenshots/short-sharp300-4-sing-late.png`, `screenshots/short-wobble-longname-3-sing-early.png`, `screenshots/laptop-sharp300-4-sing-late-dark.png` |
| Turn: High octave, sung an octave below | OK | OK | `screenshots/laptop-high-octavedown-4-sing-late.png`, `screenshots/short-high-octavedown-3-sing-early.png` |
| Result card with graph | OK | Issue (long next name) | `screenshots/laptop-wobble-longname-5-result.png`, `screenshots/phone-sharp300-5-result.png`, `screenshots/short-sharp300-5-result.png`, `screenshots/phone-wobble-longname-5-result-dark.png` |
| Silent take card (no graph) | OK | OK | `screenshots/laptop-silent-card.png`, `screenshots/phone-silent-card.png` |
| Lesson You do at Learn, for comparison | OK | OK | `screenshots/laptop-ref-lesson-youdo.png`, `screenshots/phone-ref-lesson-youdo.png` |

"short" is 393×750, "phone" is 393×852, "laptop" is 1280×800. The turn screen did not scroll at any of the three, and Stop stayed visible. No state measured scrolled sideways.

## Requirements checked

| Requirement | Met? | Finding |
|-------------|------|---------|
| UR-01 | Yes. The piano sits above the graph, as in a lesson; the scrolling graph is the one the trainings already use. | — |
| UR-02 | Yes | — |
| UR-03 | Yes. Green or orange key, plus the guide's words and dot position. | — |
| UR-04 | Not applied. Octaves are folded by design (E18, and this epic's "The line is shown in the target's octave"). | — |
| UR-05 | Not applied. This epic excludes range markers for guest singers. | — |
| UR-06 | Yes | — |
| UR-09 | Yes (shown; the sound was not heard) | — |
| UR-10 | Partial. The strip and piano follow the notes, but the graph shows none for most of Listen. | UI-S14-T1-01 |
| UR-11 | Yes. Stop is visible throughout; I did not click it in this review. | — |
| UR-12 | Partial by design. Hit or miss per note with no reason, unchanged since E18. | — |
| UR-21 | No | UI-S14-T1-02 |
| UR-22 | Yes | — |
| UR-23 | Yes for Stop and the result card's button | — |
| UR-24 | Yes. Same "target / you" legend, colours and line styles as lessons. | — |
| UR-26 | Yes. "Today" is on every state captured. | — |
| UR-27 | Yes | — |

## Findings

### UI-S14-T1-01 — The graph is empty while the piano plays do–re–mi

- **Severity:** Blocking
- **Status:** Open
- **Where:** turn screen, "Listen…", both sizes; `screenshots/phone-listen-late-c.png`, `screenshots/laptop-listen-late-c.png`, `screenshots/phone-sharp300-1-listen.png`
- **Requirement:** epic S14, "What you will review": "While the piano plays do–re–mi (Listen), the graph shows the target notes and no line for you." Review script step 2: "While the piano plays, the graph shows three target notes."
- **Problem:** The owner sees an empty grid while hearing the notes and watching the keys light. Sampled every 0.4 s in keys C and C#, on both sizes (`ui-scripts/timeline.mjs`), the number of target bars inside the graph box was: 3 for the instant before the sound starts, then 0 until about 3 s (C and D have played), 1 from about 3.3 s, 2 from about 4.5 s, and 3 again only in the count-in. The bars that do appear are the later sing-back coming in from the right, so they do not match the note being heard. The graph seems to be timed to the sing-back only. A check that counts `graph-target` elements passes even when they are all outside the box.
- **Change needed:** Show the three target notes inside the graph for the whole of Listen. Preferably scroll them in step with the piano, so the bar crossing the "now" line is the note being heard, as a lesson's I do does. Then switch to the sing-back timing from the count-in. Keep the "you" line hidden during Listen. The test should check that the bars are visible inside the graph while the piano plays.

### UI-S14-T1-02 — A long next name spills out of the "Pass to …" button

- **Severity:** Blocking
- **Status:** Open
- **Where:** result card, iPhone (393×852 and 393×750), light and dark, next singer named with 20 "W"s; `screenshots/phone-sharp300-5-result.png`, `screenshots/short-sharp300-5-result.png`, `screenshots/phone-sharp300-5-result-dark.png`
- **Requirement:** `UR-21`: "Every screen works at laptop width (1280 px) and iPhone portrait (393 px) with no horizontal scrolling and nothing clipped or overlapping."
- **Problem:** The name runs past both ends of the button. The letters outside it are the same tone as the page, so the ends of the name are lost. This button is not new in S14, and it takes an unusually wide name with no spaces to happen, but the app allows that name and the result card is part of this epic.
- **Change needed:** Let the button label wrap inside the button, breaking a long word if needed (for example `overflow-wrap: anywhere` with `min-width: 0` on the label), or shorten it with an ellipsis. The heading above already wraps this way.

### UI-S14-T1-03 — Note labels on the graph are crowded in some keys

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** turn graph, key B at High octave (labels "C5" and "B4"), laptop and iPhone; `screenshots/laptop-high-octavedown-4-sing-late.png`, `screenshots/short-high-octavedown-3-sing-early.png`
- **Requirement:** `UR-21`; epic S14 C: "the axis and labels come from the notes alone."
- **Problem:** The two labels are one semitone apart in a graph about 80 px tall, so they almost touch, and the target bar and red line run behind "B4". Both can still be read.
- **Change needed:** On the competition graph, leave out a "C" label that is within one semitone of a note label, if this can be done without changing lesson graphs.

## Previous findings

None. This is the first turn.

## Not verified

- Review script steps 1–4 with real sound and a real voice. I ran them with the simulated singer and a fake audio output: that the piano and clicks are heard, and that the graph stays in time with them, is for the owner.
- A real iPhone: Safari toolbars, safe areas, performance of the scrolling graph, and legibility at arm's length.
- Reduced-motion mode.
- Stop, lost microphone and paused-sound states; the graph does not add controls to them.

## Proposed requirement changes

- State in `UR-05`, `UR-12` and `UR-14` that they do not apply to Just for fun (no guest range, hit or miss only, one line of encouragement), so that each review does not rely on epic text for the exception.
