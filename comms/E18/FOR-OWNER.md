# E18 — For the Owner

## Proposed requirement changes (UI reviewer)

These are not enforced. Please confirm or reject how I treated the first item. If you want any of those requirements to apply to the competition, say so in `comms/E18/OWNER-NOTES.md` or in the requirements file.

1. Add a note that the "Just for fun" competition is exempt from parts of some lesson requirements:
   - **UR-04:** any octave counts. The live display also compares within the nearest octave. By the epic's scoring rule, someone who changes octave partway through could see "On it" and still get a miss. I did not reproduce this.
   - **UR-05:** no range marks. If you would rather see your own range on this piano, say so.
   - **UR-08:** one turn each.
   - **UR-12:** hit or miss only, with no reason.
   - **UR-13:** no pass mark.
   - **UR-14:** an encouragement line instead of a tip.
2. Consider asking for a short reason under a missed note on the result card, such as "too low", so guests can see why they lost points.
3. Consider explaining the percentage on the result card, for example "how close you stayed to each note". A singer can see "3 of 3 notes", three green hits and 67% with "Not bad." together (`screenshots/phone-12-result-flat.png`), and may not understand why the score is not higher.

## Questions for the owner (plan reviewer)

- **Piano on the sing screen.** E18 C3 lists the status, chips, guide and Stop, with no piano. UR-01 says the piano is the main visualization on every training screen. The coder added a one-octave piano without range markers (UR-05). I accepted it. Should C3 list it, or should the competition not count as a training screen?
- **Live octave.** The guide and piano compare the voice within the nearest octave, but the score uses one shift for the whole take (A3). A singer who changes octave mid-take looks on the note live and still loses those notes. C3 does not say how the dot should treat octaves. Is this what you want?
- **Test-only switch.** G says "test builds only", but the project has no separate test build. `?simSeq=` works in every build, as `?sim=` does, so someone who types it into the address can fake a score. I treated this as following the existing convention.
- **Long duplicate names.** With a suffix, a name can be longer than the 20 characters in A6. A6 does not say which rule wins.
- **`tsconfig.tsbuildinfo`.** It is still tracked in git although E13 D2 says to stop tracking it. This predates E18: `docs/epic-notes/E13.md` leaves `git rm --cached tsconfig.tsbuildinfo` for you to run.
- **Left for you to check.** I could not test a real microphone, real voices (including one an octave lower), audible playback or an iPhone: review script steps 1–5 on real hardware. This includes the browser's Back on iPhone Safari, which is caught with an extra history entry.
