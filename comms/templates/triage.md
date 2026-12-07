# <Epic id> — Turn <n> — Triage

**Verdict:** RESOLVED | NEEDS OWNER

## Summary

Two or three sentences: what the coder said was blocking, what the evidence shows, and the outcome.

## Blocker

The coder's blocker, quoted or summarised in one paragraph, with the path to the blocked report.

## Evidence

What you checked and what you found. Cite `checks.md` rows, log files, commands you ran and their results, and file:line references. Facts only.

## Classification

One line per part of the blocker, each one of:

- **Environment** — the machine, not the code (for example the failures passed when run alone or on a quiet machine). Say how you know.
- **Defect** — the code or a test is wrong. Say which, and what is wrong.
- **Spec gap** — the epic is unclear, and the simplest reading consistent with the architecture settles it. State the reading.
- **Owner decision** — only the owner can decide (see the agent instructions for what counts).

## Resolution

Only when the verdict is RESOLVED. Numbered instructions for the coder, each specific enough to act on without guessing: the file or test, what is wrong, and what to change. Say which failures to ignore as environmental and how the coder should re-check them.

## Decision needed

Only when the verdict is NEEDS OWNER. The question, answerable in one sentence, the options with what each leads to, and your recommendation. Everything that is not an owner decision still goes under Resolution, so the owner only answers the decision.
