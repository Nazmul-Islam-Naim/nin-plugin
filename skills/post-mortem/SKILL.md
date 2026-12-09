---
name: post-mortem
description: Use after an incident, rollback or S1 bug to write a blameless post-mortem — timeline, root cause, what worked, and concrete follow-up actions that go back into specs, tests and hooks.
---

# Post-mortem

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

The point is to stop a repeat, not to assign blame. Facts from logs, commits and reports; no guessing. Every finding ends in an action with an owner or a place it will be recorded.

## Steps

1. **Gather facts** from the issue, `docs/releases/`, git log between tags, deploy/CI logs and the user. Mark anything unknown as "unknown", never invent it.
2. **Write `docs/incidents/YYYY-MM-DD-slug.md`:**
   - Summary (2-3 lines), severity, impact (who, how long).
   - Timeline: `| time | event |` from introduction of the bug to resolution.
   - Root cause (the technical cause) and contributing causes (why tests, review or monitoring missed it).
   - What went well / what went badly.
   - Action items: `| # | action | type | where recorded |`, type one of **test** (missing test to add), **spec** (criterion to add), **hook/CI** (automatic check), **process**, **monitoring**.
3. **Close the loop.** For each action: a test gap → `/write-tests` task; a spec gap → update the spec's Acceptance criteria; a missing automatic check → propose a `ci-cd-setup` step or hook change. Offer to create the GitHub issues; create them only after the user agrees.
4. If a project sheet exists, follow `sheet-format` and add a `Changelog` row (`Post-mortem: <slug>`).

## Red Flags

| Thought | Reality |
|---|---|
| "Name who broke it" | Blameless. Describe what the system allowed. |
| "Root cause: human error" | Ask what check should have caught it, and add that check. |
| "Write actions as intentions" | Each action has a type and a place it is tracked, or it is dropped. |
| "Fill gaps with a plausible story" | Unknown stays unknown. |
