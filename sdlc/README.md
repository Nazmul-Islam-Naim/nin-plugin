# nin-plugin দিয়ে SDLC

একটা প্রজেক্ট idea থেকে production পর্যন্ত নিয়ে যাওয়া এবং তারপর সুস্থ রাখার গাইড। এতে plugin-এর skill, command, subagent ও hook কোন ধাপে কীভাবে ব্যবহার হবে তা বলা আছে।

## Flow

```mermaid
flowchart LR
    A["১. Analysis ও<br/>Feasibility"] --> B["২. System<br/>Design"]
    B --> C["৩. Development"]
    C --> D["৪. Testing<br/>ও QA"]
    D --> E["৫. Deployment"]
    E --> F["৬. Maintenance"]
    F -. "bug / change request" .-> A
    F -. "S1/S2 hotfix" .-> D
    D -. "BUG পাওয়া গেলে" .-> C
    E -. "smoke check ব্যর্থ: rollback" .-> C
```

প্রতিটা এগিয়ে যাওয়ার শেষে **মানুষের gate** আছে। plugin একটা ছোট card দেখায় এবং আপনার "ok" পর্যন্ত অপেক্ষা করে। Agent নিজের কাজ নিজে approve করে না। আপনাকে না জিজ্ঞেস করে কিছু tag, push বা deploy হয় না।

| Gate | কোন দুই ধাপের মাঝে | আপনি যা approve করেন |
|---|---|---|
| Go / no-go | Analysis → Design | feasibility-র সুপারিশ |
| Spec ok | Analysis-এর ভেতরে | লেখা instruction ও spec |
| Design ok | Design → Development | `docs/design/architecture.md` |
| Build ok | Development → Testing | `build-spec`-এর ফলাফল card |
| Release ok | Testing → Deployment | go/no-go card, তারপর প্রতিটা environment আলাদাভাবে |

## ধাপ অনুযায়ী গাইড

### ১. Analysis ও Feasibility
*কী বানানো হবে এবং বানানো ঠিক হবে কিনা* তা ঠিক করার ধাপ।

| যা ব্যবহার করবেন | কীসের জন্য |
|---|---|
| `/nin-plugin:feasibility` (`feasibility-study`) | technical, cost, schedule, operational ও risk যাচাই, তারপর go / no-go |
| `prd-to-requirements` | ক্লায়েন্টের PRD/BRD ভেঙে requirement-এর তালিকা |
| `requirement-to-spec` | একটা requirement থেকে instruction file ও spec |
| `data-dictionary` | entity, field, relationship (migration ও model-এর উৎস) |
| `conversation`, `report-study` | idea নিয়ে আলোচনা; রিপোর্ট পড়ে workplan |

Output: `docs/analysis/`, `docs/specs/instructions/`, `docs/specs/specs/`, `docs/specs/MAP.md`।

### ২. System Design
Build শুরুর আগে একবার ঠিক করা হয় *অংশগুলো কীভাবে একসাথে কাজ করবে*।

| যা ব্যবহার করবেন | কীসের জন্য |
|---|---|
| `/nin-plugin:system-design` (`system-design`) | architecture diagram, ER diagram, API outline, non-functional দরকার, deployment topology |
| `decision-record` | ফেরানো কঠিন সিদ্ধান্তের কারণ লিখে রাখা |
| `business-design`, `site-patterns`, `design-tokens`, `ui-design-guidelines` | UI-র দিক, পেজের তালিকা, token |
| `backend-architecture`, `mobile-architecture` | layered structure-এর নিয়ম |

Output: `docs/design/architecture.md`, `docs/decisions/NNNN-*.md`। API contract পরে `parallel-build` লেখে।

### ৩. Development
একটা contract ধরে সব layer একসাথে build হয়।

| যা ব্যবহার করবেন | কীসের জন্য |
|---|---|
| `/nin-plugin:build-spec` (`parallel-build`) | আগে contract, তারপর `frontend-builder`, `backend-builder`, `mobile-builder` একসাথে, যাচাই, approval gate |
| `/nin-plugin:design`, `/nin-plugin:laravel-backend`, `/nin-plugin:fastapi-backend`, `/nin-plugin:react-native-app`, `/nin-plugin:flutter-app` | একটা layer বা feature আলাদাভাবে build |
| `/nin-plugin:sync-contract` | contract বদলালে client-গুলো আবার মেলানো |
| `/nin-plugin:issue-queue` | কয়েকটা GitHub issue, প্রতিটার জন্য একটা background agent, শেষে reviewed PR |
| `*-structure`, `*-ui`, `component-build`, `auth-and-access`, `mock-data-layer`, `data-dense-ui`, `responsive-design`, `visual-polish`, `performance-optimization` | builder-দের ডাকা layer skill |
| `/nin-plugin:code-review` | কোড review, ফলাফল Sheet বা markdown-এ |

Output: কোড, `docs/specs/contracts/NNN-*.md`।

### ৪. Testing ও QA

| যা ব্যবহার করবেন | কীসের জন্য |
|---|---|
| `/nin-plugin:write-tests` (`test-strategy`, `test-writer`, `backend-testing`, `frontend-testing`, `mobile-testing`) | test plan, তারপর acceptance criteria অনুযায়ী automated test |
| `/nin-plugin:manual-test` | সত্যিকারের browser-এ (Playwright) acceptance criteria হেঁটে দেখা, ঠিক করা, রিপোর্ট |
| `human-ai-audit` | ডকুমেন্ট বা কোডবেস কতটা AI-লেখা আর কতটা মানুষের লেখা |

Output: `docs/specs/test-plans/`, `docs/specs/test-reports/`।

### ৫. Deployment

