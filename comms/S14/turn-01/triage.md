# S14 — Turn 1 — Triage

**Verdict:** RESOLVED

## Summary

The coder said headless Chromium on this Mac gets no working audio output, so `npm run test:e2e` cannot pass. The evidence agrees: the failures are in specs across the app, `attempt.spec.ts` still fails when run alone, and the coder's full run with a fake audio output gave 228 passed, 1 skipped. No owner decision is needed, because the test setup can stop depending on the machine's sound device.

## Blocker

From `comms/S14/turn-01/coder.md`: "headless Chromium on this Mac gets no working audio output, so every test that depends on the audio clock fails." The coder did not identify the cause. It offered two options: restore the sound output, or pass `--disable-audio-output` to Chromium in the Playwright config.

## Evidence

- `checks.md`: lint pass, unit tests pass (814), build pass. `npm run test:e2e` failed by timing out at 60.8 min, with load 3.6 on 10 cores before the run.
- `checks.md` says "End-to-end failures: None". This is not a pass. The run was stopped by the time limit, so no failures were summarised and no spec file was re-run alone. `.driver-logs/S14/turn-01-check-e2e.log` holds 143 numbered failures out of 229 tests, mostly test timeouts and missing elements waiting on playback.
- `npx playwright test tests/e2e/attempt.spec.ts --reporter=line`, run by triage alone: 2 failed. `sim=perfect passes` got "Fail". `sim=octaveDown` got "No sound detected" for its first row.
- `git diff --stat main`: under `src/` and `tests/`, S14 changes only `competition.ts`, `CompetitionRun.tsx`, their tests and `tests/e2e/competition.spec.ts`. It does not touch `attempt.spec.ts`.
- `comms/S14/turn-01/e2e-fakeaudio.log`: 1 skipped, 228 passed (24.0 min). This is the coder's run with `--disable-audio-output`.
- The coder reports a probe with no app code: `AudioContext.currentTime` advanced 0.005 s in 2 s normally and 2.005 s with the flag. Triage did not repeat the probe (the command needed approval).
- `playwright.config.ts:10-11` sets no `launchOptions`, so the tests use whatever audio device the machine has.

## Classification

- No working audio output for headless Chromium, so audio-timed end-to-end tests fail: **Environment**. An unrelated spec fails alone, and the coder's run with a fake output passed everything.
- The end-to-end suite depends on the machine's sound device: **Defect** in the test setup (`playwright.config.ts`). It is not a defect in S14's code. The tests simulate the singer and do not check audible sound.

## Resolution

1. In `playwright.config.ts`, give Chromium a fake audio output. Add it to the top-level `use`:

   ```ts
   use: {
     baseURL: E2E_URL,
     ignoreHTTPSErrors: true,
     // A fake audio output: the audio clock runs even when this machine's sound device does not.
     launchOptions: { args: ['--disable-audio-output'] },
   },
   ```

   Apply it unconditionally, not behind an environment variable, because the driver and reviewers run plain `npm run test:e2e`.
2. Change no test, assertion, timeout or app source to work around these failures.
3. Re-check with the official `npm run test:e2e`, not a temporary config. It takes about 24 minutes, longer than one 10-minute tool call, so run it in the background or in batches of spec files that together cover all of `tests/e2e/`. Expect 228 passed, 1 skipped. Also run `npm run lint`, `npm test` and `npm run build`.
4. Treat any test that still fails with the flag as a real failure. Re-run its spec file alone and fix it if it fails again.
5. In `docs/epic-notes/S14.md`, record the config change and why. Say that end-to-end tests no longer exercise the real sound device, so audible playback is checked by hand with the epic's review script.
6. In `coder.md`, report the change under "Assumptions and deviations" so the reviewers see it.

For the owner, no action is required to continue. This Mac's sound output may still be broken for headless Chromium, so check it if `npm run dev` is also silent. To undo the test setup change, remove the `launchOptions` line.
