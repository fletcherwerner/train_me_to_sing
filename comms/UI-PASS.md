# UI pass for the owner

Written by the driver when an epic is approved. One section per epic: what the UI reviewer could not check (on the local model it cannot see images, so anything judged by eye is here), the screens it reviewed, and their screenshots. Work through it as a final visual pass. Edit `planning/ui-requirements.md` for anything that should become a requirement.

## E05 — Scoring engine and graded "You do"

Approved after turn 3, 2026-11-15. Review: `comms/E05/turn-03/ui-review.md`.

### Not verified by the UI reviewer

- Review-script steps 1–6 and 8, which need a real microphone or speakers.
- The count-in, running and result states for all sims (step 7): the Playwright script `ui-scripts/attempt.mjs` requires browser-automation approval this session cannot grant.
- Dark mode visual rendering (colours read clearly, spacing, alignment).
- Whether the full page (idle state with all elements) fits at 393 px without scrolling.
- Whether the result table (6 columns) fits at 393 px without horizontal scrolling.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| /dev/attempt idle, range 45–64 | OK (verified by code) | OK (verified by code) | `screenshots/dev-attempt-laptop.png`, `screenshots/dev-attempt-phone.png` |
| Count-in, running, results (perfect / octaveDown / flat70) | Not seen | Not seen | none. The Playwright script (`ui-scripts/attempt.mjs`) requires browser-automation approval this session cannot grant. |

### Screenshots

- `comms/E05/turn-03/screenshots/dev-attempt-laptop.png`
- `comms/E05/turn-03/screenshots/dev-attempt-phone.png`
- `comms/E05/turn-03/screenshots/dev-piano-laptop.png`
- `comms/E05/turn-03/screenshots/dev-piano-phone.png`

## E06 — Full lesson session: I do / We do / You do

Approved after turn 3, 2026-11-15. Review: `comms/E06/turn-03/ui-review.md`.

### Not verified by the UI reviewer

- Real microphone, sound, the physical iPhone, dark mode.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Intro, I do, We do, You do, results (octaveDown) | OK | OK | `screenshots/octaveDown-laptop-1-intro.png` to `screenshots/octaveDown-phone-11-results.png` |

### Screenshots

- `comms/E06/turn-03/screenshots/octaveDown-laptop-1-intro.png`
- `comms/E06/turn-03/screenshots/octaveDown-laptop-10-youdo-running.png`
- `comms/E06/turn-03/screenshots/octaveDown-laptop-11-results.png`
- `comms/E06/turn-03/screenshots/octaveDown-laptop-2-ido-idle.png`
- `comms/E06/turn-03/screenshots/octaveDown-laptop-3-ido-leadin.png`
- `comms/E06/turn-03/screenshots/octaveDown-laptop-4-ido-running.png`
- `comms/E06/turn-03/screenshots/octaveDown-laptop-5-ido-done.png`
- `comms/E06/turn-03/screenshots/octaveDown-laptop-6-wedo-idle.png`
- `comms/E06/turn-03/screenshots/octaveDown-laptop-7-wedo-running.png`
- `comms/E06/turn-03/screenshots/octaveDown-laptop-8-wedo-done.png`
- `comms/E06/turn-03/screenshots/octaveDown-laptop-9-youdo-idle.png`
- `comms/E06/turn-03/screenshots/octaveDown-phone-1-intro.png`
- `comms/E06/turn-03/screenshots/octaveDown-phone-10-youdo-running.png`
- `comms/E06/turn-03/screenshots/octaveDown-phone-11-results.png`
- `comms/E06/turn-03/screenshots/octaveDown-phone-2-ido-idle.png`
- `comms/E06/turn-03/screenshots/octaveDown-phone-3-ido-leadin.png`
- `comms/E06/turn-03/screenshots/octaveDown-phone-4-ido-running.png`
- `comms/E06/turn-03/screenshots/octaveDown-phone-5-ido-done.png`
- `comms/E06/turn-03/screenshots/octaveDown-phone-6-wedo-idle.png`
- `comms/E06/turn-03/screenshots/octaveDown-phone-7-wedo-running.png`
- `comms/E06/turn-03/screenshots/octaveDown-phone-8-wedo-done.png`
- `comms/E06/turn-03/screenshots/octaveDown-phone-9-youdo-idle.png`

## E07 — Lesson catalog, tracker, Stage 1 lessons

Approved after turn 1, 2026-11-15. Review: `comms/E07/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Review-script steps 2–8 with real singing: completing lessons, failing a passed lesson, reloading, and working through all eight lessons. I checked the passed, attempted and reset states only with seeded storage. The coder's Playwright tests cover the simulated runs.
- Whether any lesson feels too hard, too easy or mis-scored.
- The iPhone run on a real device.
- Dark mode.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Home, range A2–E4, nothing started | OK | OK | `screenshots/home-laptop.png`, `screenshots/home-phone.png` |
| Home, range D3–B3 (9 semitones), all fit | OK | OK | `screenshots/narrow/home-laptop.png`, `screenshots/narrow/home-phone.png` |
| Home, 3-semitone range (disabled rows) | OK | Issue (UI-E07-T1-01) | `screenshots/home-smallrange-laptop.png`, `screenshots/home-smallrange-phone.png` |
| Home with a passed and an attempted lesson | OK | OK | `screenshots/home-progress-laptop.png`, `screenshots/home-progress-phone.png` |
| Settings | OK | Issue (UI-E07-T1-02) | `screenshots/settings-laptop.png`, `screenshots/settings-phone.png` |
| Settings, reset confirmation | OK | OK | `screenshots/settings-confirm-laptop.png`, `screenshots/settings-confirm-phone.png` |
| Lesson not found | OK | OK | `screenshots/lesson-nope-laptop.png`, `screenshots/lesson-nope-phone.png` |

Page scroll width equals the viewport width at both sizes (1280 and 393), so there is no horizontal scrolling.

### Screenshots

- `comms/E07/turn-01/screenshots/home-laptop.png`
- `comms/E07/turn-01/screenshots/home-phone.png`
- `comms/E07/turn-01/screenshots/home-progress-laptop.png`
- `comms/E07/turn-01/screenshots/home-progress-phone.png`
- `comms/E07/turn-01/screenshots/home-smallrange-laptop.png`
- `comms/E07/turn-01/screenshots/home-smallrange-phone.png`
- `comms/E07/turn-01/screenshots/lesson-nope-laptop.png`
- `comms/E07/turn-01/screenshots/lesson-nope-phone.png`
- `comms/E07/turn-01/screenshots/settings-confirm-laptop.png`
- `comms/E07/turn-01/screenshots/settings-confirm-phone.png`
- `comms/E07/turn-01/screenshots/settings-laptop.png`
- `comms/E07/turn-01/screenshots/settings-phone.png`

## E08 — Stage 2 scales, tighter tolerances, latency calibration

Approved after turn 2, 2026-11-15. Review: `comms/E08/turn-02/ui-review.md`.

### Not verified by the UI reviewer

- Real-microphone calibration, audible clicks, and review-script steps 2–7.
- Dark mode.
- A real iPhone.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Calibrate, count-in | OK | OK | `screenshots/cal-count-phone.png`, `screenshots/cal-count-laptop.png` |
| Calibrate, measured clicks | OK | OK | `screenshots/cal-click-phone.png`, `screenshots/cal-click-laptop.png` |
| Calibrate, result (Save / Retry) | OK | OK | `screenshots/cal-result-phone.png`, `screenshots/cal-result-laptop.png` |
| Calibrate, after Stop | OK | OK | `screenshots/cal-stopped-phone.png`, `screenshots/cal-stopped-laptop.png` |
| Settings, timing slider | OK | OK | `screenshots/settings-phone.png`, `screenshots/settings-laptop.png` |

### Screenshots

- `comms/E08/turn-02/screenshots/cal-click-laptop.png`
- `comms/E08/turn-02/screenshots/cal-click-phone.png`
- `comms/E08/turn-02/screenshots/cal-count-laptop.png`
- `comms/E08/turn-02/screenshots/cal-count-phone.png`
- `comms/E08/turn-02/screenshots/cal-result-laptop.png`
- `comms/E08/turn-02/screenshots/cal-result-phone.png`
- `comms/E08/turn-02/screenshots/cal-stopped-laptop.png`
- `comms/E08/turn-02/screenshots/cal-stopped-phone.png`
- `comms/E08/turn-02/screenshots/settings-laptop.png`
- `comms/E08/turn-02/screenshots/settings-phone.png`

## E09 — Stage 3 songs with lyrics

Approved after turn 2, 2026-11-15. Review: `comms/E09/turn-02/ui-review.md`.

### Not verified by the UI reviewer

- Listening to the melodies and the audible 4-click lead-in.
- Lyrics advancing in time with sound.
- The real iPhone fit, only approximated at 393×852 in Chromium.
- Real microphone singing. Only the simulated singer was used.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Twinkle I do playing | OK | OK | `screenshots/laptop-s3-04-ido-playing.png`, `screenshots/phone-s3-04-ido-playing.png` |
| We do, Line 2 | OK | OK | `screenshots/laptop-s3-04-wedo-line2.png`, `screenshots/phone-s3-04-wedo-line2.png` |
| You do running | OK (page 16 px taller than window) | OK (page 18 px taller than window) | `screenshots/laptop-s3-04-youdo-running.png`, `screenshots/phone-s3-04-youdo-running.png` |
| Results with misses (sim flat40) | OK | OK | `screenshots/laptop-results-flat40.png`, `screenshots/phone-results-flat40.png` |

Scripts: `ui-scripts/flow.mjs`, `ui-scripts/miss.mjs`.

### Screenshots

- `comms/E09/turn-02/screenshots/laptop-home.png`
- `comms/E09/turn-02/screenshots/laptop-results-flat40.png`
- `comms/E09/turn-02/screenshots/laptop-s3-01-intro.png`
- `comms/E09/turn-02/screenshots/laptop-s3-04-ido-done.png`
- `comms/E09/turn-02/screenshots/laptop-s3-04-ido-playing.png`
- `comms/E09/turn-02/screenshots/laptop-s3-04-ido-ready.png`
- `comms/E09/turn-02/screenshots/laptop-s3-04-intro.png`
- `comms/E09/turn-02/screenshots/laptop-s3-04-wedo-done.png`
- `comms/E09/turn-02/screenshots/laptop-s3-04-wedo-line2.png`
- `comms/E09/turn-02/screenshots/laptop-s3-04-wedo-running.png`
- `comms/E09/turn-02/screenshots/laptop-s3-04-youdo-late.png`
- `comms/E09/turn-02/screenshots/laptop-s3-04-youdo-ready.png`
- `comms/E09/turn-02/screenshots/laptop-s3-04-youdo-running.png`
- `comms/E09/turn-02/screenshots/laptop-s3-05-intro.png`
- `comms/E09/turn-02/screenshots/phone-home.png`
- `comms/E09/turn-02/screenshots/phone-results-flat40.png`
- `comms/E09/turn-02/screenshots/phone-s3-01-intro.png`
- `comms/E09/turn-02/screenshots/phone-s3-04-ido-done.png`
- `comms/E09/turn-02/screenshots/phone-s3-04-ido-playing.png`
- `comms/E09/turn-02/screenshots/phone-s3-04-ido-ready.png`
- `comms/E09/turn-02/screenshots/phone-s3-04-intro.png`
- `comms/E09/turn-02/screenshots/phone-s3-04-wedo-done.png`
- `comms/E09/turn-02/screenshots/phone-s3-04-wedo-line2.png`
- `comms/E09/turn-02/screenshots/phone-s3-04-wedo-running.png`
- `comms/E09/turn-02/screenshots/phone-s3-04-youdo-late.png`
- `comms/E09/turn-02/screenshots/phone-s3-04-youdo-ready.png`
- `comms/E09/turn-02/screenshots/phone-s3-04-youdo-running.png`
- `comms/E09/turn-02/screenshots/phone-s3-05-intro.png`

## E10 — PWA install, hosting, export/import

Approved after turn 1, 2026-11-16. Review: `comms/E10/turn-01/ui-review.md`.

### Not verified by the UI reviewer

The following steps need an iPhone or hosted URL, so they are left for the owner:
- Review-script steps 1–3: hosted HTTPS URL, Add to Home Screen, full-screen standalone launch and the icon, offline launch in Airplane Mode.
- Step 4: the AirDrop/share sheet. Only the download path was exercised, and it showed "Export downloaded."
- Step 5: importing on the phone, and checking that the phone's calibration is unchanged. I confirmed the on-screen messages only.
- Steps 6–7: the "Paused — tap to restart" message after locking mid-lesson, and the screen wake lock during a song.
- The "Update ready — reload" banner, which did not appear.
- Safe-area insets on a notched phone.
- Dark mode on Settings.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Settings (default) | OK | OK | `screenshots/settings-laptop.png`, `screenshots/settings-phone.png` |
| Export done | OK | OK | `screenshots/export-done-laptop.png`, `screenshots/export-done-phone.png` |
| Import invalid file | OK | OK | `screenshots/import-invalid-laptop.png`, `screenshots/import-invalid-phone.png` |
| Import summary (Replace / Merge / Cancel) | OK | Issue | `screenshots/import-summary-laptop.png`, `screenshots/import-summary-phone.png` |
| Import merged | OK | OK | `screenshots/import-merged-laptop.png`, `screenshots/import-merged-phone.png` |
| Home (unchanged) | OK | OK | `screenshots/home-laptop.png`, `screenshots/home-phone.png` |

The script is `ui-scripts/import.mjs`. It uses a fresh browser profile, so the summary and merged screenshots start from an empty device.

### Screenshots

- `comms/E10/turn-01/screenshots/export-done-laptop.png`
- `comms/E10/turn-01/screenshots/export-done-phone.png`
- `comms/E10/turn-01/screenshots/home-laptop.png`
- `comms/E10/turn-01/screenshots/home-phone.png`
- `comms/E10/turn-01/screenshots/import-invalid-laptop.png`
- `comms/E10/turn-01/screenshots/import-invalid-phone.png`
- `comms/E10/turn-01/screenshots/import-merged-laptop.png`
- `comms/E10/turn-01/screenshots/import-merged-phone.png`
- `comms/E10/turn-01/screenshots/import-summary-laptop.png`
- `comms/E10/turn-01/screenshots/import-summary-phone.png`
- `comms/E10/turn-01/screenshots/settings-laptop.png`
- `comms/E10/turn-01/screenshots/settings-phone.png`

## E11 — MIDI import

Approved after turn 1, 2026-11-16. Review: `comms/E11/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Preview audio (needs speakers).
- Running an imported lesson by hand. I did not do this; the e2e test covers it.
- A real nursery-rhyme `.mid` file; I used the generated fixtures only.
- iPhone Safari, including the file picker.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Import, empty | OK | OK | `screenshots/laptop-2-import-empty.png`, `screenshots/phone-2-import-empty.png` |
| Import, two tracks, chord warning | OK | OK | `screenshots/laptop-7-chords-selected.png`, `screenshots/phone-7-chords-selected.png` |
| Import, melody selected, fits | OK | OK | `screenshots/laptop-8-melody-narrow-range.png`, `screenshots/phone-8-melody-narrow-range.png` |
| Import, melody selected, does not fit | OK | OK | `screenshots/phone-9-nofit-import.png` |
| Import, dark mode | OK | OK | `screenshots/phone-dark-8-melody-narrow-range.png` |
| Home, My songs and import link | OK | OK | `screenshots/laptop-5-home-mysongs.png`, `screenshots/phone-5-home-mysongs.png` |
| Home, imported lesson that does not fit | OK | OK | `screenshots/phone-10-nofit-home.png` |
| Home, delete confirmation | OK | OK | `screenshots/laptop-6-delete-confirm.png`, `screenshots/phone-6-delete-confirm.png` |

