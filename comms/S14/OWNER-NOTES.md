# S14 — Owner Notes

## 2026-12-13: the end-to-end failures and the test setup

- The Mac's power log (`pmset -g log`) shows it slept repeatedly after the lid was closed. `caffeinate -i` does not block that. This is the likely cause of the stalled playback in the blocked run. The lid is now open; do not treat that blocker as open.
- The S14 code is already committed on this branch. Do not rebuild it. What is owed is a passing `npm run test:e2e`.
- The earlier triage ran while the lid was closed, so its "no audio output" diagnosis may be wrong. Remove the `launchOptions` line (`--disable-audio-output`) from `playwright.config.ts` and run the full suite without it. If it passes, keep it removed and correct `docs/epic-notes/S14.md`. If audio-timed tests fail without it, restore the line and say so in the report.
- Run long test runs in batches that each finish within one tool call, or wait for the background run to finish before ending your turn. Do not end the turn with tests still running.
