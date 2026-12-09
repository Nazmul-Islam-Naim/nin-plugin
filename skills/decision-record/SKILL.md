---
name: decision-record
description: Use when a significant technical or product decision is made (technology, pattern, trade-off, scope cut) and its reason should be kept as a short Architecture Decision Record so nobody has to guess why later.
---

# Decision Record (ADR)

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English.

## Overview

Code shows what was chosen, not why. One short file per decision keeps the reason, the alternatives and the cost of reversing it. Write one only for a decision that would be hard or costly to reverse, or that people will ask about; not for every small choice.

## Steps

1. Find the next number in `docs/decisions/` (`0001`, `0002`, ...). Read the existing records first; if the new decision replaces one, mark the old one `superseded by NNNN`.
2. Write `docs/decisions/NNNN-slug.md`:
   - **Status:** proposed / accepted / superseded by NNNN.
   - **Context:** the problem and the constraints, in 3-5 lines.
   - **Options:** 2-3 real alternatives, each with its main pro and con.
   - **Decision:** what was chosen, in one sentence, and the main reason.
   - **Consequences:** what gets easier, what gets harder, what must be done (migration, training), and how to reverse it.
   - Link the related spec, design section or issue.
3. Status is `proposed` until the user agrees; then `accepted`. If a project sheet exists, follow `sheet-format` and add the decision to its decisions tab.

## Red Flags

| Thought | Reality |
|---|---|
| "Record every choice" | Only costly-to-reverse or often-questioned ones. |
| "Only the winner" | Without the rejected options the reason is lost. |
| "Edit the old record" | Add a new one and mark the old `superseded`. History stays honest. |
| "Accepted without asking" | The user decides; until then it is `proposed`. |
