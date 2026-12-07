# E19 — Needs Owner Input

**Stopped after turn:** 3
**Reason:** The PII and security scan blocked the commit "E19 turn 3: reviews and index"

## Decision needed

PII home-path: comms/E19/turn-03/ui-scripts/e2e.log:242 (/Users/…)
PII home-path: comms/E19/turn-03/ui-scripts/e2e.log:262 (/Users/…)
PII home-path: comms/E19/turn-03/ui-scripts/e2e.log:282 (/Users/…)
PII home-path: comms/E19/turn-03/ui-scripts/e2e.log:302 (/Users/…)

How to fix:
- Remove the value. Use an environment variable for a secret, and example.com addresses or 555-01xx numbers in tests.
- A real PII false positive: add `scan-allow: <reason>` to that line (not for secrets).
- A secret false positive, or a file that must be committed: the owner adds an entry to harness/scan-allow.json.
- Already committed on an epic branch: the value is in history. Ask the owner; it must be removed from the branch before the merge.

The raw output of each agent run is in .driver-logs/E19/ (not committed). Fix the cause or say what to change in comms/E19/OWNER-NOTES.md, then run the epic again.

## Open blocking findings

| Finding | Open since | Reviewer's position | Coder's position |
|---------|------------|---------------------|------------------|
| UI-E19-T3-01 | turn 3 | Melody chips call every pitch miss "A little". Singing three semitones high shows "A little high (300 cents)" on every chip, which tells a beginner they were nearly there. Singing 70 cents low shows "A little low (70 cents)" in Do–re–mi and "Far low (70 cents)" in "Find one note". The second difference started this turn, when only the "Find one note" chips changed. Needed: Word melody chips (`describeReason`, pitch misses) with the same size bands as the "Find one note" chips: "A little low (20 cents)", "Low (45 cents)", "Far low (70 cents)", "About a semitone low (100 cents)", "Far high (300 cents)". Update the tests that expect the old text. | no response yet |

## What has been tried

- Turn 1: coder READY FOR REVIEW; plan review CHANGES REQUIRED (14 blocking); UI review CHANGES REQUIRED (10 blocking).
- Turn 2: coder READY FOR REVIEW; plan review CHANGES REQUIRED (1 blocking); UI review CHANGES REQUIRED (1 blocking).
- Turn 3: coder READY FOR REVIEW; plan review APPROVED (0 blocking); UI review CHANGES REQUIRED (1 blocking).

## How to continue

Answer in the conversation, or write the answer in `comms/E19/OWNER-NOTES.md`, then run `node harness/run-epics.mjs E19` (or `/run-epics E19`). The turn limit restarts from the current turn.
