# E18 — Turn 1 — UI Review

**Verdict:** APPROVED

**Blocking open:** 0 · **Non-blocking open:** 1

## Summary

With simulated singers, you can run the whole party game at both sizes: Home card, setup, turns, result cards and leaderboard. I saw no horizontal scrolling or clipping, no phone control under 44 px on the screens I measured, and the sing screen fits at 393×852 and 393×659. The one problem found is that "Check the mic first" loses the names you typed. Please also read "Proposed requirement changes": I did not apply some lesson requirements to this party mode.

## Screens reviewed

Most states were also captured in dark mode, with the same file names ending in `-dark.png`. I opened only a sample of the dark captures.

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Home, "Just for fun" card (below the lesson stages) | OK | OK | `screenshots/laptop-02-home-card.png`, `screenshots/phone-02-home-card.png` |
| Setup, 5 names | OK | OK | `screenshots/laptop-04-setup-five.png`, `screenshots/phone-04-setup-five.png`, `screenshots/phone-04-setup-five-dark.png` |
| Setup, 20 competitors, + disabled | OK (scrolls) | OK (scrolls) | `screenshots/laptop-25-setup-20.png`, `screenshots/phone-25-setup-20.png` |
| Setup, microphone denied | OK | OK | `screenshots/laptop-31-mic-denied.png`, `screenshots/phone-31-mic-denied.png` |
| "Check the mic first" and back | Issue | Issue | `screenshots/phone-32-miccheck-from-setup.png`, `screenshots/phone-33-setup-after-miccheck.png`, `screenshots/laptop-33-setup-after-miccheck.png` |
| Hand-off, short and 20-character names | OK | OK | `screenshots/phone-05-handoff.png`, `screenshots/phone-27-handoff-wide-name.png`, `screenshots/laptop-27-handoff-wide-name.png` |
| Listen | OK | OK | `screenshots/laptop-06-listen.png`, `screenshots/phone-06-listen.png` |
| Count-in | OK | OK | `screenshots/laptop-07-sing-countin.png`, `screenshots/phone-07-sing-countin.png` |
| Singing: on the note, too high, lower octave | OK | OK | `screenshots/phone-08-sing-perfect.png`, `screenshots/phone-18-sing-sharp.png`, `screenshots/laptop-18-sing-sharp.png`, `screenshots/phone-14-sing-octavedown-longname.png`, `screenshots/phone-18-sing-sharp-dark.png` |
| Singing, short phone viewport (393×659) | — | OK | `screenshots/phone-29-sing-short-viewport.png` |
| Result card: 100%, 67%, 0%, long names | OK | OK | `screenshots/phone-09-result-100.png`, `screenshots/phone-12-result-flat.png`, `screenshots/phone-19-result-sharp.png`, `screenshots/phone-15-result-longname.png`, `screenshots/phone-30-result-short-viewport.png`, `screenshots/laptop-12-result-flat-dark.png` |
| Silent take, one retry, then 0% | OK | OK | `screenshots/phone-16-silent-retry.png`, `screenshots/phone-17-result-0.png` |
| Leave question | OK | OK | `screenshots/laptop-13-leave-dialog.png`, `screenshots/phone-13-leave-dialog.png`, `screenshots/phone-13-leave-dialog-dark.png` |
| Microphone lost, sound stopped | OK | OK | `screenshots/phone-22-mic-lost.png`, `screenshots/phone-23-sound-stopped.png`, `screenshots/phone-23-sound-stopped-dark.png` |
| Leaderboard: shared gold, ties, winner line | OK | OK | `screenshots/laptop-20-leaderboard.png`, `screenshots/phone-21-leaderboard-full.png`, `screenshots/phone-21-leaderboard-full-dark.png` |
| Leaderboard: all skipped, 20 skipped rows | OK | OK | `screenshots/laptop-24-leaderboard-allskipped.png`, `screenshots/laptop-28-leaderboard-20.png`, `screenshots/phone-28-leaderboard-20.png` |

I also sampled one full simulated turn at both sizes (`ui-scripts/extra.mjs`):

- **Listen:** the target note, the lit key and the current chip stepped through C4, D4 and E4, with no dot or sung key.
- **Count-in:** it showed 4, 3, 2, 1.
- **Singing:** the dot and the sung key followed each note.

## Requirements checked

"Not applied" means the requirement is written for your lessons, and this party mode's epic (your decisions of 2026-11-29) says otherwise or the requirement has nothing to act on. See "Proposed requirement changes".