### Screenshots

- `comms/E11/turn-01/screenshots/laptop-1-home.png`
- `comms/E11/turn-01/screenshots/laptop-2-import-empty.png`
- `comms/E11/turn-01/screenshots/laptop-3-two-tracks.png`
- `comms/E11/turn-01/screenshots/laptop-4-selected.png`
- `comms/E11/turn-01/screenshots/laptop-5-home-mysongs.png`
- `comms/E11/turn-01/screenshots/laptop-6-delete-confirm.png`
- `comms/E11/turn-01/screenshots/laptop-7-chords-selected.png`
- `comms/E11/turn-01/screenshots/laptop-8-melody-narrow-range.png`
- `comms/E11/turn-01/screenshots/phone-1-home.png`
- `comms/E11/turn-01/screenshots/phone-10-nofit-home.png`
- `comms/E11/turn-01/screenshots/phone-2-import-empty.png`
- `comms/E11/turn-01/screenshots/phone-3-two-tracks.png`
- `comms/E11/turn-01/screenshots/phone-4-selected.png`
- `comms/E11/turn-01/screenshots/phone-5-home-mysongs.png`
- `comms/E11/turn-01/screenshots/phone-6-delete-confirm.png`
- `comms/E11/turn-01/screenshots/phone-7-chords-selected.png`
- `comms/E11/turn-01/screenshots/phone-8-melody-narrow-range.png`
- `comms/E11/turn-01/screenshots/phone-9-nofit-import.png`
- `comms/E11/turn-01/screenshots/phone-dark-1-home.png`
- `comms/E11/turn-01/screenshots/phone-dark-2-import-empty.png`
- `comms/E11/turn-01/screenshots/phone-dark-3-two-tracks.png`
- `comms/E11/turn-01/screenshots/phone-dark-4-selected.png`
- `comms/E11/turn-01/screenshots/phone-dark-5-home-mysongs.png`
- `comms/E11/turn-01/screenshots/phone-dark-6-delete-confirm.png`
- `comms/E11/turn-01/screenshots/phone-dark-7-chords-selected.png`
- `comms/E11/turn-01/screenshots/phone-dark-8-melody-narrow-range.png`

## E12 — Capacitor iOS wrapper

Approved after turn 3, 2026-11-16. Review: `comms/E12/turn-03/ui-review.md`.

### Not verified by the UI reviewer

These need an iPhone, Xcode and a real microphone, so they remain for the owner:

- Install via `docs/ios-build.md`, the single mic prompt, and no prompt on relaunch.
- Tuner, range test, lesson and song with wired headphones.
- Calibration compared with the PWA.
- Phone call or Siri interruption, then the paused message and recovery.
- Share-sheet export and file-picker import.
- Portrait lock, and the icon and launch screen on the device.
- The `xcodebuild` Simulator build, which the coder could not run.
- The placeholder bundle id `com.example.trainmetosing`, which the owner must replace.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| No visible change this turn | n/a | n/a | `comms/E12/turn-01/screenshots/` (unchanged) |

### Screenshots

None.

## E13 — Hardening and polish: audio recovery, run-screen layout, UI leftovers

