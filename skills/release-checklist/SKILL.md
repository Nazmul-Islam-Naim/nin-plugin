---
name: release-checklist
description: Use when the user wants to release or ship built specs (a new version) and needs a go/no-go check — tests, review, migrations, env vars, version, release notes and a rollback plan — before anything is deployed.
---

# Release Checklist

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

A release is a gate, not a command. Check every item with evidence, write release notes, and stop for the user's "ok". Never tag, push or deploy in this skill; `deploy-and-rollback` does that after approval.

## Steps

1. **Scope.** Read `docs/specs/MAP.md`: list specs with `status: built` that are not yet in a release (`docs/releases/`). Ask the user to confirm which go in this release.
2. **Gate checks, each with evidence (command output or file), never from memory:**
   - Working tree clean; on the release branch (`main` or `release/*`); up to date with remote.
   - All tests and lint pass (run them). A failing test blocks the release.
   - Each included spec has an approved Acceptance table and a test report (`docs/specs/test-reports/`); open `BUG` / `BLOCKED` items listed.
   - API contract version matches what backend and clients record (`contract: NNN-slug vN`).
   - Migrations: list new ones, say whether each is reversible, and flag destructive ones (drop column/table, data change).
   - Env vars: diff `.env.example` against the previous tag; list new or changed keys that must be set on the server.
   - Security: `security-review` skill or a grep for hard-coded secrets; no secret files tracked.
3. **Version.** Pick the next semver from the changes: breaking contract or data change → major; new feature → minor; fixes only → patch. Show the reasoning in one line.
4. **Rollback plan.** One short section: how to return to the previous version, and whether the migrations allow it. No rollback path for a destructive migration = say so plainly and require a backup first.
5. **Release notes.** Write `docs/releases/vX.Y.Z.md`: version, date, included specs (MAP ids), user-facing changes, migrations, new env vars, known issues, rollback plan.
6. **Go / no-go card (Bangla), then wait for "ok":** version, included specs, gate results (pass/fail per item), risks, rollback plan. Without "ok", stop.

If a project sheet exists, follow `sheet-format` and add a `Changelog` row (`Release vX.Y.Z prepared`); skip otherwise.

## Red Flags

| Thought | Reality |
|---|---|
| "Tests passed last time" | Run them now. State changes. |
| "The migration is small" | Destructive or irreversible = needs a backup and the user's explicit ok. |
| "Tag it now, notes later" | Notes and approval first. Tags are hard to take back once pushed. |
| "Skip the rollback plan, it's a small release" | The plan is for the day it is not small. |
