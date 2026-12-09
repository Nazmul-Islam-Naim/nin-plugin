---
name: feasibility-study
description: Use at the very start of a new project or large feature, before specs, to analyse the problem and decide whether it is worth building — technical, cost, schedule, operational and risk feasibility ending in a go / no-go / go-with-changes recommendation.
---

# Feasibility Study

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

System analysis asks "what problem, for whom, and can we do it?" before anyone designs or codes. Keep it short and evidence-based; the output is a decision the user makes, not a document for its own sake. Skip for a small change that already fits an existing spec; use `requirement-to-spec` directly.

## Steps

1. **Understand the problem.** Use `conversation` style: ask only what is missing, one short batch. Need: who the users are, the problem today, the goal and how success is measured, hard constraints (budget, deadline, team, existing systems, compliance), and what is out of scope. Read any PRD/report given (`prd-to-requirements`, `report-study`).
2. **Existing system.** If code exists, check what already does part of this (README, `docs/specs/MAP.md`, a quick Grep) so effort is not double counted.
3. **Assess each dimension, rating `low / medium / high` risk with one line of evidence:**
   - **Technical:** can the current stack (Next.js, Laravel, FastAPI, React Native, Flutter) do it; unknowns, third-party APIs, data volume, performance and security needs.
   - **Cost / economic:** rough effort in person-days by layer, running costs (hosting, services, licences), expected benefit. Mark every number as an estimate.
   - **Schedule:** can it fit the deadline; what is the critical path; what could be cut for a first release.
   - **Operational:** who runs and supports it, training, data migration, impact on current users.
   - **Legal / compliance:** personal data, payments, licences, regional rules, only if relevant.
4. **Risks and assumptions.** Top 5 risks with mitigation, and every assumption stated so it can be checked.
5. **Options.** Two or three ways (for example build / buy or use a service / smaller first version), each with cost, time and trade-off in one row.
6. **Recommendation.** One of **Go**, **Go with changes** (name them), or **No-go**, with the reason. Recommend; do not hedge.
7. **Write** `docs/analysis/NNN-slug.md`: problem, users, goals and success measures, scope and out of scope, feasibility table, risks, options, recommendation, open questions. Show a short Bangla summary and wait for the user's decision.
8. **Next.** On go: `prd-to-requirements` (if a PRD exists) or `requirement-to-spec`, then `system-design`. If a project sheet exists, follow `sheet-format` and record the decision.

## Red Flags

| Thought | Reality |
|---|---|
| "Of course it's feasible" | Rate each dimension with evidence. Unknowns are risks. |
| "Invent exact costs" | Estimates only, labelled as such, with the assumption behind them. |
| "Only one option" | Always compare at least a smaller first version. |
| "Write a long report" | A decision-ready page beats a thick document. |
| "Start designing now" | Wait for the user's go. |