Approved after turn 1, 2026-11-16. Review: `comms/E13/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Review script steps 1–3 with real headphones, Bluetooth or sleep/wake. I only used the `suspendAudio` and `loseMic` test hooks.
- The range-test failure screens (step 1) and the Calibrate recovery screen.
- Step 6 by ear. I did see an orange sung key on the piano for a flat note with `sim=flat40`.
- Step 8, dark mode (UR-27) on every screen.
- Step 9, the Import progress prompt (boxed, Merge primary, Replace danger and warning). It needs a file picked.
- Step 10: whether Settings lists only "Open the tuner" in a production build. The dev server shows dev links by design.
- The 393×660 window.
- Everything that needs a real iPhone.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Lesson You do, running (s1-05) | OK | OK | `screenshots/l-youdo-run-laptop.png`, `screenshots/l-youdo-run-phone.png` |
| Lesson You do, running, flat sung note (s3-01) | OK | OK | `screenshots/l-flat-youdo-phone.png`, `screenshots/l-flat-youdo-laptop.png` |
| Sound stopped mid-run | OK | OK | `screenshots/l-stalled-phone.png`, `screenshots/l-stalled-laptop.png` |
| Microphone lost, Reconnect microphone | OK | OK | `screenshots/l-miclost-phone.png`, `screenshots/l-miclost-laptop.png` |
| Results (fail) | OK | OK | `screenshots/results-flat40-phone.png`, `screenshots/results-flat40-laptop.png` |
| Home | OK | OK | `screenshots/home-phone.png`, `screenshots/home-laptop.png` |
| Settings | OK | OK | `screenshots/settings-phone.png`, `screenshots/settings-laptop.png` |
| Range test (find) | OK | OK | `screenshots/range-find-phone.png`, `screenshots/range-find-laptop.png` |
| Import MIDI (start) | OK | OK | `screenshots/import-phone.png`, `screenshots/import-laptop.png` |

### Screenshots

- `comms/E13/turn-01/screenshots/calibrate-laptop.png`
- `comms/E13/turn-01/screenshots/calibrate-phone.png`
- `comms/E13/turn-01/screenshots/home-laptop.png`
- `comms/E13/turn-01/screenshots/home-phone.png`
- `comms/E13/turn-01/screenshots/import-laptop.png`
- `comms/E13/turn-01/screenshots/import-phone.png`
- `comms/E13/turn-01/screenshots/l-flat-youdo-laptop.png`
- `comms/E13/turn-01/screenshots/l-flat-youdo-phone.png`
- `comms/E13/turn-01/screenshots/l-ido-idle-laptop.png`
- `comms/E13/turn-01/screenshots/l-ido-idle-phone.png`
- `comms/E13/turn-01/screenshots/l-ido-run-laptop.png`
- `comms/E13/turn-01/screenshots/l-ido-run-phone.png`
- `comms/E13/turn-01/screenshots/l-intro-laptop.png`
- `comms/E13/turn-01/screenshots/l-intro-phone.png`
- `comms/E13/turn-01/screenshots/l-miclost-laptop.png`
- `comms/E13/turn-01/screenshots/l-miclost-phone.png`
- `comms/E13/turn-01/screenshots/l-stalled-laptop.png`
- `comms/E13/turn-01/screenshots/l-stalled-phone.png`
- `comms/E13/turn-01/screenshots/l-wedo-done-laptop.png`
- `comms/E13/turn-01/screenshots/l-wedo-done-phone.png`
- `comms/E13/turn-01/screenshots/l-wedo-idle-laptop.png`
- `comms/E13/turn-01/screenshots/l-wedo-idle-phone.png`
- `comms/E13/turn-01/screenshots/l-wedo-run-laptop.png`
- `comms/E13/turn-01/screenshots/l-wedo-run-phone.png`
- `comms/E13/turn-01/screenshots/l-youdo-run-laptop.png`
- `comms/E13/turn-01/screenshots/l-youdo-run-phone.png`
- `comms/E13/turn-01/screenshots/probe-s301.png`
- `comms/E13/turn-01/screenshots/range-find-laptop.png`
- `comms/E13/turn-01/screenshots/range-find-phone.png`
- `comms/E13/turn-01/screenshots/range-laptop.png`
- `comms/E13/turn-01/screenshots/range-phone.png`
- `comms/E13/turn-01/screenshots/results-flat40-laptop.png`
- `comms/E13/turn-01/screenshots/results-flat40-phone.png`
- `comms/E13/turn-01/screenshots/results-perfect-laptop.png`
- `comms/E13/turn-01/screenshots/results-perfect-phone.png`
- `comms/E13/turn-01/screenshots/settings-laptop.png`
- `comms/E13/turn-01/screenshots/settings-phone.png`

## E14 — Beginner path: new Stage 1, feedback levels, echo yourself

Approved after turn 2, 2026-11-18. Review: `comms/E14/turn-02/ui-review.md`.

### Not verified by the UI reviewer

- Echo with a real recording and playback.
- Hearing the target tone and the count-in clicks.
- Sliding on purpose, and the "you slid" message (needs a real voice).
- Whether the starting note changes between attempts.
- Stage 2 and 3 lessons.
- Everything on a real iPhone.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Prove start | OK | OK | `screenshots/b04-prove-start-laptop.png`, `b04-prove-start-phone.png` |
| Prove run | OK | OK | `screenshots/b04-prove-run-laptop.png`, `b04-prove-run-phone.png` |
| Prove results | OK | OK | `screenshots/b04-prove-results-laptop.png`, `b04-prove-results-phone.png` |
| Other Stage 1 screens (re-captured, unchanged) | OK | OK | `screenshots/` |

The sideways-scroll check passed on every screen at phone size.

### Screenshots

- `comms/E14/turn-02/screenshots/b04-ido-done-laptop.png`
- `comms/E14/turn-02/screenshots/b04-ido-done-phone.png`
- `comms/E14/turn-02/screenshots/b04-ido-laptop.png`
- `comms/E14/turn-02/screenshots/b04-ido-phone-dark.png`
- `comms/E14/turn-02/screenshots/b04-ido-phone.png`
- `comms/E14/turn-02/screenshots/b04-intro-laptop.png`
- `comms/E14/turn-02/screenshots/b04-intro-phone.png`
- `comms/E14/turn-02/screenshots/b04-learn-results-laptop.png`
- `comms/E14/turn-02/screenshots/b04-learn-results-phone.png`
- `comms/E14/turn-02/screenshots/b04-learn-run-laptop.png`
- `comms/E14/turn-02/screenshots/b04-learn-run-phone.png`
- `comms/E14/turn-02/screenshots/b04-practise-results-laptop.png`
- `comms/E14/turn-02/screenshots/b04-practise-results-phone.png`
- `comms/E14/turn-02/screenshots/b04-practise-run-laptop.png`
- `comms/E14/turn-02/screenshots/b04-practise-run-phone.png`
- `comms/E14/turn-02/screenshots/b04-practise-start-laptop.png`
- `comms/E14/turn-02/screenshots/b04-practise-start-phone.png`
- `comms/E14/turn-02/screenshots/b04-prove-results-laptop.png`
- `comms/E14/turn-02/screenshots/b04-prove-results-phone.png`
- `comms/E14/turn-02/screenshots/b04-prove-run-laptop.png`
- `comms/E14/turn-02/screenshots/b04-prove-run-phone.png`
- `comms/E14/turn-02/screenshots/b04-prove-start-laptop.png`
- `comms/E14/turn-02/screenshots/b04-prove-start-phone.png`
- `comms/E14/turn-02/screenshots/b04-wedo-done-laptop.png`
- `comms/E14/turn-02/screenshots/b04-wedo-done-phone.png`
- `comms/E14/turn-02/screenshots/b04-wedo-laptop.png`
- `comms/E14/turn-02/screenshots/b04-wedo-phone.png`
- `comms/E14/turn-02/screenshots/b04-youdo-learn-laptop.png`
- `comms/E14/turn-02/screenshots/b04-youdo-learn-phone.png`
- `comms/E14/turn-02/screenshots/home-laptop.png`
- `comms/E14/turn-02/screenshots/home-phone-dark.png`
- `comms/E14/turn-02/screenshots/home-phone.png`
- `comms/E14/turn-02/screenshots/match-intro-laptop.png`
- `comms/E14/turn-02/screenshots/match-intro-phone-dark.png`
- `comms/E14/turn-02/screenshots/match-intro-phone.png`
- `comms/E14/turn-02/screenshots/match-results-laptop.png`
- `comms/E14/turn-02/screenshots/match-results-phone.png`
- `comms/E14/turn-02/screenshots/match-run-laptop.png`
- `comms/E14/turn-02/screenshots/match-run-phone.png`
- `comms/E14/turn-02/screenshots/match3-intro-laptop.png`
- `comms/E14/turn-02/screenshots/match3-intro-phone.png`
- `comms/E14/turn-02/screenshots/match3-silent-results-laptop.png`
- `comms/E14/turn-02/screenshots/match3-silent-results-phone.png`

## E15 — Daily practice: session, spaced mastery, review, onset coaching

Approved after turn 3, 2026-11-18. Review: `comms/E15/turn-03/ui-review.md`.

### Not verified by the UI reviewer

- Audio of the glides and the lead-in clicks.
- The real microphone and the iPhone itself.
- New-pattern, review and results states, export and import, dark mode.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Warm-up running | OK | OK (fits 852 px) | `screenshots/laptop-glide-run.png`, `screenshots/phone-glide-run.png` |

### Screenshots

- `comms/E15/turn-03/screenshots/laptop-glide-run.png`
- `comms/E15/turn-03/screenshots/phone-glide-run.png`

## E16 — iPhone app with progress saved as a file

Approved after turn 1, 2026-11-23. Review: `comms/E16/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Review script steps 1–8: the Xcode build, device install, Files app listing, `backups` folder, quit and reopen, re-install over the top, web Export and app Import, replacing the file with an older backup, and the E12 checks all need an iPhone.
- The wording "Saved on this iPhone in Files › On My iPhone…" appears in the browser because the dev stand-in uses it; on the device, check that it matches what the Files app shows.
- Dark mode was not captured.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Settings, before first save ("Not saved to the file yet in this session.") | OK | OK | `screenshots/settings-filestore-memory-laptop.png`, `screenshots/settings-filestore-memory-phone.png` |
| Settings, after a change ("Last saved: 8:29 PM") | OK | OK | `screenshots/saved-laptop.png`, `screenshots/saved-phone.png` |
| Home, unreadable-file notice with OK button | OK | OK | `screenshots/unreadable-laptop.png`, `screenshots/unreadable-phone.png` |

Seen with `?filestore=memory`, the dev-only stand-in for the native file.

### Screenshots

- `comms/E16/turn-01/screenshots/-filestore-memory-laptop.png`
- `comms/E16/turn-01/screenshots/-filestore-memory-phone.png`
- `comms/E16/turn-01/screenshots/saved-laptop.png`
- `comms/E16/turn-01/screenshots/saved-phone.png`
- `comms/E16/turn-01/screenshots/settings-filestore-memory-laptop.png`
- `comms/E16/turn-01/screenshots/settings-filestore-memory-phone.png`
- `comms/E16/turn-01/screenshots/unreadable-laptop.png`
- `comms/E16/turn-01/screenshots/unreadable-phone.png`

## E17 — Practice insights: activity, weekly goal and a performance dashboard

Approved after turn 1, 2026-11-23. Review: `comms/E17/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- A real microphone and speakers.
- Review-script steps 5 and 6 with real use over days. I covered them with seeded histories and `?today=`.
- Step 7 (export then import) and step 8 (`progress.json` on the iPhone).

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Home, empty and goal met | OK | OK (header buttons stack, see 03) | `screenshots/home-empty-*.png`, `home-goal-*.png`, `home-after-perfect-*.png` |
| Progress, empty | Issue (02) | Issue (02) | `screenshots/progress-empty-*.png` |
| Progress, 4 weeks of data (patterns, improvements, trend) | OK | OK | `screenshots/progress-four-*.png` |
| Progress, 4 weeks, dark | OK | OK | `screenshots/progress-four-dark-*.png` |
| Progress, goal met and streak | OK | OK | `screenshots/progress-goal-*.png` |
| Progress, 5 days (7-day window) | OK | OK | `screenshots/progress-five-*.png` |
| Progress after a real run (Today card, Best runs, "New this week") | OK | Issue (01) | `screenshots/progress-after-perfect-*.png` |
| Results with "Focus next", positive (perfect) and flat40 | OK | OK | `screenshots/results-perfect-*.png`, `results-flat40-*.png` |

The phone flat40 results did capture (`screenshots/results-flat40-phone-full.png`): "Landing flat" with the cents, the tip and the link, and no overflow. `fail-flat40-phone.png` is blank because my script's later navigation ran after I had stopped the server. It is not an app problem.

### Screenshots

- `comms/E17/turn-01/screenshots/fail-flat40-phone.png`
- `comms/E17/turn-01/screenshots/home-after-flat40-laptop.png`
- `comms/E17/turn-01/screenshots/home-after-perfect-laptop.png`
- `comms/E17/turn-01/screenshots/home-after-perfect-phone.png`
- `comms/E17/turn-01/screenshots/home-empty-laptop.png`
- `comms/E17/turn-01/screenshots/home-empty-phone.png`
- `comms/E17/turn-01/screenshots/home-goal-laptop.png`
- `comms/E17/turn-01/screenshots/home-goal-phone.png`
- `comms/E17/turn-01/screenshots/progress-after-flat40-laptop.png`
- `comms/E17/turn-01/screenshots/progress-after-perfect-laptop.png`
- `comms/E17/turn-01/screenshots/progress-after-perfect-phone.png`
- `comms/E17/turn-01/screenshots/progress-empty-laptop.png`
- `comms/E17/turn-01/screenshots/progress-empty-phone.png`
- `comms/E17/turn-01/screenshots/progress-five-laptop.png`
- `comms/E17/turn-01/screenshots/progress-five-phone.png`
- `comms/E17/turn-01/screenshots/progress-four-dark-laptop.png`
- `comms/E17/turn-01/screenshots/progress-four-dark-phone.png`
- `comms/E17/turn-01/screenshots/progress-four-laptop.png`
- `comms/E17/turn-01/screenshots/progress-four-phone.png`
- `comms/E17/turn-01/screenshots/progress-goal-laptop.png`
- `comms/E17/turn-01/screenshots/progress-goal-phone.png`
- `comms/E17/turn-01/screenshots/results-flat40-laptop-full.png`
- `comms/E17/turn-01/screenshots/results-flat40-laptop.png`
- `comms/E17/turn-01/screenshots/results-flat40-phone-full.png`
- `comms/E17/turn-01/screenshots/results-flat40-phone.png`
- `comms/E17/turn-01/screenshots/results-perfect-laptop-full.png`
- `comms/E17/turn-01/screenshots/results-perfect-laptop.png`
- `comms/E17/turn-01/screenshots/results-perfect-phone-full.png`
- `comms/E17/turn-01/screenshots/results-perfect-phone.png`

## E18 — Just for fun: a singing competition

Approved after turn 1, 2026-11-29. Review: `comms/E18/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- **Review script step 1:** walked through with simulated singers (5 competitors, key C). I did not try another key by eye.
- **Step 2:** hearing do–re–mi and the count-in clicks, singing into a real microphone, and whether the dot responds well to a real voice.
- **Step 3:** whether a real person singing an octave lower scores well. Only the simulated lower singer was seen. Also whether "‹ Lessons", Stop and the note names are comfortable to use and read while passing a real phone.
- **Step 4:** whether scores and ranking feel fair for real voices. A leaderboard with 20 scored rows was not captured; my 20-row capture has all singers skipped.
- **Step 5:** "Play again" was used and started again at singer 1. I did not recheck by eye that the week ring and progress are unchanged, or that the setup is cleared after leaving with scores. The coder reports automated tests for both; I did not run them.
- **iPhone:** real Safari or the installed app, including the keyboard covering name fields, the key picker, safe areas, the microphone permission prompt, interruptions from a call or app switch, and the swipe-back gesture with the leave question. Phone captures come from a desktop browser at phone size. The lost-microphone and stopped-sound states were triggered by test hooks.

### Screens reviewed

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

### Screenshots

