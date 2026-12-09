# SDLC with nin-plugin

How to take a project from idea to production and keep it healthy, using the plugin's skills, commands, subagents and hooks. Replies come in Bangla script; this guide is in English.

## The flow

```mermaid
flowchart LR
    A["1. Analysis &<br/>Feasibility"] --> B["2. System<br/>Design"]
    B --> C["3. Development"]
    C --> D["4. Testing<br/>& QA"]
    D --> E["5. Deployment"]
    E --> F["6. Maintenance"]
    F -. "bug / change request" .-> A
    F -. "S1/S2 hotfix" .-> D
    D -. "BUG found" .-> C
    E -. "failed smoke check: rollback" .-> C
```

Each arrow forward ends in a **human gate**: the plugin shows a short card and waits for your "ok". Agents never approve their own work, and nothing is tagged, pushed or deployed without asking.

| Gate | Between | You approve |
|---|---|---|
| Go / no-go | Analysis → Design | the feasibility recommendation |
| Spec ok | inside Analysis | the written instruction and spec |
| Design ok | Design → Development | `docs/design/architecture.md` |
| Build ok | Development → Testing | the `build-spec` result card |
| Release ok | Testing → Deployment | the go/no-go card, then each environment |

## Phase guide

### 1. Analysis and Feasibility
Decide *whether and what* to build.

| Use | For |
|---|---|
| `/nin-plugin:feasibility` (`feasibility-study`) | technical, cost, schedule, operational and risk check; go / no-go |
| `prd-to-requirements` | split a client PRD/BRD into tracked requirements |
| `requirement-to-spec` | turn one requirement into an instruction file and a spec |
| `data-dictionary` | entities, fields, relationships (source for migrations and models) |
| `conversation`, `report-study` | discuss an idea; read a report into a workplan |

Output: `docs/analysis/`, `docs/specs/instructions/`, `docs/specs/specs/`, `docs/specs/MAP.md`.

### 2. System Design
Decide *how the parts fit together*, once, before building.

| Use | For |
|---|---|
| `/nin-plugin:system-design` (`system-design`) | architecture diagram, ER diagram, API outline, non-functional needs, deployment topology |
| `decision-record` | keep the reason for costly-to-reverse decisions |
| `business-design`, `site-patterns`, `design-tokens`, `ui-design-guidelines` | UI direction, page list, tokens |
| `backend-architecture`, `mobile-architecture` | layered structure rules |

Output: `docs/design/architecture.md`, `docs/decisions/NNNN-*.md`. The API contract is written next, by `parallel-build`.

### 3. Development
Build every layer at the same time against one contract.

| Use | For |
|---|---|
| `/nin-plugin:build-spec` (`parallel-build`) | contract first, then `frontend-builder`, `backend-builder`, `mobile-builder` in parallel, verify, approval gate |
| `/nin-plugin:design`, `/nin-plugin:laravel-backend`, `/nin-plugin:fastapi-backend`, `/nin-plugin:react-native-app`, `/nin-plugin:flutter-app` | build one layer or feature alone |
| `/nin-plugin:sync-contract` | re-sync clients after the contract changes |
| `/nin-plugin:issue-queue` | several GitHub issues, one background agent each, each ending in a reviewed PR |
| `*-structure`, `*-ui`, `component-build`, `auth-and-access`, `mock-data-layer`, `data-dense-ui`, `responsive-design`, `visual-polish`, `performance-optimization` | the layer skills the builders call |
| `/nin-plugin:code-review` | review code, findings to a Sheet or markdown |

Output: code, `docs/specs/contracts/NNN-*.md`.

### 4. Testing and QA

| Use | For |
|---|---|
| `/nin-plugin:write-tests` (`test-strategy`, `test-writer`, `backend-testing`, `frontend-testing`, `mobile-testing`) | test plan, then automated tests mapped to the acceptance criteria |
| `/nin-plugin:manual-test` | walk the acceptance criteria in a real browser (Playwright), fix, report |
| `human-ai-audit` | check AI vs human authorship of a document or codebase |

Output: `docs/specs/test-plans/`, `docs/specs/test-reports/`.

### 5. Deployment

| Use | For |
|---|---|
| `/nin-plugin:ci-cd` (`ci-cd-setup`) | GitHub Actions: CI per layer, approval-gated deploy |
| `/nin-plugin:release` (`release-checklist`) | go/no-go gate, version, release notes, rollback plan |
| `deploy-and-rollback` (after the release ok) | backup, deploy backend first, smoke check, rollback if it fails |

Output: `docs/releases/vX.Y.Z.md`, `.github/workflows/`.

### 6. Maintenance

| Use | For |
|---|---|
| `/nin-plugin:triage` (`bug-triage`) | reproduce, severity S1-S4, root cause, issue |
| `/nin-plugin:hotfix` | branch from the live tag, failing test first, minimal fix, patch release |
| `/nin-plugin:post-mortem` | blameless report; actions go back into tests, specs and CI |
| `/nin-plugin:update-deps` (`dependency-update`) | audit and update dependencies in small steps |
| a change request | back to `requirement-to-spec` (phase 1) |

Output: `docs/issues/`, `docs/incidents/`.

## Hooks (always on)

| Hook | What it does |
|---|---|
| SessionStart `sdlc-phase` | in a project with `docs/`, says which phase you are in and the next step |
| SessionStart language rule | every reply in Bangla script |
| PreToolUse `pre-commit-check` | blocks `git commit` if lint/tests fail (skip once: `NIN_SKIP_PRECOMMIT=1`) |
| PreToolUse `secret-guard` | blocks writing or committing `.env`, keys and credentials (`.env.example` is fine) |
| UserPromptSubmit `conversation-hook` | routes questions to the `conversation` skill |

## Subagents

| Agent | Phase | Edits only |
|---|---|---|
| `frontend-builder` | 3 | the web app directory |
| `backend-builder` | 3 | the API directory |
| `mobile-builder` | 3 | the mobile app directory |
| `test-writer` | 4 | test files |

## Typical runs

**New project**
```
/nin-plugin:feasibility an online shop for handmade bags
/nin-plugin:project-sheet            # optional: one Google Sheet to track the project
(requirement-to-spec for each requirement)
/nin-plugin:system-design
/nin-plugin:build-spec 001
/nin-plugin:write-tests 001
/nin-plugin:manual-test 001
/nin-plugin:ci-cd
/nin-plugin:release 1.0.0
```

**Bug in production**
```
/nin-plugin:triage checkout returns 500 for guests
/nin-plugin:hotfix 42                # S1/S2
/nin-plugin:post-mortem checkout-500 # after S1 or a rollback
```

**New feature in a live product**
```
requirement-to-spec  ->  /nin-plugin:system-design (if the architecture changes)
/nin-plugin:build-spec 007  ->  /nin-plugin:write-tests 007  ->  /nin-plugin:release 1.3.0
```

## Rules of thumb

- Start at the phase you are really in. Small change with a spec? Go straight to build. Unsure? Run any phase's command; it reads what exists in `docs/` and picks up from there.
- One source of truth per fact: requirements in the spec, data in the data dictionary, endpoints in the contract, architecture in `docs/design/`, reasons in `docs/decisions/`.
- Fix at the root cause, not the symptom; every fixed bug gets a test.
- Production is touched only after a release ok and a rollback plan. When in doubt, roll back first and debug on staging.
- Skip a phase only on purpose and say so; the next phase's skill checks that its inputs exist and will ask for them.
