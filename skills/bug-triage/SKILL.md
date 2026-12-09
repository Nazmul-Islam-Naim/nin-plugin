---
name: bug-triage
description: Use when a bug, error report or user complaint arrives on a running or released system and needs to be reproduced, rated by severity, traced to a root cause and turned into a tracked issue before anyone fixes it.
---

# Bug Triage

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

A symptom is not a cause. Reproduce, rate, find the root cause, then record it, so the fix is one change in the right place and the next person can see what happened.

## Steps

1. **Capture.** Ask only for what is missing: what happened, expected vs actual, steps, environment and version, since when, how many users. Take logs or screenshots if given.
2. **Reproduce.** Try to reproduce locally or on staging (use `manual-test`'s Playwright flow for web UI). Cannot reproduce → say so, list what was tried and what info would help.
3. **Severity.**
   - **S1** production down, data loss or security issue → hotfix now.
   - **S2** a main flow broken for many users, no workaround → hotfix this release cycle.
   - **S3** broken with a workaround, or few users → next release.
   - **S4** cosmetic → backlog.
4. **Root cause.** Find the code path from symptom to cause. Grep every caller of the function involved; the fix belongs where all callers route through. Name the spec it belongs to (`docs/specs/MAP.md`) and whether its acceptance criteria or tests missed it.
5. **Record.** If `gh` is logged in, offer to create a GitHub issue (title, severity label, steps, cause, suggested fix, spec id); create it only after the user agrees. Otherwise write `docs/issues/NNN-slug.md`. If a project sheet exists, follow `sheet-format` and add a row to its risks/decisions tab as that skill dictates.
6. **Route.** S1/S2 → `hotfix`. S3/S4 → `issue-queue` or a normal spec via `requirement-to-spec`. Do not fix inside triage.

Reply with a short card: severity, reproduced yes/no, root cause, where it belongs, next skill.

## Red Flags

| Thought | Reality |
|---|---|
| "Obvious fix, just patch it" | Reproduce and find the cause first, or you patch a symptom. |
| "Everything is S1" | Severity needs users affected and workaround stated. |
| "Can't reproduce, close it" | Record what was tried and what is needed. It may return. |
| "Patch the one caller named in the report" | Grep all callers; fix once at the shared point. |