- `comms/E18/turn-01/screenshots/laptop-01-home-dark.png`
- `comms/E18/turn-01/screenshots/laptop-01-home.png`
- `comms/E18/turn-01/screenshots/laptop-02-home-card-dark.png`
- `comms/E18/turn-01/screenshots/laptop-02-home-card.png`
- `comms/E18/turn-01/screenshots/laptop-03-setup-default-dark.png`
- `comms/E18/turn-01/screenshots/laptop-03-setup-default.png`
- `comms/E18/turn-01/screenshots/laptop-04-setup-five-dark.png`
- `comms/E18/turn-01/screenshots/laptop-04-setup-five.png`
- `comms/E18/turn-01/screenshots/laptop-05-handoff-dark.png`
- `comms/E18/turn-01/screenshots/laptop-05-handoff.png`
- `comms/E18/turn-01/screenshots/laptop-06-listen-dark.png`
- `comms/E18/turn-01/screenshots/laptop-06-listen.png`
- `comms/E18/turn-01/screenshots/laptop-07-sing-countin-dark.png`
- `comms/E18/turn-01/screenshots/laptop-07-sing-countin.png`
- `comms/E18/turn-01/screenshots/laptop-08-sing-perfect-dark.png`
- `comms/E18/turn-01/screenshots/laptop-08-sing-perfect.png`
- `comms/E18/turn-01/screenshots/laptop-09-result-100-dark.png`
- `comms/E18/turn-01/screenshots/laptop-09-result-100.png`
- `comms/E18/turn-01/screenshots/laptop-10-handoff-2-dark.png`
- `comms/E18/turn-01/screenshots/laptop-10-handoff-2.png`
- `comms/E18/turn-01/screenshots/laptop-11-sing-flat-dark.png`
- `comms/E18/turn-01/screenshots/laptop-11-sing-flat.png`
- `comms/E18/turn-01/screenshots/laptop-12-result-flat-dark.png`
- `comms/E18/turn-01/screenshots/laptop-12-result-flat.png`
- `comms/E18/turn-01/screenshots/laptop-13-leave-dialog-dark.png`
- `comms/E18/turn-01/screenshots/laptop-13-leave-dialog.png`
- `comms/E18/turn-01/screenshots/laptop-14-sing-octavedown-longname-dark.png`
- `comms/E18/turn-01/screenshots/laptop-14-sing-octavedown-longname.png`
- `comms/E18/turn-01/screenshots/laptop-15-result-longname-dark.png`
- `comms/E18/turn-01/screenshots/laptop-15-result-longname.png`
- `comms/E18/turn-01/screenshots/laptop-16-silent-retry-dark.png`
- `comms/E18/turn-01/screenshots/laptop-16-silent-retry.png`
- `comms/E18/turn-01/screenshots/laptop-17-result-0-dark.png`
- `comms/E18/turn-01/screenshots/laptop-17-result-0.png`
- `comms/E18/turn-01/screenshots/laptop-18-sing-sharp-dark.png`
- `comms/E18/turn-01/screenshots/laptop-18-sing-sharp.png`
- `comms/E18/turn-01/screenshots/laptop-19-result-sharp-dark.png`
- `comms/E18/turn-01/screenshots/laptop-19-result-sharp.png`
- `comms/E18/turn-01/screenshots/laptop-20-leaderboard-dark.png`
- `comms/E18/turn-01/screenshots/laptop-20-leaderboard.png`
- `comms/E18/turn-01/screenshots/laptop-21-leaderboard-full-dark.png`
- `comms/E18/turn-01/screenshots/laptop-21-leaderboard-full.png`
- `comms/E18/turn-01/screenshots/laptop-22-mic-lost-dark.png`
- `comms/E18/turn-01/screenshots/laptop-22-mic-lost.png`
- `comms/E18/turn-01/screenshots/laptop-23-sound-stopped-dark.png`
- `comms/E18/turn-01/screenshots/laptop-23-sound-stopped.png`
- `comms/E18/turn-01/screenshots/laptop-24-leaderboard-allskipped-dark.png`
- `comms/E18/turn-01/screenshots/laptop-24-leaderboard-allskipped.png`
- `comms/E18/turn-01/screenshots/laptop-25-setup-20-dark.png`
- `comms/E18/turn-01/screenshots/laptop-25-setup-20.png`
- `comms/E18/turn-01/screenshots/laptop-26-sing-wide-name-dark.png`
- `comms/E18/turn-01/screenshots/laptop-26-sing-wide-name.png`
- `comms/E18/turn-01/screenshots/laptop-27-handoff-wide-name-dark.png`
- `comms/E18/turn-01/screenshots/laptop-27-handoff-wide-name.png`
- `comms/E18/turn-01/screenshots/laptop-28-leaderboard-20-dark.png`
- `comms/E18/turn-01/screenshots/laptop-28-leaderboard-20.png`
- `comms/E18/turn-01/screenshots/laptop-31-mic-denied-dark.png`
- `comms/E18/turn-01/screenshots/laptop-31-mic-denied.png`
- `comms/E18/turn-01/screenshots/laptop-32-miccheck-from-setup.png`
- `comms/E18/turn-01/screenshots/laptop-33-setup-after-miccheck.png`
- `comms/E18/turn-01/screenshots/phone-01-home-dark.png`
- `comms/E18/turn-01/screenshots/phone-01-home.png`
- `comms/E18/turn-01/screenshots/phone-02-home-card-dark.png`
- `comms/E18/turn-01/screenshots/phone-02-home-card.png`
- `comms/E18/turn-01/screenshots/phone-03-setup-default-dark.png`
- `comms/E18/turn-01/screenshots/phone-03-setup-default.png`
- `comms/E18/turn-01/screenshots/phone-04-setup-five-dark.png`
- `comms/E18/turn-01/screenshots/phone-04-setup-five.png`
- `comms/E18/turn-01/screenshots/phone-05-handoff-dark.png`
- `comms/E18/turn-01/screenshots/phone-05-handoff.png`
- `comms/E18/turn-01/screenshots/phone-06-listen-dark.png`
- `comms/E18/turn-01/screenshots/phone-06-listen.png`
- `comms/E18/turn-01/screenshots/phone-07-sing-countin-dark.png`
- `comms/E18/turn-01/screenshots/phone-07-sing-countin.png`
- `comms/E18/turn-01/screenshots/phone-08-sing-perfect-dark.png`
- `comms/E18/turn-01/screenshots/phone-08-sing-perfect.png`
- `comms/E18/turn-01/screenshots/phone-09-result-100-dark.png`
- `comms/E18/turn-01/screenshots/phone-09-result-100.png`
- `comms/E18/turn-01/screenshots/phone-10-handoff-2-dark.png`
- `comms/E18/turn-01/screenshots/phone-10-handoff-2.png`
- `comms/E18/turn-01/screenshots/phone-11-sing-flat-dark.png`
- `comms/E18/turn-01/screenshots/phone-11-sing-flat.png`
- `comms/E18/turn-01/screenshots/phone-12-result-flat-dark.png`
- `comms/E18/turn-01/screenshots/phone-12-result-flat.png`
- `comms/E18/turn-01/screenshots/phone-13-leave-dialog-dark.png`
- `comms/E18/turn-01/screenshots/phone-13-leave-dialog.png`
- `comms/E18/turn-01/screenshots/phone-14-sing-octavedown-longname-dark.png`
- `comms/E18/turn-01/screenshots/phone-14-sing-octavedown-longname.png`
- `comms/E18/turn-01/screenshots/phone-15-result-longname-dark.png`
- `comms/E18/turn-01/screenshots/phone-15-result-longname.png`
- `comms/E18/turn-01/screenshots/phone-16-silent-retry-dark.png`
- `comms/E18/turn-01/screenshots/phone-16-silent-retry.png`
- `comms/E18/turn-01/screenshots/phone-17-result-0-dark.png`
- `comms/E18/turn-01/screenshots/phone-17-result-0.png`
- `comms/E18/turn-01/screenshots/phone-18-sing-sharp-dark.png`
- `comms/E18/turn-01/screenshots/phone-18-sing-sharp.png`
- `comms/E18/turn-01/screenshots/phone-19-result-sharp-dark.png`
- `comms/E18/turn-01/screenshots/phone-19-result-sharp.png`
- `comms/E18/turn-01/screenshots/phone-20-leaderboard-dark.png`
- `comms/E18/turn-01/screenshots/phone-20-leaderboard.png`
- `comms/E18/turn-01/screenshots/phone-21-leaderboard-full-dark.png`
- `comms/E18/turn-01/screenshots/phone-21-leaderboard-full.png`
- `comms/E18/turn-01/screenshots/phone-22-mic-lost-dark.png`
- `comms/E18/turn-01/screenshots/phone-22-mic-lost.png`
- `comms/E18/turn-01/screenshots/phone-23-sound-stopped-dark.png`
- `comms/E18/turn-01/screenshots/phone-23-sound-stopped.png`
- `comms/E18/turn-01/screenshots/phone-24-leaderboard-allskipped-dark.png`
- `comms/E18/turn-01/screenshots/phone-24-leaderboard-allskipped.png`
- `comms/E18/turn-01/screenshots/phone-25-setup-20-dark.png`
- `comms/E18/turn-01/screenshots/phone-25-setup-20.png`
- `comms/E18/turn-01/screenshots/phone-26-sing-wide-name-dark.png`
- `comms/E18/turn-01/screenshots/phone-26-sing-wide-name.png`
- `comms/E18/turn-01/screenshots/phone-27-handoff-wide-name-dark.png`
- `comms/E18/turn-01/screenshots/phone-27-handoff-wide-name.png`
- `comms/E18/turn-01/screenshots/phone-28-leaderboard-20-dark.png`
- `comms/E18/turn-01/screenshots/phone-28-leaderboard-20.png`
- `comms/E18/turn-01/screenshots/phone-29-sing-short-viewport-dark.png`
- `comms/E18/turn-01/screenshots/phone-29-sing-short-viewport.png`
- `comms/E18/turn-01/screenshots/phone-30-result-short-viewport-dark.png`
- `comms/E18/turn-01/screenshots/phone-30-result-short-viewport.png`
- `comms/E18/turn-01/screenshots/phone-31-mic-denied-dark.png`
- `comms/E18/turn-01/screenshots/phone-31-mic-denied.png`
- `comms/E18/turn-01/screenshots/phone-32-miccheck-from-setup.png`
- `comms/E18/turn-01/screenshots/phone-33-setup-after-miccheck.png`

## E19 — Polish: navigation, components, and a warm, consistent look

Approved after turn 4, 2026-12-08. Review: `comms/E19/turn-04/ui-review.md`.

### Not verified by the UI reviewer

- Review script steps 1, 2, 3 and 7 with a real microphone, headphones and an iPhone: nothing was heard or sung. The simulated singer was used.
- Real iPhone Safari: safe-area insets, toolbars and the actual window height were only emulated.
- The pass celebration and ring-fill motion, and reduced motion.
- Review script steps 4, 5 (reset dialog), 6 on every screen and 8, Today's practice, range setup, mic check, the competition and import were not recaptured this turn.
- Full end-to-end suite: by mistake it ran three times for this review. The last run, at about 21:51: 222 passed, 1 skipped, 0 failed (23.5 min). The first two overlapped: one passed with the same counts, the other had one failure, `stage1.spec.ts:252` "after a perfect Unit B run … (laptop)". That test passed in both other runs, so I take the failure to be caused by the load of two runs at once.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Do–re–mi results: 70 cents low, three semitones high | OK | OK | `screenshots/s1b04-flat70-laptop-results.png`, `screenshots/s1b04-flat70-phone-results.png`, `screenshots/s1b04-sharp300-phone-results.png` |
| Hot Cross Buns results: 70 cents low (phone in dark) | OK | OK | `screenshots/s301-flat70-laptop-results.png`, `screenshots/s301-flat70-phone-dark-results-full.png` |
| Chips with the longest wording, "About a semitone high (100 cents)" (text swapped in by my script to test the layout) | OK | OK | `screenshots/s301-flat70-laptop-longest-wording.png`, `screenshots/s301-flat70-phone-dark-longest-wording.png` |
| "Find one note" results: 70 cents low | OK | OK | `screenshots/match-flat70-laptop-results.png`, `screenshots/match-flat70-phone-results.png` |
| Do–re–mi, You do running | OK | OK | `screenshots/s1b04-flat70-laptop-youdo-running.png`, `screenshots/s1b04-flat70-phone-youdo-running.png` |
| Today, Lessons, Progress, Settings | OK | OK | `screenshots/tabs-phone-today.png`, `screenshots/tabs-phone-lessons.png`, `screenshots/tabs-laptop-dark-progress.png`, `screenshots/tabs-laptop-dark-settings.png` |

### Screenshots

