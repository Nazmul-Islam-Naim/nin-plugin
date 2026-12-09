---
description: Write and run automated tests for a built spec with the test-writer subagent.
argument-hint: <spec number or slug, e.g. 003>
---

Task: $ARGUMENTS

If the task is empty, use the latest spec in `docs/specs/MAP.md`.

Reply only in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms in English.

1. Invoke `test-strategy` and write the test plan for the spec.
2. Launch the `test-writer` subagent with: spec path, contract path, the layer roots, the plan path. Wait for its Done checklist.
3. Report to the user: coverage table, pass/fail counts and any `BUG`, `CONTRACT-CHANGE` or `BLOCKED` blocks. Do not fix application code here; a `BUG` goes back to the matching builder or the user.
