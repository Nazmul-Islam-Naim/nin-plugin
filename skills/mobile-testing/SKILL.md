---
name: mobile-testing
description: Use when writing or fixing automated tests for a React Native or Flutter app feature — component/widget tests, state and repository tests with the API client mocked.
---

# Mobile Testing

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

Mobile architecture is layered (screen → state → repository → API client), so test each layer at its own level: logic below the screen, behavior at the screen. Full device e2e is out of scope here.

## Steps

1. Detect the framework: `package.json` with react-native → React Native; `pubspec.yaml` → Flutter. Read the test plan or the spec's acceptance criteria and the contract.
2. Reuse the project's existing runner and folder layout. Do not add a new framework.
3. **Repository / API client:** mock the HTTP layer (RN: `jest` mock or `msw`; Flutter: `mocktail` on the dio client). Assert request path, method and body match the contract, and that responses map to the app's models, including error responses.
4. **State layer:** test transitions (initial → loading → data / empty / error) without rendering UI. Flutter: Riverpod `ProviderContainer` with overridden providers.
5. **Screen / widget:** RN with `@testing-library/react-native` (`getByRole`, `getByText`, `fireEvent`); Flutter with `flutter_test` (`pumpWidget`, `find.text`, `tester.tap`). Cover loading, empty, error, success and form validation.
6. Run: RN `npx jest`; Flutter `flutter test`. Fix wrong tests; report real bugs with the cause.

## Red Flags

| Thought | Reality |
|---|---|
| "Test the screen only" | State and repository logic is cheaper to test below the UI. |
| "Hit the real API in tests" | Mock the client. Tests must run offline and repeatably. |
| "Assert exact pixel layout" | Assert visible content and behavior. |