- `comms/E19/turn-04/screenshots/match-flat70-laptop-results.png`
- `comms/E19/turn-04/screenshots/match-flat70-phone-results.png`
- `comms/E19/turn-04/screenshots/s1b04-flat70-laptop-results-full.png`
- `comms/E19/turn-04/screenshots/s1b04-flat70-laptop-results.png`
- `comms/E19/turn-04/screenshots/s1b04-flat70-laptop-youdo-running.png`
- `comms/E19/turn-04/screenshots/s1b04-flat70-phone-longest-wording.png`
- `comms/E19/turn-04/screenshots/s1b04-flat70-phone-results-full.png`
- `comms/E19/turn-04/screenshots/s1b04-flat70-phone-results.png`
- `comms/E19/turn-04/screenshots/s1b04-flat70-phone-youdo-running.png`
- `comms/E19/turn-04/screenshots/s1b04-sharp300-phone-results-full.png`
- `comms/E19/turn-04/screenshots/s1b04-sharp300-phone-results.png`
- `comms/E19/turn-04/screenshots/s301-flat70-laptop-longest-wording.png`
- `comms/E19/turn-04/screenshots/s301-flat70-laptop-results-full.png`
- `comms/E19/turn-04/screenshots/s301-flat70-laptop-results.png`
- `comms/E19/turn-04/screenshots/s301-flat70-phone-dark-longest-wording.png`
- `comms/E19/turn-04/screenshots/s301-flat70-phone-dark-results-full.png`
- `comms/E19/turn-04/screenshots/s301-flat70-phone-dark-results.png`
- `comms/E19/turn-04/screenshots/tabs-laptop-dark-lessons.png`
- `comms/E19/turn-04/screenshots/tabs-laptop-dark-progress.png`
- `comms/E19/turn-04/screenshots/tabs-laptop-dark-settings.png`
- `comms/E19/turn-04/screenshots/tabs-laptop-dark-today.png`
- `comms/E19/turn-04/screenshots/tabs-phone-lessons.png`
- `comms/E19/turn-04/screenshots/tabs-phone-progress.png`
- `comms/E19/turn-04/screenshots/tabs-phone-settings.png`
- `comms/E19/turn-04/screenshots/tabs-phone-today.png`

## S01 — Spike: local profiles

Approved after turn 1, 2026-11-16. Review: `comms/S01/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Review script steps 4–6 as a full run, meaning a real range test and passing a lesson. These need a microphone, and the Playwright e2e covers the same sequence. I only created profiles through the UI.
- Step 8, the `npm run build && npm run preview` view of the unavailable message. I did not run it.
- The non-blocking "Couldn't save to the profile file" notice. I could not trigger a save failure.
- Step 3, opening the JSON file in an editor.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Settings, no profile, empty list | OK | OK | `screenshots/settings-noprofile-laptop.png`, `screenshots/settings-noprofile-phone.png` |
| Settings, profile active, list of two | OK | OK | `screenshots/settings-active-laptop.png`, `screenshots/settings-active-phone.png` |
| Duplicate-name error | OK | OK | `screenshots/duplicate-laptop.png`, `screenshots/duplicate-phone.png` |
| Empty name error | OK | OK | `screenshots/emptyname-laptop.png`, `screenshots/emptyname-phone.png` |
| Start fresh goes to range setup | OK | OK | `screenshots/after-create-fresh-laptop.png`, `screenshots/after-create-fresh-phone.png` |
| Home with the profile link (Copy mode, range kept) | OK | OK | `screenshots/copy-home-laptop.png`, `screenshots/copy-home-phone.png` |
| Dark mode, Settings and Home | n/a | OK | `screenshots/settings-dark-phone.png`, `screenshots/copy-home-phone-dark.png` |

### Screenshots

- `comms/S01/turn-01/screenshots/after-create-fresh-laptop.png`
- `comms/S01/turn-01/screenshots/after-create-fresh-phone.png`
- `comms/S01/turn-01/screenshots/copy-home-laptop.png`
- `comms/S01/turn-01/screenshots/copy-home-phone-dark.png`
- `comms/S01/turn-01/screenshots/copy-home-phone.png`
- `comms/S01/turn-01/screenshots/duplicate-laptop.png`
- `comms/S01/turn-01/screenshots/duplicate-phone.png`
- `comms/S01/turn-01/screenshots/emptyname-laptop.png`
- `comms/S01/turn-01/screenshots/emptyname-phone.png`
- `comms/S01/turn-01/screenshots/home-dark-phone.png`
- `comms/S01/turn-01/screenshots/home-profile-laptop.png`
- `comms/S01/turn-01/screenshots/home-profile-phone.png`
- `comms/S01/turn-01/screenshots/settings-active-laptop.png`
- `comms/S01/turn-01/screenshots/settings-active-phone.png`
- `comms/S01/turn-01/screenshots/settings-dark-phone.png`
- `comms/S01/turn-01/screenshots/settings-filled-laptop.png`
- `comms/S01/turn-01/screenshots/settings-filled-phone.png`
- `comms/S01/turn-01/screenshots/settings-noprofile-laptop.png`
- `comms/S01/turn-01/screenshots/settings-noprofile-phone.png`

## S02 — Spike: scrolling pitch graph

Approved after turn 1, 2026-11-16. Review: `comms/S02/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Review-script steps 2, 3 and 5 with a real voice: going sharp or flat on purpose, the gap when you pause, and singing one note low. I used only `sim=perfect` and `sim=octaveDown`.
- Step 6: the Stage 3 song results scroll sideways inside the graph box. Not exercised.
- Reduced-motion behaviour.
- Real iPhone and sound. Whether the graph and the audio feel in sync can only be judged by ear.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| I do, count-in and running (black only) | OK | OK | `screenshots/laptop-perfect-1-ido-countin.png`, `screenshots/phone-perfect-2-ido-run.png` |
| We do (sim=perfect) | OK | OK | `screenshots/laptop-perfect-3-wedo.png`, `screenshots/phone-perfect-3-wedo.png` |
| You do running, on target | OK | OK | `screenshots/laptop-perfect-4-youdo.png`, `screenshots/phone-perfect-4-youdo.png` |
| You do, octave low (▼ marker at the now line) | OK | OK | `screenshots/laptop-octaveDown-4-youdo.png`, `screenshots/phone-octaveDown-4-youdo.png` |
| Results, passed (red lies on black) | OK | OK | `screenshots/laptop-perfect-5-results.png`, `screenshots/phone-perfect-5-results-full.png` |
| Results, octave error (red an octave below) | OK | OK | `screenshots/laptop-octaveDown-5-results-full.png`, `screenshots/phone-octaveDown-5-results.png` |

### Screenshots

- `comms/S02/turn-01/screenshots/laptop-octaveDown-1-ido-countin.png`
- `comms/S02/turn-01/screenshots/laptop-octaveDown-2-ido-run.png`
- `comms/S02/turn-01/screenshots/laptop-octaveDown-3-wedo.png`
- `comms/S02/turn-01/screenshots/laptop-octaveDown-4-youdo.png`
- `comms/S02/turn-01/screenshots/laptop-octaveDown-5-results-full.png`
- `comms/S02/turn-01/screenshots/laptop-octaveDown-5-results.png`
- `comms/S02/turn-01/screenshots/laptop-perfect-1-ido-countin.png`
- `comms/S02/turn-01/screenshots/laptop-perfect-2-ido-run.png`
- `comms/S02/turn-01/screenshots/laptop-perfect-3-wedo.png`
- `comms/S02/turn-01/screenshots/laptop-perfect-4-youdo.png`
- `comms/S02/turn-01/screenshots/laptop-perfect-5-results-full.png`
- `comms/S02/turn-01/screenshots/laptop-perfect-5-results.png`
- `comms/S02/turn-01/screenshots/phone-octaveDown-1-ido-countin.png`
- `comms/S02/turn-01/screenshots/phone-octaveDown-2-ido-run.png`
- `comms/S02/turn-01/screenshots/phone-octaveDown-3-wedo.png`
- `comms/S02/turn-01/screenshots/phone-octaveDown-4-youdo.png`
- `comms/S02/turn-01/screenshots/phone-octaveDown-5-results-full.png`
- `comms/S02/turn-01/screenshots/phone-octaveDown-5-results.png`
- `comms/S02/turn-01/screenshots/phone-perfect-1-ido-countin.png`
- `comms/S02/turn-01/screenshots/phone-perfect-2-ido-run.png`
- `comms/S02/turn-01/screenshots/phone-perfect-3-wedo.png`
- `comms/S02/turn-01/screenshots/phone-perfect-4-youdo.png`
- `comms/S02/turn-01/screenshots/phone-perfect-5-results-full.png`
- `comms/S02/turn-01/screenshots/phone-perfect-5-results.png`

## S03 — Spike: mic check

Approved after turn 1, 2026-11-18. Review: `comms/S03/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Review-script steps 1 to 7 need a real microphone, so none were run live. The simulator showed the "We can hear you." state only.
- The amber "Too quiet" and "No sound yet" states and the real mic-denied message were not captured.
- The mic-disconnected message (step 7) was not captured.
- The iPhone home-screen app with wired headphones was not tested.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Idle (light, dark) | OK | OK | `screenshots/idle-laptop.png`, `idle-phone.png`, `idle-*-dark.png` |
| Running, sim C4 (light, dark) | OK | OK | `screenshots/running-laptop.png`, `running-phone.png`, `running-*-dark.png` |
| Stopped, C4 still listed (light, dark) | OK | OK | `screenshots/stopped-phone-dark.png`, `stopped-laptop.png`, `stopped-phone.png` |
| Start error (no mic in headless browser) | OK | OK | `screenshots/error-phone.png` |
| Home with Mic check link | OK | OK | `screenshots/home-phone.png` |

### Screenshots

- `comms/S03/turn-01/screenshots/error-phone.png`
- `comms/S03/turn-01/screenshots/home-phone.png`
- `comms/S03/turn-01/screenshots/idle-laptop-dark.png`
- `comms/S03/turn-01/screenshots/idle-laptop.png`
- `comms/S03/turn-01/screenshots/idle-phone-dark.png`
- `comms/S03/turn-01/screenshots/idle-phone.png`
- `comms/S03/turn-01/screenshots/running-laptop-dark.png`
- `comms/S03/turn-01/screenshots/running-laptop.png`
- `comms/S03/turn-01/screenshots/running-phone-dark.png`
- `comms/S03/turn-01/screenshots/running-phone.png`
- `comms/S03/turn-01/screenshots/stopped-laptop-dark.png`
- `comms/S03/turn-01/screenshots/stopped-laptop.png`
- `comms/S03/turn-01/screenshots/stopped-phone-dark.png`
- `comms/S03/turn-01/screenshots/stopped-phone.png`

## S04 — Spike: narrower pitch axis on the graph

Approved after turn 1, 2026-11-18. Review: `comms/S04/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Singing with a real microphone: sharp by a small amount, and the octave-low step in the review script. I used the simulated singer only.
- Dark mode was not captured. S04 changes no colours.
- A phone screenshot with the live dashed line caught mid-note. The octaveDown live frame was captured before the first note, so only the results graph shows the dashed line.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| You do, live graph (octaveDown, flat40, perfect) | OK | OK | `screenshots/laptop-octaveDown-live.png`, `screenshots/phone-flat40-live.png`, `screenshots/*-perfect-live.png` |
| Results, passed (perfect, flat40) | OK | OK | `screenshots/laptop-perfect-results.png`, `screenshots/laptop-flat40-results.png`, `screenshots/phone-*-results.png` |
| Results, wrong octave (octaveDown) | OK | OK | `screenshots/phone-octaveDown-results.png`, `screenshots/laptop-octaveDown-results.png` |

### Screenshots

- `comms/S04/turn-01/screenshots/laptop-flat40-live.png`
- `comms/S04/turn-01/screenshots/laptop-flat40-results.png`
- `comms/S04/turn-01/screenshots/laptop-octaveDown-live.png`
- `comms/S04/turn-01/screenshots/laptop-octaveDown-results.png`
- `comms/S04/turn-01/screenshots/laptop-perfect-live.png`
- `comms/S04/turn-01/screenshots/laptop-perfect-results.png`
- `comms/S04/turn-01/screenshots/phone-flat40-live.png`
- `comms/S04/turn-01/screenshots/phone-flat40-results.png`
- `comms/S04/turn-01/screenshots/phone-octaveDown-live.png`
- `comms/S04/turn-01/screenshots/phone-octaveDown-results.png`
- `comms/S04/turn-01/screenshots/phone-perfect-live.png`
- `comms/S04/turn-01/screenshots/phone-perfect-results.png`

