---
name: backend-testing
description: Use when writing or fixing automated tests for a Laravel or FastAPI backend feature — API and feature tests that check the contract, validation, auth and roles.
---

# Backend Testing

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

Backend tests prove the API matches its contract. Test through the HTTP layer first; drop to unit tests only for logic that has branches.

## Steps

1. Detect the framework: `artisan` or `composer.json` with laravel → Laravel; `pyproject.toml`/`requirements.txt` with fastapi → FastAPI. Read the test plan (`docs/specs/test-plans/`) if it exists, else the spec and contract.
2. Reuse what the project already has: its test runner (Pest or PHPUnit; pytest), factories and fixtures, and its existing test folder layout. Do not add a new test framework.
3. **Laravel:** feature tests in `tests/Feature` (module tests inside the module's `Tests` folder when using nwidart modules). Use `RefreshDatabase`, factories, `actingAs` for auth. Assert status, JSON structure and DB state.
4. **FastAPI:** tests in `tests/` with `pytest` and `TestClient` (or `httpx.AsyncClient`). Override `Depends()` (auth, DB session) with `app.dependency_overrides`; use a separate test database or transaction rollback.
5. For each contract endpoint write: success, validation error (422), unauthenticated (401), wrong role (403), not found (404) where they apply. Assert the contract's exact status codes, field names and error format.
6. Run the suite (`php artisan test` / `pytest`). Fix failing tests only if the test is wrong; a real bug goes back to the builder or is fixed in code with the cause stated.

## Red Flags

| Thought | Reality |
|---|---|
| "Mock the service layer, test passes faster" | Hitting the real layers through HTTP is the point. Mock only outside systems (payment, email). |
| "Share data between tests" | Each test sets up its own data. Order must not matter. |
| "Assert only status 200" | Also assert body shape and DB state. |
| "Change the test to match the code" | If the contract says otherwise, the code is wrong. |
