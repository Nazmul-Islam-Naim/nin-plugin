---
description: Prepare a release: go/no-go checklist, release notes, then deploy only after approval.
argument-hint: <version, e.g. 1.2.0 (optional)>
---

Task: $ARGUMENTS

Reply only in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms in English.

Invoke `release-checklist` and follow it. If the task names a version, use it. After the user says ok, invoke `deploy-and-rollback`. Never tag, push or deploy without that ok. Do not restate the skills' rules.
