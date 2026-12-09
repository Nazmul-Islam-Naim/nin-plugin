---
name: hotfix
description: Use when a severe bug (S1/S2 from bug-triage) in a released version needs a minimal, tested fix shipped as a patch release without waiting for the next feature release.
---

# Hotfix

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

A hotfix is the smallest safe change on top of what is live. No features, no refactors. It still gets a test and a release gate.

## Steps

1. **Input.** A triaged bug with a reproduction and root cause (`bug-triage`). Missing → run it first.
2. **Branch from the live version.** Find the deployed tag (latest in `docs/releases/`, or `git describe --tags`). Create `hotfix/<slug>` from that tag, not from `main`, so unreleased work does not ship by accident. Use a worktree if the main checkout has uncommitted work.
3. **Failing test first.** Write the smallest test that fails because of the bug (`backend-testing` / `frontend-testing` / `mobile-testing`). Confirm it fails.
4. **Minimal fix** at the root cause. Do not touch unrelated code. If the fix changes the API contract, bump its version and note it in the Changelog.
5. **Verify.** The new test passes, the full suite passes, and for web UI repeat the reproduction in the browser.
6. **Review.** Invoke `code-review` on the diff; fix High and Medium.
7. **Release.** Patch version only. Run `release-checklist` for the patch (scope = this fix), get the user's ok, then `deploy-and-rollback`.
8. **Merge back.** After release, merge the hotfix into `main` (ask before merging or pushing). Confirm the fix is in `main` so the next release does not reintroduce the bug.
9. **Record.** Update the issue (close with the PR/tag) and add a `Changelog` row if a project sheet exists. For S1, or any rollback, run `post-mortem`.

## Red Flags

| Thought | Reality |
|---|---|
| "Branch from main, it's quicker" | main holds unreleased work. Branch from the live tag. |
| "Clean up that ugly function while I'm here" | Not in a hotfix. Separate change. |
| "No time for a test" | The test is what proves the fix and stops a repeat. |
| "Skip the checklist, it's urgent" | The gate is short for a patch; skipping it is how hotfixes break production. |
| "Forget merging back" | The bug returns in the next release. |
