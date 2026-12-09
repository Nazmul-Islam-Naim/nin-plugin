---
name: ci-cd-setup
description: Use when a project needs a CI/CD pipeline (GitHub Actions) for its stack — test and lint on every push or PR, build, and a deploy job gated by approval — for Next.js, Laravel, FastAPI, React Native or Flutter.
---

# CI/CD Setup

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

CI runs the same checks the `pre-commit` hook runs, but on a clean machine for everyone. Start from what the project already has; write the smallest workflow that works.

## Steps

1. Detect the stacks in the repo (`package.json` + next, `artisan`, `pyproject.toml`/`requirements.txt` + fastapi, react-native, `pubspec.yaml`). List existing `.github/workflows/`; extend instead of duplicating.
2. Ask where it deploys (VPS over SSH, container registry, Vercel, Play/App Store, other). If unknown, build only the CI part and a deploy job skeleton, and say so.
3. Write `.github/workflows/ci.yml`: trigger on `pull_request` and push to `main`; one job per layer in its directory (`working-directory`); cache dependencies; run lint then tests using the project's own scripts.
   - Next.js/RN: setup-node, `npm ci`, lint, test, `npm run build` (Next.js).
   - Laravel: setup-php, `composer install`, copy `.env.example`, `php artisan test`.
   - FastAPI: setup-python, install requirements, `pytest`.
   - Flutter: flutter-action, `flutter analyze`, `flutter test`.
4. Write `.github/workflows/deploy.yml`: trigger on a version tag `v*` or manual `workflow_dispatch`; use a GitHub **environment** (`production`) with required reviewers so a human approves; run after CI passes; do the deploy steps from `deploy-and-rollback`.
5. Secrets: reference them as `${{ secrets.NAME }}` only. List the secret names the user must add in repo settings. Never write a value into a file.
6. Pin third-party actions to a major version (or SHA for deploy-critical ones). Grant `permissions: contents: read` by default.

## Red Flags

| Thought | Reality |
|---|---|
| "Put the key in the workflow, just for now" | Secrets live in repo settings only. |
| "Deploy on every push to main" | Tag or manual trigger plus an approval gate. |
| "One giant job" | One job per layer: faster, and a failure points at its layer. |
| "Invent the deploy target" | Unknown target = CI only and one question. |