## S05 — Spike: open on Home, not the range test

Approved after turn 1, 2026-11-18. Review: `comms/S05/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Review script step 2 (loading a saved profile in Settings, then Home with range and progress). I did not click through it.
- Review script step 3 (completing the range test needs a microphone).
- Review script step 1 (reset in Settings) was checked only as a fresh load. I did not exercise the reset button.
- Real iPhone rendering. I used a 393×852 emulation.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Home, no range | OK | OK | `screenshots/home-laptop.png`, `screenshots/home-phone.png` |
| Lesson link, no range (redirects to Home) | OK | OK | `screenshots/lesson-x-laptop.png`, `screenshots/lesson-x-phone.png` |
| Home, no range, dark mode | OK | OK | `screenshots/dark/home-laptop-dark.png`, `screenshots/dark/home-phone-dark.png` |

### Screenshots

- `comms/S05/turn-01/screenshots/home-laptop.png`
- `comms/S05/turn-01/screenshots/home-phone.png`
- `comms/S05/turn-01/screenshots/lesson-x-laptop.png`
- `comms/S05/turn-01/screenshots/lesson-x-phone.png`

## S06 — Spike: ignore the piano leaking into the microphone

Approved after turn 2, 2026-11-18. Review: `comms/S06/turn-02/ui-review.md`.

### Not verified by the UI reviewer

Review script steps with real speakers and a microphone are left for the owner. These are whether the gate level suits the owner's laptop, whether quiet singing still counts, and the no-notice behaviour with headphones. I used only the simulator.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| We do running, sim=bleed | OK | OK | `screenshots/laptop-bleed-wedo-running.png`, `screenshots/iphone-bleed-wedo-running.png` |
| We do running, sim=perfect | OK | OK | `screenshots/laptop-perfect-wedo-running.png`, `screenshots/iphone-perfect-wedo-running.png` |
| We do finished, sim=bleed | OK | Minor | `screenshots/laptop-bleed-wedo-done.png`, `screenshots/iphone-bleed-wedo-done.png` |
| We do ready, sim=bleed (notice) | OK | OK | `screenshots/laptop-bleed-wedo-ready.png`, `screenshots/iphone-bleed-wedo-ready.png` |

### Screenshots

- `comms/S06/turn-02/screenshots/iphone-bleed-wedo-done.png`
- `comms/S06/turn-02/screenshots/iphone-bleed-wedo-ready.png`
- `comms/S06/turn-02/screenshots/iphone-bleed-wedo-running.png`
- `comms/S06/turn-02/screenshots/iphone-bleedSing-wedo-done.png`
- `comms/S06/turn-02/screenshots/iphone-bleedSing-wedo-ready.png`
- `comms/S06/turn-02/screenshots/iphone-bleedSing-wedo-running.png`
- `comms/S06/turn-02/screenshots/iphone-perfect-wedo-done.png`
- `comms/S06/turn-02/screenshots/iphone-perfect-wedo-ready.png`
- `comms/S06/turn-02/screenshots/iphone-perfect-wedo-running.png`
- `comms/S06/turn-02/screenshots/laptop-bleed-wedo-done.png`
- `comms/S06/turn-02/screenshots/laptop-bleed-wedo-ready.png`
- `comms/S06/turn-02/screenshots/laptop-bleed-wedo-running.png`
- `comms/S06/turn-02/screenshots/laptop-bleedSing-wedo-done.png`
- `comms/S06/turn-02/screenshots/laptop-bleedSing-wedo-ready.png`
- `comms/S06/turn-02/screenshots/laptop-bleedSing-wedo-running.png`
- `comms/S06/turn-02/screenshots/laptop-perfect-wedo-done.png`
- `comms/S06/turn-02/screenshots/laptop-perfect-wedo-ready.png`
- `comms/S06/turn-02/screenshots/laptop-perfect-wedo-running.png`

## S07 — Spike: clearer next step and a lighter look

Approved after turn 3, 2026-11-19. Review: `comms/S07/turn-03/ui-review.md`.

### Not verified by the UI reviewer

- Real microphone, piano sound and headphones.
- iPhone Safari rendering and tap comfort.
- Results screens in light and dark; not re-captured this turn.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Lesson header (s2-03, range 45–64, sim=perfect) | OK | OK | `screenshots/measure-393.png`, `screenshots/measure-360.png`, `screenshots/measure-1280.png` |

Turn-1 screens were not re-captured. Turn 3 touched only the header CSS.

### Screenshots

- `comms/S07/turn-03/screenshots/measure-1280.png`
- `comms/S07/turn-03/screenshots/measure-360.png`
- `comms/S07/turn-03/screenshots/measure-393.png`

## S08 — Spike: accuracy percentage and best score per lesson

Approved after turn 1, 2026-11-22. Review: `comms/S08/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Dark mode was not captured.
- Review-script step 5 (export and import on another browser) was not run.
- Real singing was not tested. I used the simulated singer, so "perfect" gave 99–100%, as the coder noted.
- Today's practice was not captured.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Lesson intro, no best | OK | OK | `screenshots/laptop-intro-nobest.png`, `screenshots/phone-intro-nobest.png` |
| Lesson intro, with best | OK | OK | `screenshots/laptop-intro-best.png`, `screenshots/phone-intro-best.png` |
| Results, first attempt (new best) | OK | OK | `screenshots/laptop-results-perfect.png`, `screenshots/phone-results-perfect.png` |
| Results, lower accuracy (Best: n%) | OK | OK | `screenshots/laptop-results-flat40.png`, `screenshots/phone-results-flat40.png` |
| Match lesson results | OK | OK | `screenshots/laptop-match-results.png`, `screenshots/phone-match-results.png` |
| Home statuses (seeded) | OK | OK | `screenshots/phone-home-status.png` (text: "✓ Passed · 91%", "◐ Learn · Best 74%", "◐ Learn · Started") |

### Screenshots

- `comms/S08/turn-01/screenshots/laptop-home.png`
- `comms/S08/turn-01/screenshots/laptop-intro-best.png`
- `comms/S08/turn-01/screenshots/laptop-intro-nobest.png`
- `comms/S08/turn-01/screenshots/laptop-match-intro.png`
- `comms/S08/turn-01/screenshots/laptop-match-results.png`
- `comms/S08/turn-01/screenshots/laptop-results-flat40.png`
- `comms/S08/turn-01/screenshots/laptop-results-perfect.png`
- `comms/S08/turn-01/screenshots/phone-home-status.png`
- `comms/S08/turn-01/screenshots/phone-home.png`
- `comms/S08/turn-01/screenshots/phone-intro-best.png`
- `comms/S08/turn-01/screenshots/phone-intro-nobest.png`
- `comms/S08/turn-01/screenshots/phone-match-intro.png`
- `comms/S08/turn-01/screenshots/phone-match-results.png`
- `comms/S08/turn-01/screenshots/phone-results-flat40.png`
- `comms/S08/turn-01/screenshots/phone-results-perfect.png`

## S09 — Spike: let pitch-finding notes run their full length, then report

Approved after turn 1, 2026-11-23. Review: `comms/S09/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Real microphone singing: the feel of staying on the note, and the cents text on real singing (steps 1–3 of the Review script).
- The countdown against real audio, and the piano playback.
- A real iPhone.
- Today's practice Pitch finding was not captured. It uses the same MatchRun component.
- Dark mode was not captured.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Find one note (s1a-02), intro | OK | OK | `screenshots/perfect-laptop-intro.png`, `screenshots/perfect-phone-intro.png` |
| Singing, matched early, countdown bar | OK | OK | `screenshots/perfect-laptop-singing.png`, `screenshots/perfect-phone-singing.png` |
| After a note, line under "Listen…" | OK | OK | `screenshots/perfect-laptop-afternote.png`, `screenshots/perfect-phone-afternote.png` |
| Results, sim=perfect | OK | OK | `screenshots/perfect-laptop-results.png`, `screenshots/perfect-phone-results.png` |
| Results, sim=flat40 | Issue (UI-S09-T1-01) | Issue (UI-S09-T1-01) | `screenshots/flat40-laptop-results.png`, `screenshots/flat40-phone-results.png` |

### Screenshots

- `comms/S09/turn-01/screenshots/flat40-laptop-afternote.png`
- `comms/S09/turn-01/screenshots/flat40-laptop-intro.png`
- `comms/S09/turn-01/screenshots/flat40-laptop-results.png`
- `comms/S09/turn-01/screenshots/flat40-laptop-singing.png`
- `comms/S09/turn-01/screenshots/flat40-phone-afternote.png`
- `comms/S09/turn-01/screenshots/flat40-phone-intro.png`
- `comms/S09/turn-01/screenshots/flat40-phone-results.png`
- `comms/S09/turn-01/screenshots/flat40-phone-singing.png`
- `comms/S09/turn-01/screenshots/perfect-laptop-afternote.png`
- `comms/S09/turn-01/screenshots/perfect-laptop-intro.png`
- `comms/S09/turn-01/screenshots/perfect-laptop-results.png`
- `comms/S09/turn-01/screenshots/perfect-laptop-singing.png`
- `comms/S09/turn-01/screenshots/perfect-phone-afternote.png`
- `comms/S09/turn-01/screenshots/perfect-phone-intro.png`
- `comms/S09/turn-01/screenshots/perfect-phone-results.png`
- `comms/S09/turn-01/screenshots/perfect-phone-singing.png`

## S10 — Spike: a note guide that shows whether you're above or below the note

Approved after turn 2, 2026-11-24. Review: `comms/S10/turn-02/ui-review.md`.

### Not verified by the UI reviewer

- Singing with a real microphone: review script steps 1–3 and 7, and readability at arm's length on an iPhone.
- The Practise fade-in and the dot easing (still frames only).
- Today's practice, Pitch finding, was not opened.
- `prefers-reduced-motion`.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Learn, We do, octave (`octaveDown`) | OK | OK | `screenshots/state-octaveDown-phone.png`, `learn-octaveDown-laptop.png` |
| Learn, We do, far (`sharp300`) | OK | OK | `screenshots/state-sharp300-phone.png`, `learn-sharp300-laptop.png` |
| Learn, on it and near | OK | OK | `learn-perfect-*.png`, `learn-flat70-*.png` |
| Practise results | OK | OK | `practise-results-laptop.png`, `practise-results-phone.png` |
| Practise rescue, Prove, Find one note | OK | OK | `practise-rescue-*.png`, `prove-*.png`, `match-*-*.png` |

No horizontal scroll was measured at either size. The Stop button is visible at 393×750.

### Screenshots

- `comms/S10/turn-02/screenshots/learn-flat70-laptop.png`
- `comms/S10/turn-02/screenshots/learn-flat70-phone.png`
- `comms/S10/turn-02/screenshots/learn-ido-laptop.png`
- `comms/S10/turn-02/screenshots/learn-ido-phone.png`
- `comms/S10/turn-02/screenshots/learn-octaveDown-laptop.png`
- `comms/S10/turn-02/screenshots/learn-octaveDown-phone.png`
- `comms/S10/turn-02/screenshots/learn-perfect-laptop.png`
- `comms/S10/turn-02/screenshots/learn-perfect-phone.png`
- `comms/S10/turn-02/screenshots/learn-sharp300-laptop-dark.png`
- `comms/S10/turn-02/screenshots/learn-sharp300-laptop.png`
- `comms/S10/turn-02/screenshots/learn-sharp300-phone-dark.png`
- `comms/S10/turn-02/screenshots/learn-sharp300-phone.png`
- `comms/S10/turn-02/screenshots/match-perfect-laptop.png`
- `comms/S10/turn-02/screenshots/match-perfect-phone.png`
- `comms/S10/turn-02/screenshots/match-sharp300-laptop.png`
- `comms/S10/turn-02/screenshots/match-sharp300-phone.png`
- `comms/S10/turn-02/screenshots/practise-rescue-laptop.png`
- `comms/S10/turn-02/screenshots/practise-rescue-phone.png`
- `comms/S10/turn-02/screenshots/practise-results-laptop.png`
- `comms/S10/turn-02/screenshots/practise-results-phone.png`
- `comms/S10/turn-02/screenshots/prove-laptop.png`
- `comms/S10/turn-02/screenshots/prove-phone.png`
- `comms/S10/turn-02/screenshots/state-octaveDown-phone.png`
- `comms/S10/turn-02/screenshots/state-sharp300-phone.png`

## S11 — Spike: hear the whole pattern, earn the solo, and a faster guide

Approved after turn 1, 2026-11-26. Review: `comms/S11/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Sound: the piano actually playing sol then mi, the 1-beat silence, and the audible count-in.
- Sliding your voice: the dot following with no lag, and "go up / come down" flipping with no pause.
- Seeing a small miss and a big miss at different heights in the laptop guide. The guide is at least 90 px tall on the laptop, but I did not drive it with a real voice.
- "Hear it again" replaying without starting a run. I saw the button but did not press it.
- The second Learn pass showing "Practise is unlocked", and a Practise visit starting at We do. I did not run these.
- Dark mode and the iPhone device itself.
- My script's "Your turn" capture matched the heading text, so I have no clean screenshot of the "Your turn" status.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| We do result after a miss (`sim=weDoMiss`), gate line | Issue (buttons below the fold) | OK | `screenshots/laptop-weDoMiss-01-wedo-result.png`, `screenshots/phone-weDoMiss-01-wedo-result.png` |
| You do idle, with "Hear it again" | OK | OK | `screenshots/laptop-perfect-02-youdo-idle.png`, `screenshots/phone-perfect-02-youdo-idle.png` |
| You do during the call ("Listen…") | OK | OK | `screenshots/laptop-perfect-03-call.png`, `screenshots/phone-perfect-03-call.png` |
| Results after the first Learn pass | OK | OK | `screenshots/laptop-perfect-05-results.png`, `screenshots/phone-perfect-05-results.png` |