| যা ব্যবহার করবেন | কীসের জন্য |
|---|---|
| `/nin-plugin:ci-cd` (`ci-cd-setup`) | GitHub Actions: layer অনুযায়ী CI, approval দিয়ে আটকানো deploy |
| `/nin-plugin:release` (`release-checklist`) | go/no-go gate, version, release notes, rollback plan |
| `deploy-and-rollback` (release ok-র পরে) | backup, আগে backend deploy, smoke check, ব্যর্থ হলে rollback |

Output: `docs/releases/vX.Y.Z.md`, `.github/workflows/`।

### ৬. Maintenance

| যা ব্যবহার করবেন | কীসের জন্য |
|---|---|
| `/nin-plugin:triage` (`bug-triage`) | reproduce, severity S1-S4, root cause, issue |
| `/nin-plugin:hotfix` | live tag থেকে branch, আগে failing test, minimal fix, patch release |
| `/nin-plugin:post-mortem` | দোষারোপহীন রিপোর্ট; action গুলো test, spec ও CI-তে ফিরে যায় |
| `/nin-plugin:update-deps` (`dependency-update`) | ছোট ছোট ধাপে dependency audit ও update |
| change request | আবার `requirement-to-spec` (ধাপ ১) |

Output: `docs/issues/`, `docs/incidents/`।

## Hook (সবসময় চালু)

| Hook | কী করে |
|---|---|
| SessionStart `sdlc-phase` | `docs/` থাকা প্রজেক্টে বলে আপনি কোন ধাপে আছেন এবং পরের কাজ কী |
| SessionStart ভাষার নিয়ম | সব উত্তর বাংলা অক্ষরে |
| PreToolUse `pre-commit-check` | lint/test fail করলে `git commit` আটকায় (একবার এড়াতে: `NIN_SKIP_PRECOMMIT=1`) |
| PreToolUse `secret-guard` | `.env`, key ও credentials লেখা বা commit আটকায় (`.env.example` চলে) |
| PostToolUse `notify` | `git commit` সফল হলে Telegram/Discord/Slack-এ summary পাঠায় (`.nin-notify.json` থাকলে) |
| UserPromptSubmit `conversation-hook` | প্রশ্ন হলে `conversation` skill-এ পাঠায় |

## Notification (Telegram / Discord / Slack)

`/nin-plugin:notify-setup` একবার চালালে প্রজেক্টে `.nin-notify.json` তৈরি হয় (কোন channel, কোন event; কোনো secret থাকে না)। তারপর এই তিন ঘটনায় ছোট summary যায়:

| Event | কখন | কে পাঠায় |
|---|---|---|
| `commit` | `git commit` সফল হলে | hook (নিজে নিজে) |
| `feature_done` | `build-spec` একটা spec শেষ করলে | `parallel-build`-এর শেষ ধাপ |
| `release` | deploy বা rollback হলে | `deploy-and-rollback`-এর শেষ ধাপ |

Bot token ও webhook URL থাকে environment variable-এ, অথবা gitignored `.nin-notify.local.json`-এ। `secret-guard` ওই ফাইল commit হতে দেয় না। শুধু commit-এর subject, branch, author ও ফাইল সংখ্যা যায়; কোড বা diff যায় না। `.nin-notify.json` না থাকলে কিছুই যায় না।

## Subagent

| Agent | ধাপ | কোথায় edit করে |
|---|---|---|
| `frontend-builder` | ৩ | web app ডিরেক্টরি |
| `backend-builder` | ৩ | API ডিরেক্টরি |
| `mobile-builder` | ৩ | mobile app ডিরেক্টরি |
| `test-writer` | ৪ | শুধু test ফাইল |

## সাধারণ ক্রম

**নতুন প্রজেক্ট**
```
/nin-plugin:feasibility an online shop for handmade bags
/nin-plugin:project-sheet            # ঐচ্ছিক: প্রজেক্ট ট্র্যাক করার একটা Google Sheet
(প্রতিটা requirement-এর জন্য requirement-to-spec)
/nin-plugin:system-design
/nin-plugin:build-spec 001
/nin-plugin:write-tests 001
/nin-plugin:manual-test 001
/nin-plugin:ci-cd
/nin-plugin:release 1.0.0
```

**Production-এ bug**
```
/nin-plugin:triage checkout returns 500 for guests
/nin-plugin:hotfix 42                # S1/S2 হলে
/nin-plugin:post-mortem checkout-500 # S1 বা rollback-এর পরে
```

**চালু প্রোডাক্টে নতুন feature**
```
requirement-to-spec  ->  /nin-plugin:system-design (architecture বদলালে)
/nin-plugin:build-spec 007  ->  /nin-plugin:write-tests 007  ->  /nin-plugin:release 1.3.0
```

## মনে রাখার নিয়ম

- আপনি আসলে যে ধাপে আছেন সেখান থেকে শুরু করুন। spec আছে এমন ছোট পরিবর্তনে সরাসরি build-এ যান। নিশ্চিত না হলে যেকোনো ধাপের command চালান। সেটা `docs/` পড়ে যেখানে আছে সেখান থেকে ধরে।
- প্রতিটা তথ্যের একটাই উৎস: requirement spec-এ, data dictionary-তে data, endpoint contract-এ, architecture `docs/design/`-এ, কারণ `docs/decisions/`-এ।
- লক্ষণ নয়, root cause ঠিক করুন। ঠিক করা প্রতিটা bug-এর একটা test থাকবে।
- Production-এ হাত পড়বে শুধু release ok ও rollback plan থাকলে। সন্দেহ হলে আগে rollback, debug staging-এ।
- ধাপ বাদ দিলে ইচ্ছা করে বাদ দিন এবং বলে দিন। পরের ধাপের skill দেখে নেয় তার input আছে কিনা এবং না থাকলে চেয়ে নেয়।
