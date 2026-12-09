---
name: deploy-and-rollback
description: Use when an approved release (release-checklist passed and the user said ok) must be deployed, smoke-checked, and rolled back if it fails.
---

# Deploy and Rollback

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

Deploying changes a live system, so it needs the user's explicit "ok" for this release and this environment. Prefer the project's CI/CD (`ci-cd-setup`) over running commands by hand.

## Steps

1. **Precondition.** `docs/releases/vX.Y.Z.md` exists and the user approved this version in this session. Missing → run `release-checklist` first. Ask which environment (staging or production); production needs its own "ok".
2. **Back up first** if the release has migrations: database backup command and where the dump goes. Confirm it exists before continuing.
3. **Deploy** using the project's way, in this order: (a) tag `vX.Y.Z` and let the deploy workflow run, after the user confirms the tag push; (b) the project's documented deploy script; (c) manual steps listed one by one for the user to approve. Backend first, then frontend, then mobile release builds, so clients never call an endpoint that does not exist yet.
4. **Smoke check** right after: health endpoint, one real call per changed endpoint from the contract, the main page loads, logs have no new errors. Record each result.
5. **Decide.** All pass → mark released. Any critical failure → roll back now, do not debug on production.
6. **Rollback.** Return to the previous tag/image with the same method as the deploy. Migrations: run the down migration only if `release-checklist` marked it reversible; otherwise restore the backup after the user confirms data loss window. Re-run the smoke check on the old version.
7. **Record.** Update `docs/releases/vX.Y.Z.md` with environment, time, smoke results and (if any) rollback reason. If rolled back, start `post-mortem`. If `.nin-notify.json` exists, follow `notify-setup` "sending a summary" with event `release` (version, environment, smoke result, or the rollback and its reason). Follow `sheet-format` for a `Changelog` row if a project sheet exists.

## Red Flags

| Thought | Reality |
|---|---|
| "The user said ship it earlier, so go" | Approval is per release and per environment. Ask again for production. |
| "Debug the failure live" | Roll back first, debug on staging. |
| "Frontend first, it's quicker" | Backend first; a client calling a missing endpoint breaks users. |
| "Run the down migration just in case" | Only if marked reversible. Otherwise it can destroy data. |
| "Force-push or delete a bad tag" | Cut a new patch version instead. |