### Screenshots

- `comms/S11/turn-01/screenshots/laptop-05-results-full.png`
- `comms/S11/turn-01/screenshots/laptop-perfect-00-intro.png`
- `comms/S11/turn-01/screenshots/laptop-perfect-01-wedo-result.png`
- `comms/S11/turn-01/screenshots/laptop-perfect-02-youdo-idle.png`
- `comms/S11/turn-01/screenshots/laptop-perfect-03-call.png`
- `comms/S11/turn-01/screenshots/laptop-perfect-04-yourturn.png`
- `comms/S11/turn-01/screenshots/laptop-perfect-05-results.png`
- `comms/S11/turn-01/screenshots/laptop-weDoMiss-00-intro.png`
- `comms/S11/turn-01/screenshots/laptop-weDoMiss-01-wedo-result.png`
- `comms/S11/turn-01/screenshots/phone-05-results-full.png`
- `comms/S11/turn-01/screenshots/phone-perfect-00-intro.png`
- `comms/S11/turn-01/screenshots/phone-perfect-01-wedo-result.png`
- `comms/S11/turn-01/screenshots/phone-perfect-02-youdo-idle.png`
- `comms/S11/turn-01/screenshots/phone-perfect-03-call.png`
- `comms/S11/turn-01/screenshots/phone-perfect-04-yourturn.png`
- `comms/S11/turn-01/screenshots/phone-perfect-05-results.png`
- `comms/S11/turn-01/screenshots/phone-weDoMiss-00-intro.png`
- `comms/S11/turn-01/screenshots/phone-weDoMiss-01-wedo-result.png`

## S12 — Spike: a retry keeps the key, and a Practise retry shows the guide

Approved after turn 1, 2026-12-02. Review: `comms/S12/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Real microphone and speakers: the sound and sung dot with a human voice (the simulated singer was used).
- Real iPhone behaviour (Playwright at 393×852 only).
- Dark mode and the pass-then-new-key step were not screenshotted. The coder's e2e spec covers the new key after a pass.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Practise You do, first attempt (no guide) | OK | OK | `screenshots/practise-laptop-1-before.png`, `practise-phone-1-before.png` |
| Practise fail results ("Try again (same key)") | OK | OK | `practise-*-2-fail-results.png` |
| Practise retry ready (retry-help line) | OK | Issue (non-blocking) | `practise-*-3-retry-ready.png`, `practise-phone-3b-retry-help-scrolled.png` |
| Practise retry, singing (guide on) | Issue (non-blocking) | Issue (non-blocking) | `practise-*-4-retry-singing.png` |
| Practise retry results (guide-helped line) | OK | OK | `practise-*-5-retry-results.png` |
| Prove fail, retry ready, singing, results | OK | OK | `prove-*-2..5-*.png` |

### Screenshots

- `comms/S12/turn-01/screenshots/practise-laptop-1-before.png`
- `comms/S12/turn-01/screenshots/practise-laptop-2-fail-results.png`
- `comms/S12/turn-01/screenshots/practise-laptop-3-retry-ready.png`
- `comms/S12/turn-01/screenshots/practise-laptop-4-retry-singing.png`
- `comms/S12/turn-01/screenshots/practise-laptop-5-retry-results.png`
- `comms/S12/turn-01/screenshots/practise-phone-1-before.png`
- `comms/S12/turn-01/screenshots/practise-phone-2-fail-results.png`
- `comms/S12/turn-01/screenshots/practise-phone-3-retry-ready.png`
- `comms/S12/turn-01/screenshots/practise-phone-3b-retry-help-scrolled.png`
- `comms/S12/turn-01/screenshots/practise-phone-4-retry-singing.png`
- `comms/S12/turn-01/screenshots/practise-phone-5-retry-results.png`
- `comms/S12/turn-01/screenshots/prove-laptop-1-before.png`
- `comms/S12/turn-01/screenshots/prove-laptop-2-fail-results.png`
- `comms/S12/turn-01/screenshots/prove-laptop-3-retry-ready.png`
- `comms/S12/turn-01/screenshots/prove-laptop-4-retry-singing.png`
- `comms/S12/turn-01/screenshots/prove-laptop-5-retry-results.png`
- `comms/S12/turn-01/screenshots/prove-phone-1-before.png`
- `comms/S12/turn-01/screenshots/prove-phone-2-fail-results.png`
- `comms/S12/turn-01/screenshots/prove-phone-3-retry-ready.png`
- `comms/S12/turn-01/screenshots/prove-phone-4-retry-singing.png`
- `comms/S12/turn-01/screenshots/prove-phone-5-retry-results.png`

## S13 — Spike: each singer picks their octave in Just for fun

Approved after turn 1, 2026-12-08. Review: `comms/S13/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- **Sound (review script steps 2 and 3):** whether the preview and the turn are audible and recognisably low, middle and high on your headphones, and whether the count-in clicks are heard.
- **Real voice (steps 3 and 4):** singing in Low and Middle with a real microphone.
- **Real iPhone:** the Playwright WebKit browser is not installed here, so the iPhone screenshots come from Chromium at iPhone size. Check in Safari that a tap on an octave makes sound, including with the ring/silent switch as you normally leave it.
- **Key G#, High:** the coder reports that the top note is close to the highest pitch the app can detect, so a singer well sharp on it is not heard. I did not test this with a voice.
- **Leaving without a score:** with no dialog, whether the preview audibly stops on going back to Today.

### Screens reviewed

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

### Screenshots

- `comms/S13/turn-01/screenshots/iphone-01-setup.png`
- `comms/S13/turn-01/screenshots/iphone-02-handoff-default.png`
- `comms/S13/turn-01/screenshots/iphone-03-handoff-low.png`
- `comms/S13/turn-01/screenshots/iphone-04-handoff-high.png`
- `comms/S13/turn-01/screenshots/iphone-05-low-listen.png`
- `comms/S13/turn-01/screenshots/iphone-06-low-sing.png`
- `comms/S13/turn-01/screenshots/iphone-07-low-result.png`
- `comms/S13/turn-01/screenshots/iphone-08-singer2-handoff.png`
- `comms/S13/turn-01/screenshots/iphone-09-high-sing.png`
- `comms/S13/turn-01/screenshots/iphone-10-after-stop.png`
- `comms/S13/turn-01/screenshots/iphone-11-leave-dialog.png`
- `comms/S13/turn-01/screenshots/iphone-12-after-stay.png`
- `comms/S13/turn-01/screenshots/iphone-13-leaderboard.png`
- `comms/S13/turn-01/screenshots/iphone-14-play-again.png`
- `comms/S13/turn-01/screenshots/iphone-15-key-a-longname.png`
- `comms/S13/turn-01/screenshots/iphone-15-key-gsharp-longname.png`
- `comms/S13/turn-01/screenshots/iphone-16-dark-handoff-low.png`
- `comms/S13/turn-01/screenshots/iphone-17-dark-keyboard-focus.png`
- `comms/S13/turn-01/screenshots/iphone-18-silent.png`
- `comms/S13/turn-01/screenshots/iphone-19-dev-ui.png`
- `comms/S13/turn-01/screenshots/iphone-20-narrow-handoff.png`
- `comms/S13/turn-01/screenshots/iphone-20-safari-handoff.png`
- `comms/S13/turn-01/screenshots/iphone-21-narrow-sing.png`
- `comms/S13/turn-01/screenshots/iphone-21-safari-sing.png`
- `comms/S13/turn-01/screenshots/laptop-01-setup.png`
- `comms/S13/turn-01/screenshots/laptop-02-handoff-default.png`
- `comms/S13/turn-01/screenshots/laptop-03-handoff-low.png`
- `comms/S13/turn-01/screenshots/laptop-04-handoff-high.png`
- `comms/S13/turn-01/screenshots/laptop-05-low-listen.png`
- `comms/S13/turn-01/screenshots/laptop-06-low-sing.png`
- `comms/S13/turn-01/screenshots/laptop-07-low-result.png`
- `comms/S13/turn-01/screenshots/laptop-08-singer2-handoff.png`
- `comms/S13/turn-01/screenshots/laptop-09-high-sing.png`
- `comms/S13/turn-01/screenshots/laptop-10-after-stop.png`
- `comms/S13/turn-01/screenshots/laptop-11-leave-dialog.png`
- `comms/S13/turn-01/screenshots/laptop-12-after-stay.png`
- `comms/S13/turn-01/screenshots/laptop-13-leaderboard.png`
- `comms/S13/turn-01/screenshots/laptop-14-play-again.png`
- `comms/S13/turn-01/screenshots/laptop-15-key-a-longname.png`
- `comms/S13/turn-01/screenshots/laptop-15-key-gsharp-longname.png`
- `comms/S13/turn-01/screenshots/laptop-16-dark-handoff-low.png`
- `comms/S13/turn-01/screenshots/laptop-17-dark-keyboard-focus.png`
- `comms/S13/turn-01/screenshots/laptop-18-silent.png`
- `comms/S13/turn-01/screenshots/laptop-19-dev-ui.png`

## S14 — Spike: Just for fun shows the same visualizations as the trainings

Approved after turn 2, 2026-12-13. Review: `comms/S14/turn-02/ui-review.md`.

### Not verified by the UI reviewer

- Review script steps 1–4 with real sound and a real voice. I ran them with the simulated singer and a fake audio output. That the piano and clicks are heard, and that the graph stays in time with them, is for the owner.
- Whether the still graph during Listen, followed by the switch to scrolling at the count-in, reads clearly in motion. Screenshots and position samples cannot settle this. If the owner wants it to scroll with the piano, as a lesson's I do does, that belongs in `OWNER-NOTES.md`.
- A real iPhone: Safari toolbars, safe areas, performance of the scrolling graph, and legibility at arm's length.
- Reduced-motion mode.
- Stop, lost microphone and paused-sound states.

### Screens reviewed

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

### Screenshots

