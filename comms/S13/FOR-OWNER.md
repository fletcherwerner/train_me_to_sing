# S13 — For the Owner

## Proposed requirement changes (UI reviewer)

None to `planning/ui-requirements.md`. One question about the epic's behaviour: after "We couldn't hear you. Try again?", the retry uses the same octave and there is no way to change it (`screenshots/iphone-18-silent.png`). This follows the epic, which allows a change only at the hand-off. If a singer who picked too low or too high should be able to switch before their second go, say so and the octave choice can be added to that screen.

## Questions for the owner (plan reviewer)

Neither of these blocks approval.

1. S13 says the choice never changes a score, and also keeps `foldToTarget` as it is (E18 A3: −2 to +2 octaves). Folding is measured from the chosen octave, so a take three octaves away from it is not folded back. An example is picking High (C5) and singing at C2. This is unlikely in practice. Is that acceptable, or should a later change widen the fold?
2. In G#, High's top note (C6, 1047 Hz) is close to the 1100 Hz pitch detection limit in `planning/01-architecture.md`, "Audio rules". A singer more than about 85 cents sharp on it is not heard; at the competition's 50-cent tolerance that note is already a miss. The coder has recorded this as a known issue.
