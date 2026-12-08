# S13 — Turn 1 — UI Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 1

## Summary

You can use this. Each hand-off offers Low, Middle and High with their starting notes, the choice carries into the piano, note guide, strip and result, and it behaves as the epic describes for the next singer and "Play again". The one improvement is that the screen does not say tapping an octave plays it. I could not listen to it or try it on a real iPhone.

## Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Setup, new tip line | OK | OK | `screenshots/laptop-01-setup.png`, `screenshots/iphone-01-setup.png` |
| Hand-off, Middle by default | OK | OK | `screenshots/laptop-02-handoff-default.png`, `screenshots/iphone-02-handoff-default.png` |
| Hand-off, Low / High selected | OK | OK | `screenshots/laptop-03-handoff-low.png`, `screenshots/iphone-03-handoff-low.png`, `screenshots/laptop-04-handoff-high.png`, `screenshots/iphone-04-handoff-high.png` |
| Hand-off, widest labels (G#) and a 24-letter name | OK | OK | `screenshots/laptop-15-key-gsharp-longname.png`, `screenshots/iphone-15-key-gsharp-longname.png` |
| Turn in Low: listen, sing, result | OK | OK | `screenshots/iphone-05-low-listen.png`, `screenshots/iphone-06-low-sing.png`, `screenshots/iphone-07-low-result.png`, `screenshots/laptop-06-low-sing.png` |
| Turn in High | OK | OK | `screenshots/laptop-09-high-sing.png`, `screenshots/iphone-09-high-sing.png` |
| Hand-off after Stop (choice kept) | OK | OK | `screenshots/laptop-10-after-stop.png`, `screenshots/iphone-10-after-stop.png` |
| Leave dialog during a preview | OK | OK | `screenshots/laptop-11-leave-dialog.png`, `screenshots/iphone-11-leave-dialog.png` |
| Leaderboard, then "Play again" (Low kept) | OK | OK | `screenshots/iphone-13-leaderboard.png`, `screenshots/laptop-14-play-again.png`, `screenshots/iphone-14-play-again.png` |
| Dark mode, keyboard focus ring | OK | OK | `screenshots/laptop-16-dark-handoff-low.png`, `screenshots/iphone-17-dark-keyboard-focus.png` |
| Silent take | OK | OK | `screenshots/laptop-18-silent.png`, `screenshots/iphone-18-silent.png` |
| Short iPhone Safari view (393×659) | — | OK | `screenshots/iphone-20-safari-handoff.png`, `screenshots/iphone-21-safari-sing.png` |
| `#/dev/ui` single-choice entry | OK | OK | `screenshots/laptop-19-dev-ui.png`, `screenshots/iphone-19-dev-ui.png` |

No screen scrolled sideways. The three options sit side by side and measure 135×57 px on the laptop and 104×57 px at 393 px. The pale blue tint on some tapped options in the phone screenshots is the emulated browser's tap highlight, not the app's selected style; the selected option is the one with the tick.

I also counted the sounds the app schedules (`ui-scripts/audio-check.mjs`). In C, Low asks for 131, 147 and 165 Hz (C3, D3, E3) 0.4 s apart, Middle and High are one and two octaves above, and tapping Low again plays it again.

## Requirements checked

The competition folds octaves by design (E18, unchanged here) and is a party game that does not use your stored range, so UR-04 and UR-05 are not judged for this epic.

| Requirement | Met? | Finding |
|-------------|------|---------|
| UR-01 | Yes | — |
| UR-02 | Yes | — |
| UR-03 | Yes | — |
| UR-06 | Yes | — |
| UR-09 | Yes (count-in shown; not heard) | — |
| UR-10 | Yes | — |
| UR-11 | Yes | — |
| UR-21 | Yes | — |
| UR-22 | Yes | — |
| UR-23 | Yes | — |
| UR-24 | Yes (tick, fill and bold for the selection) | — |
| UR-25 | Yes | — |
| UR-26 | Yes | — |
| UR-27 | Yes | — |

## Findings

### UI-S13-T1-01 — Nothing says that tapping an octave plays it

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** Hand-off screen, both sizes; `screenshots/iphone-02-handoff-default.png`, `screenshots/laptop-02-handoff-default.png`
- **Requirement:** S13 Goal, "Tapping an octave plays do–re–mi in it, so the singer can hear which suits them."
- **Problem:** The group is headed only "Octave". A guest handed the phone may press "I'm ready" without learning they can listen first. Middle is already selected, so they are unlikely to guess that tapping it plays it.
- **Change needed:** Add one short line under the "Octave" heading, for example "Tap one to hear it."

## Previous findings

None: this is turn 1.

## Not verified

- **Sound (review script steps 2 and 3):** whether the preview and the turn are audible and recognisably low, middle and high on your headphones, and whether the count-in clicks are heard.
- **Real voice (steps 3 and 4):** singing in Low and Middle with a real microphone.
- **Real iPhone:** the Playwright WebKit browser is not installed here, so the iPhone screenshots come from Chromium at iPhone size. Check in Safari that a tap on an octave makes sound, including with the ring/silent switch as you normally leave it.
- **Key G#, High:** the coder reports that the top note is close to the highest pitch the app can detect, so a singer well sharp on it is not heard. I did not test this with a voice.
- **Leaving without a score:** with no dialog, whether the preview audibly stops on going back to Today.

## Proposed requirement changes

None to `planning/ui-requirements.md`. One question about the epic's behaviour: after "We couldn't hear you. Try again?", the retry uses the same octave and there is no way to change it (`screenshots/iphone-18-silent.png`). This follows the epic, which allows a change only at the hand-off. If a singer who picked too low or too high should be able to switch before their second go, say so and the octave choice can be added to that screen.