- `comms/S14/turn-02/screenshots/laptop-handoff-dark.png`
- `comms/S14/turn-02/screenshots/laptop-handoff.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-1-listen-dark.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-1-listen.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-2-countin-dark.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-2-countin.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-3-sing-early-dark.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-3-sing-early.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-4-sing-late-dark.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-4-sing-late.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-5-result-dark.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-5-result-full-dark.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-5-result-full.png`
- `comms/S14/turn-02/screenshots/laptop-high-octavedown-5-result.png`
- `comms/S14/turn-02/screenshots/laptop-leaderboard.png`
- `comms/S14/turn-02/screenshots/laptop-listen-late-c.png`
- `comms/S14/turn-02/screenshots/laptop-listen-late-cs.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-1-listen-dark.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-1-listen.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-2-countin-dark.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-2-countin.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-3-sing-early-dark.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-3-sing-early.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-4-sing-late-dark.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-4-sing-late.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-5-result-dark.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-5-result-full-dark.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-5-result-full.png`
- `comms/S14/turn-02/screenshots/laptop-perfect-5-result.png`
- `comms/S14/turn-02/screenshots/laptop-ref-lesson-youdo.png`
- `comms/S14/turn-02/screenshots/laptop-result-axis-c.png`
- `comms/S14/turn-02/screenshots/laptop-result-axis-cs.png`
- `comms/S14/turn-02/screenshots/laptop-setup.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-1-listen-dark.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-1-listen.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-2-countin-dark.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-2-countin.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-3-sing-early-dark.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-3-sing-early.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-4-sing-late-dark.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-4-sing-late.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-5-result-dark.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-5-result-full-dark.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-5-result-full.png`
- `comms/S14/turn-02/screenshots/laptop-sharp300-5-result.png`
- `comms/S14/turn-02/screenshots/laptop-silent-card-dark.png`
- `comms/S14/turn-02/screenshots/laptop-silent-card.png`
- `comms/S14/turn-02/screenshots/laptop-solo-result.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-1-listen-dark.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-1-listen.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-2-countin-dark.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-2-countin.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-3-sing-early-dark.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-3-sing-early.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-4-sing-late-dark.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-4-sing-late.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-5-result-dark.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-5-result-full-dark.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-5-result-full.png`
- `comms/S14/turn-02/screenshots/laptop-wobble-longname-5-result.png`
- `comms/S14/turn-02/screenshots/phone-handoff-dark.png`
- `comms/S14/turn-02/screenshots/phone-handoff.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-1-listen-dark.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-1-listen.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-2-countin-dark.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-2-countin.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-3-sing-early-dark.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-3-sing-early.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-4-sing-late-dark.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-4-sing-late.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-5-result-dark.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-5-result-full-dark.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-5-result-full.png`
- `comms/S14/turn-02/screenshots/phone-high-octavedown-5-result.png`
- `comms/S14/turn-02/screenshots/phone-leaderboard.png`
- `comms/S14/turn-02/screenshots/phone-listen-late-c.png`
- `comms/S14/turn-02/screenshots/phone-listen-late-cs.png`
- `comms/S14/turn-02/screenshots/phone-perfect-1-listen-dark.png`
- `comms/S14/turn-02/screenshots/phone-perfect-1-listen.png`
- `comms/S14/turn-02/screenshots/phone-perfect-2-countin-dark.png`
- `comms/S14/turn-02/screenshots/phone-perfect-2-countin.png`
- `comms/S14/turn-02/screenshots/phone-perfect-3-sing-early-dark.png`
- `comms/S14/turn-02/screenshots/phone-perfect-3-sing-early.png`
- `comms/S14/turn-02/screenshots/phone-perfect-4-sing-late-dark.png`
- `comms/S14/turn-02/screenshots/phone-perfect-4-sing-late.png`
- `comms/S14/turn-02/screenshots/phone-perfect-5-result-dark.png`
- `comms/S14/turn-02/screenshots/phone-perfect-5-result-full-dark.png`
- `comms/S14/turn-02/screenshots/phone-perfect-5-result-full.png`
- `comms/S14/turn-02/screenshots/phone-perfect-5-result.png`
- `comms/S14/turn-02/screenshots/phone-ref-lesson-youdo.png`
- `comms/S14/turn-02/screenshots/phone-result-axis-c.png`
- `comms/S14/turn-02/screenshots/phone-result-axis-cs.png`
- `comms/S14/turn-02/screenshots/phone-setup.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-1-listen-dark.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-1-listen.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-2-countin-dark.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-2-countin.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-3-sing-early-dark.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-3-sing-early.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-4-sing-late-dark.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-4-sing-late.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-5-result-dark.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-5-result-full-dark.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-5-result-full.png`
- `comms/S14/turn-02/screenshots/phone-sharp300-5-result.png`
- `comms/S14/turn-02/screenshots/phone-silent-card-dark.png`
- `comms/S14/turn-02/screenshots/phone-silent-card.png`
- `comms/S14/turn-02/screenshots/phone-solo-result.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-1-listen-dark.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-1-listen.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-2-countin-dark.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-2-countin.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-3-sing-early-dark.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-3-sing-early.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-4-sing-late-dark.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-4-sing-late.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-5-result-dark.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-5-result-full-dark.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-5-result-full.png`
- `comms/S14/turn-02/screenshots/phone-wobble-longname-5-result.png`
- `comms/S14/turn-02/screenshots/short-handoff.png`
- `comms/S14/turn-02/screenshots/short-high-octavedown-1-listen.png`
- `comms/S14/turn-02/screenshots/short-high-octavedown-2-countin.png`
- `comms/S14/turn-02/screenshots/short-high-octavedown-3-sing-early.png`
- `comms/S14/turn-02/screenshots/short-high-octavedown-4-sing-late.png`
- `comms/S14/turn-02/screenshots/short-high-octavedown-5-result-full.png`
- `comms/S14/turn-02/screenshots/short-high-octavedown-5-result.png`
- `comms/S14/turn-02/screenshots/short-leaderboard.png`
- `comms/S14/turn-02/screenshots/short-perfect-1-listen.png`
- `comms/S14/turn-02/screenshots/short-perfect-2-countin.png`
- `comms/S14/turn-02/screenshots/short-perfect-3-sing-early.png`
- `comms/S14/turn-02/screenshots/short-perfect-4-sing-late.png`
- `comms/S14/turn-02/screenshots/short-perfect-5-result-full.png`
- `comms/S14/turn-02/screenshots/short-perfect-5-result.png`
- `comms/S14/turn-02/screenshots/short-setup.png`
- `comms/S14/turn-02/screenshots/short-sharp300-1-listen.png`
- `comms/S14/turn-02/screenshots/short-sharp300-2-countin.png`
- `comms/S14/turn-02/screenshots/short-sharp300-3-sing-early.png`
- `comms/S14/turn-02/screenshots/short-sharp300-4-sing-late.png`
- `comms/S14/turn-02/screenshots/short-sharp300-5-result-full.png`
- `comms/S14/turn-02/screenshots/short-sharp300-5-result.png`
- `comms/S14/turn-02/screenshots/short-silent-card.png`
- `comms/S14/turn-02/screenshots/short-solo-result.png`
- `comms/S14/turn-02/screenshots/short-wobble-longname-1-listen.png`
- `comms/S14/turn-02/screenshots/short-wobble-longname-2-countin.png`
- `comms/S14/turn-02/screenshots/short-wobble-longname-3-sing-early.png`
- `comms/S14/turn-02/screenshots/short-wobble-longname-4-sing-late.png`
- `comms/S14/turn-02/screenshots/short-wobble-longname-5-result-full.png`
- `comms/S14/turn-02/screenshots/short-wobble-longname-5-result.png`

## S15 — Spike: a "Happy Birthday" training

Approved after turn 1, 2026-12-18. Review: `comms/S15/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Listening to the tune in I do, including the jump on line 3 ("dear") and the high start of line 4. I could not hear it. The Line 3 chips read C#3 C#3 C#4 A#3 F#3 F3 D#3, which matches the catalog data.
- Singing the whole song in You do with a real microphone and checking that misses are grouped by line. I did not capture the You do results screen.
- The audible beat count. Three beat dots are shown, but I did not hear the clicks. The lead-in is four clicks by the architecture file.
- Dark mode and a real iPhone.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Lessons overview, Stage 3 "0 of 6" | OK | OK | `screenshots/lessons-laptop.png`, `screenshots/lessons-phone.png` |
| Stage 3 list, Happy Birthday last | OK | OK | `screenshots/songs-list-laptop.png`, `screenshots/songs-list-phone.png` |
| Lesson intro | OK | OK | `screenshots/lesson-s3-06-laptop.png`, `screenshots/lesson-s3-06-phone.png` |
| I do, playing | OK | OK | `screenshots/ido-mid-laptop.png`, `screenshots/ido-mid-phone.png` |
| We do, Line 3 selected, then lead-in | OK | OK | `screenshots/wedo-line3-phone.png`, `screenshots/wedo-lead-phone.png`, `screenshots/wedo-line3-laptop.png`, `screenshots/wedo-lead-laptop.png` |

### Screenshots

- `comms/S15/turn-01/screenshots/ido-laptop.png`
- `comms/S15/turn-01/screenshots/ido-mid-laptop.png`
- `comms/S15/turn-01/screenshots/ido-mid-phone.png`
- `comms/S15/turn-01/screenshots/ido-phone.png`
- `comms/S15/turn-01/screenshots/lesson-s3-06-laptop.png`
- `comms/S15/turn-01/screenshots/lesson-s3-06-phone.png`
- `comms/S15/turn-01/screenshots/lessons-laptop.png`
- `comms/S15/turn-01/screenshots/lessons-phone.png`
- `comms/S15/turn-01/screenshots/songs-list-laptop.png`
- `comms/S15/turn-01/screenshots/songs-list-phone.png`
- `comms/S15/turn-01/screenshots/wedo-lead-laptop.png`
- `comms/S15/turn-01/screenshots/wedo-lead-phone.png`
- `comms/S15/turn-01/screenshots/wedo-line3-laptop.png`
- `comms/S15/turn-01/screenshots/wedo-line3-phone.png`

## S16 — Spike: the three most popular holiday singalongs

Approved after turn 1, 2026-12-18. Review: `comms/S16/turn-01/ui-review.md`.

### Not verified by the UI reviewer

- Whether each tune is recognisable (review script step 2). It needs speakers, so it is left to the owner. The coder lists Deck the Halls' "fa la la" line as the least certain.
- Silent Night's beat indicator counting to three while playing. I saw three dots, not the count.
- We do and You do on these songs, and the pass result, which I did not click through. The Playwright test covers passing `s3-07` with `?sim=perfect`.
- Singing with a real microphone.

### Screens reviewed

| Screen / state | Laptop | iPhone | Screenshot files |
|----------------|--------|--------|------------------|
| Lessons, Stage 3 collapsed ("0 of 9") | OK | OK | `screenshots/lessons-laptop.png`, `screenshots/lessons-iphone.png` |
| Lessons, Stage 3 expanded (nine songs) | OK | OK | `screenshots/songs-laptop.png`, `screenshots/songs-iphone.png` |
| Jingle Bells, Silent Night, Deck the Halls: I do | OK | OK | `screenshots/s3-07-ido-laptop.png` to `screenshots/s3-09-ido-iphone.png` |

### Screenshots

- `comms/S16/turn-01/screenshots/lessons-iphone.png`
- `comms/S16/turn-01/screenshots/lessons-laptop.png`
- `comms/S16/turn-01/screenshots/s3-07-ido-iphone.png`
- `comms/S16/turn-01/screenshots/s3-07-ido-laptop.png`
- `comms/S16/turn-01/screenshots/s3-07-iphone.png`
- `comms/S16/turn-01/screenshots/s3-07-laptop.png`
- `comms/S16/turn-01/screenshots/s3-08-ido-iphone.png`
- `comms/S16/turn-01/screenshots/s3-08-ido-laptop.png`
- `comms/S16/turn-01/screenshots/s3-08-iphone.png`
- `comms/S16/turn-01/screenshots/s3-08-laptop.png`
- `comms/S16/turn-01/screenshots/s3-09-ido-iphone.png`
- `comms/S16/turn-01/screenshots/s3-09-ido-laptop.png`
- `comms/S16/turn-01/screenshots/s3-09-iphone.png`
- `comms/S16/turn-01/screenshots/s3-09-laptop.png`
- `comms/S16/turn-01/screenshots/songs-iphone.png`
- `comms/S16/turn-01/screenshots/songs-laptop.png`
