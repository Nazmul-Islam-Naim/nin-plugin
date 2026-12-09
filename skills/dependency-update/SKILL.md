---
name: dependency-update
description: Use when dependencies need routine upkeep — security advisories, outdated packages, framework version bumps — in a Next.js, Laravel, FastAPI, React Native or Flutter project.
---

# Dependency Update

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

Update in small, tested steps so a break points at one package. Security fixes first, then patch and minor, then majors one at a time.

## Steps

1. **Audit** per layer: `npm audit` / `npm outdated`; `composer audit` / `composer outdated`; `pip-audit` (if installed) / `pip list --outdated`; `flutter pub outdated`. A missing tool: say so, do not install global tools without asking.
2. **Plan.** Table `| package | current | target | type | risk |`: security (any severity) → do now; patch/minor → batch per layer; major → one per change, read its changelog for breaking changes and the project's affected files.
3. **Update on a branch** (`chore/deps-<layer>`), one group at a time: bump, install, run the layer's tests and build. The first group that fails is reverted or fixed before moving on.
4. **Verify.** Full tests and lint; for a web UI run `manual-test` on the main flow; check the lockfile diff only touches intended packages.
5. **Ship** as a normal change: a patch release for security/patch updates, minor for minor bumps; use `release-checklist`. Do not merge or push without the user's ok.
6. **Record** what was skipped and why (for example a major deferred), in the PR body or `docs/releases/`.

## Red Flags

| Thought | Reality |
|---|---|
| "Update everything at once" | One failure hides which package broke. Group small. |
| "`npm audit fix --force`" | It can jump majors silently. Review each bump. |
| "Tests passed, skip the build" | Many breaks show only at build or runtime. Run both. |
| "Major bump, skim the changelog" | Read it; list the files it affects first. |
