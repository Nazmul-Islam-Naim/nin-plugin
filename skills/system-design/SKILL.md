---
name: system-design
description: Use after a spec is written and before building, to design the system as a whole — architecture, components, data model (ER), API outline, non-functional needs and deployment topology — and record the key decisions.
---

# System Design

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

Per-layer skills (`backend-architecture`, `mobile-architecture`, `*-structure`, `design-tokens`) decide how each layer is built. This skill decides how the layers fit together, once, before `parallel-build` starts, so the builders do not each invent their own answer. Do not duplicate those skills or the API contract; link to them.

## Steps

1. **Inputs.** Read the feasibility study (`docs/analysis/`), the specs in `docs/specs/specs/`, and `docs/specs/data-dictionary.md`. Missing data dictionary and the specs involve data → run `data-dictionary` first. Existing `docs/design/architecture.md` → update it in place.
2. **Stack and layers.** Confirm which layers exist (web, API, mobile, background jobs, third-party services) and the stack for each; follow what the project already uses. A new technology choice becomes a decision record.
3. **Architecture.** Draw a component diagram (Mermaid): clients, API, database, queue/cache if needed, external services, and who calls whom. Name the auth approach (`auth-and-access`) and the API style.
4. **Data model.** Draw an ER diagram (Mermaid `erDiagram`) from the data dictionary: entities, keys, relationships, and the indexes the main queries need. Note data that is sensitive or large.
5. **API outline.** List resources and main endpoints per feature in one table. Full endpoint detail stays in the contract that `parallel-build` writes first; do not repeat it here.
6. **Non-functional needs.** Only those the specs imply, each with a measurable target where possible: performance, security, availability, scale, accessibility, observability (logs, health endpoint, error tracking).
7. **Deployment topology.** Environments (local, staging, production), where each part runs, how config and secrets are supplied, how the database is backed up. This feeds `ci-cd-setup` and `release-checklist`.
8. **Decisions.** For each significant choice (a technology, a pattern, a trade-off) invoke `decision-record`.
9. **Write** `docs/design/architecture.md` with the sections above and the diagrams. Show a short Bangla summary and wait for the user's ok. Without ok the design is a draft and builds should not start.
10. **Next.** `/build-spec` (the builders and contract read this design).

## Red Flags

| Thought | Reality |
|---|---|
| "Design every detail up front" | Design what must be agreed across layers; leave layer internals to the layer skills. |
| "Pick the fashionable stack" | Use what the team and project already run unless there is a stated reason. |
| "Repeat the endpoints here" | One source of truth: the contract. Link, do not copy. |
| "No ER diagram, the ORM will do" | Relationships and indexes are decided by design, not discovered later. |
| "Skip deployment, that's later" | Topology shapes config and migrations now. |
