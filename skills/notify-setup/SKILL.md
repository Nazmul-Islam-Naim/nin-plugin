---
name: notify-setup
description: Use when the user wants Telegram, Discord or Slack messages for a project — a short summary when a commit is made, a feature is built, or a release goes out — or asks to set up, change or test those notifications.
---

# Notify Setup

**Language:** every reply is in Bangla script (বাংলা অক্ষর), never Banglish. Keep technical terms and code in English. Messages sent to channels are in Bangla unless `.nin-notify.json` has `"lang": "en"`.

## Overview

Notifications are configured per project in `.nin-notify.json` (no secrets, safe to commit). Secrets (bot token, webhook URLs) live in environment variables or in `.nin-notify.local.json` (gitignored). Sending is done by `hooks/notify.js`:

| Event | Sent when | By |
|---|---|---|
| `commit` | a `git commit` succeeds | hook (automatic) |
| `feature_done` | `parallel-build` finishes a spec | the skill, at its last step |
| `release` | `deploy-and-rollback` deploys or rolls back | the skill, at its last step |

No config file = nothing is sent and nothing is shown. A failed send never stops the work.

## Steps: setup

1. **Ask once** (AskUserQuestion, multi-select): which channels (Telegram, Discord, Slack), which events (commit, feature_done, release; default all). Remind the user that the commit subject, branch, author and file counts leave the machine; no code or diff is sent.
2. **Tell the user how to get each secret** (do not ask them to paste secrets into the chat):
   - **Telegram:** create a bot with @BotFather for the token; get the `chat_id` (message the bot, then open `https://api.telegram.org/bot<token>/getUpdates`). For a group, add the bot to it.
   - **Discord:** Channel settings → Integrations → Webhooks → New Webhook → copy URL.
   - **Slack:** create an app with Incoming Webhooks, add it to the channel, copy the webhook URL.
3. **Write `.nin-notify.json`** at the project root (Telegram `chat_id` is not secret; secrets are only referenced by variable name):
   ```json
   {
     "project": "<project name>",
     "lang": "bn",
     "events": ["commit", "feature_done", "release"],
     "channels": [
       { "type": "telegram", "chat_id": "<id>", "token_env": "NIN_TELEGRAM_TOKEN" },
       { "type": "discord", "webhook_env": "NIN_DISCORD_WEBHOOK" },
       { "type": "slack", "webhook_env": "NIN_SLACK_WEBHOOK" }
     ]
   }
   ```
   Keep only the channels the user chose. Use different variable names per project if the project uses a different bot or channel.
4. **Secrets:** tell the user to either set the variables in their environment, or create `.nin-notify.local.json` themselves: `{ "NIN_TELEGRAM_TOKEN": "...", "NIN_SLACK_WEBHOOK": "..." }`. Add `.nin-notify.local.json` to `.gitignore` (create the line if missing). Never write a secret value yourself and never print one.
5. **Test:** run `node "${CLAUDE_PLUGIN_ROOT}/hooks/notify.js" test "Notification test"` (if the path is not resolved, Glob for `**/hooks/notify.js`). A channel error prints `nin-notify: <channel>: <reason>`; explain the likely cause (wrong chat_id, bot not in the group, expired webhook, variable not set in this terminal) and retry once the user has fixed it. Ask the user to confirm the message arrived.

## Steps: sending a summary from another skill

If `.nin-notify.json` exists in the project (check once, silently), run at the skill's last step:
`node "${CLAUDE_PLUGIN_ROOT}/hooks/notify.js" <feature_done|release> "<summary>"`
The summary is 3-5 short lines: what was done (spec id and title), result (acceptance pass/fail, tests), open items (`BLOCKED`, bugs), and the PR/tag if any. Plain text, no secrets, no code. If the command fails, say so in one line and carry on.

## Red Flags

| Thought | Reality |
|---|---|
| "Ask the user to paste the bot token" | Never. They set an env var or the gitignored local file. |
| "Put the webhook in `.nin-notify.json`" | That file is committed. Only variable names go there. |
| "Send the diff for context" | Only subject, branch, author, counts and the summary leave the machine. |
| "A send failed, stop the build" | Notifications never block work. One line, then continue. |
| "Notify on every step" | Only the three events, each once. |
