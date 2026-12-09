---
name: frontend-testing
description: Use when writing or fixing automated tests for a React or Next.js frontend feature — component tests with Vitest/Jest and Testing Library, and Playwright e2e for key flows.
---

# Frontend Testing

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

Test what a user sees and does, not implementation details. Component tests cover states; a few Playwright e2e tests cover the flows that must never break. For a one-off human-style pass in a real browser use `manual-test` instead.

## Steps

1. Read the test plan (`docs/specs/test-plans/`) if present, else the spec's acceptance criteria. Check `package.json` for the existing runner (Vitest or Jest) and Testing Library; reuse them. Add a dev dependency only if none exists.
2. **Component tests** (`*.test.tsx` next to the component or in the project's test folder): render, interact with `userEvent`, assert with accessible queries (`getByRole`, `getByLabelText`, `getByText`). Cover each state: loading, empty, error, success, and form validation messages.
3. Mock the network at the boundary (the project's mock data layer, or `msw`), never the component's internals. Keep mock shapes equal to the API contract.
4. **e2e** (Playwright, `e2e/` folder): only for the spec's main flows (e.g. sign in, checkout). Use role/text locators, no fixed sleeps. Reuse the dev-server start approach from `manual-test`.
5. Run the suite (`npm test` / `npx vitest run` / `npx playwright test`). Fix tests that are wrong; report real bugs with the cause.

## Red Flags

| Thought | Reality |
|---|---|
| "Query by CSS class or test id first" | Prefer role, label and text. They also check accessibility. |
| "Snapshot the whole component" | Snapshots hide intent and break on style changes. Assert specific behavior. |
| "`waitForTimeout(2000)`" | Wait for an element or state, never a fixed time. |
| "e2e for every case" | Slow and flaky. Keep e2e to the few critical flows. |
