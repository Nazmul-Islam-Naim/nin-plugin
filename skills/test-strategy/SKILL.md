---
name: test-strategy
description: Use when a spec is ready (or built) and needs a test plan — which acceptance criteria are checked at which level (unit, API, component, e2e) before any test code is written.
---

# Test Strategy

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

Tests written without a plan either miss criteria or duplicate each other. Map every acceptance criterion to the cheapest level that can prove it, then hand the plan to the layer testing skills.

## Steps

1. Read `docs/specs/specs/NNN-*.md` (latest in `MAP.md` if no number), its contract `docs/specs/contracts/NNN-*.md` and `docs/specs/data-dictionary.md` if present.
2. For each criterion in "Acceptance & Test criteria", pick the cheapest level that proves it:
   - **unit**: pure logic, validation, calculations.
   - **API**: endpoint behavior, status codes, error format, auth and roles (backend).
   - **component**: one screen or widget, its states (loading, empty, error).
   - **e2e**: a flow across screens that a user must finish (use sparingly; `manual-test` covers the real browser pass).
3. For every endpoint in the contract, require at least: success, validation error, unauthenticated, wrong role (if roles exist).
4. Write `docs/specs/test-plans/NNN-slug.md`: table `| # | criterion | level | layer | test file (planned) |`, then a short "Not tested" list with the reason.
5. Name the layer skill each row needs: `backend-testing`, `frontend-testing`, `mobile-testing`.

## Red Flags

| Thought | Reality |
|---|---|
| "Every criterion needs an e2e test" | e2e is slow and flaky. Use it only when no lower level can prove the criterion. |
| "Skip the plan, just write tests" | An unmapped criterion is an untested criterion. |
| "Test the framework" | Test the spec's behavior, not that the framework works. |
| "Happy path is enough" | Contract error cases and auth are where bugs live. |