| Requirement | Met? | Finding |
|-------------|------|---------|
| UR-01 | Yes. A one-octave piano is on the sing screen, with no scrolling roll. | — |
| UR-02 | Yes. A blue target and an orange sung key show together; the key turns green on a match. | — |
| UR-03 | Yes. Colour is backed by the dot's position, an arrow and words such as "About 3 notes too high: come down". | — |
| UR-04 | Not applied. The epic says singing an octave lower or higher "is not marked wrong", so a lower octave shows as "On it". | — |
| UR-05 | Not applied. The piano has no range marks. The only saved range is yours, guests have no range test, and their voices are shown moved into the key's octave, so your marks would mislead them. | — |
| UR-06 | Yes. The target note is in bold on the guide and on the chips, in the same guide as lessons. Reading it at arm's length is left for your iPhone check. | — |
| UR-07 | Yes. "Listen…" and "Your turn: sing it back". | — |
| UR-08 | Not applied to repeats: each singer has one turn. Stop returns to the same singer, and a silent take gets one tap to retry. | — |
| UR-09 | Yes on screen (4, 3, 2, 1). I could not hear the clicks. | — |
| UR-10 | Yes. The current chip is highlighted, and left-to-right order shows what has been sung and what remains. "Singer n of m" shows progress through the group. | — |
| UR-11 | Yes. One Stop button is visible during listen and singing. | — |
| UR-12 | Partial by design. Each note shows "✓ hit" or "✗ miss" with no reason; epic C4 specifies this card. | — |
| UR-13 | Score shows without scrolling. There is no pass mark or pass/fail in a competition. | — |
| UR-14 | Not applied. Each singer has one turn, and epic C4 specifies one encouragement line instead. | — |
| UR-21 | Yes. Measured at 1280 and 393 px, including 20-character names: no horizontal scrolling. I saw nothing clipped or overlapping. The long name in the setup field scrolls inside the field, as text fields do. | — |
| UR-22 | Yes. The sing screen has no page scroll at 800, 852 or 659 px high. | — |
| UR-23 | Yes. No button, link, field or select that I measured on the phone captures was under 44 px. | — |
| UR-24 | Yes. Target, match, off-target, hit and miss colours match lessons and come with labels or position. | — |
| UR-25 | Yes for microphone denied, microphone lost, sound stopped and silent take. | — |
| UR-26 | Yes. "‹ Lessons" was on every competition screen I captured, and it asks first once a score exists. Microphone and sound stopping on leave cannot be checked by eye. | UI-E18-T1-01 (names lost on the mic-check detour) |
| UR-27 | Yes in the dark captures I opened (setup, singing, result, leaderboard, leave question, sound error) and the light captures. | — |

UR-15 to UR-20 cover range setup and the lesson tracker, which this epic does not change. The new Home card sits below the lesson stages.

## Findings

### UI-E18-T1-01 — "Check the mic first" throws away the setup

- **Severity:** Non-blocking
- **Status:** Open
- **Where:** Setup to Mic check, both sizes; `screenshots/phone-32-miccheck-from-setup.png`, `screenshots/phone-33-setup-after-miccheck.png`
- **Requirement:** Epic B: 'show a quiet "Check the mic first" link beside Start'. The epic does not say what happens to the setup, so this does not block.
- **Problem:** I typed "Maya" as the first name, tapped "Check the mic first", then used the browser's Back. The field read "Singer 1" again. The only link I found on Mic check, "‹ Lessons", goes to Home, not back to the competition. If you type everyone's names first, you would have to type them all again, and may not have the browser's Back in the installed app.
- **Change needed:** Keep the count, names and key in memory (not storage) during the mic-check visit. When Mic check was opened from this link, give it an on-screen way back to the competition setup, while still keeping a way to Home. Leaving the competition for Home any other way should still clear it.

## Previous findings

None: this is turn 1.

## Not verified

- **Review script step 1:** walked through with simulated singers (5 competitors, key C). I did not try another key by eye.
- **Step 2:** hearing do–re–mi and the count-in clicks, singing into a real microphone, and whether the dot responds well to a real voice.
- **Step 3:** whether a real person singing an octave lower scores well. Only the simulated lower singer was seen. Also whether "‹ Lessons", Stop and the note names are comfortable to use and read while passing a real phone.
- **Step 4:** whether scores and ranking feel fair for real voices. A leaderboard with 20 scored rows was not captured; my 20-row capture has all singers skipped.
- **Step 5:** "Play again" was used and started again at singer 1. I did not recheck by eye that the week ring and progress are unchanged, or that the setup is cleared after leaving with scores. The coder reports automated tests for both; I did not run them.
- **iPhone:** real Safari or the installed app, including the keyboard covering name fields, the key picker, safe areas, the microphone permission prompt, interruptions from a call or app switch, and the swipe-back gesture with the leave question. Phone captures come from a desktop browser at phone size. The lost-microphone and stopped-sound states were triggered by test hooks.

## Proposed requirement changes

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
