// Sends a short summary to the project's Telegram / Discord / Slack channels.
//   Hook mode  (PostToolUse on Bash): after a successful `git commit`, notifies the "commit" event.
//   CLI mode   : node notify.js <feature_done|release|test> "<summary text>"
// Config: .nin-notify.json (no secrets, may be committed). Secrets come from env vars named in it,
// or from .nin-notify.local.json (gitignored) next to it. No config = silent. Never fails the caller.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const git = (cwd, ...a) => spawnSync("git", a, { cwd, encoding: "utf8" });

function findConfig(start) {
  let d = start;
  for (;;) {
    const f = path.join(d, ".nin-notify.json");
    if (fs.existsSync(f)) return f;
    const up = path.dirname(d);
    if (up === d) return null;
    d = up;
  }
}

async function post(url, body) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 8000);
  try {
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: ac.signal });
    return r.ok ? null : `HTTP ${r.status}`;
  } catch (e) {
    return String(e.message || e);
  } finally {
    clearTimeout(t);
  }
}

async function send(cwd, event, text) {
  const file = findConfig(cwd);
  if (!file) return [];
  let cfg;
  try {
    cfg = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return [["config", "invalid JSON in .nin-notify.json"]];
  }
  if (event !== "test" && Array.isArray(cfg.events) && !cfg.events.includes(event)) return [];

  let local = {};
  try {
    local = JSON.parse(fs.readFileSync(path.join(path.dirname(file), ".nin-notify.local.json"), "utf8"));
  } catch {}
  const secret = (name) => (name && (process.env[name] || local[name])) || "";

  const results = [];
  for (const ch of cfg.channels || []) {
    let err;
    if (ch.type === "telegram") {
      const token = secret(ch.token_env);
      if (!token || !ch.chat_id) err = "missing token or chat_id";
      else err = await post(`${ch.api_base || "https://api.telegram.org"}/bot${token}/sendMessage`, { chat_id: ch.chat_id, text: text.slice(0, 4000) });
    } else if (ch.type === "discord") {
      const url = secret(ch.webhook_env);
      err = url ? await post(url, { content: text.slice(0, 1900) }) : "missing webhook";
    } else if (ch.type === "slack") {
      const url = secret(ch.webhook_env);
      err = url ? await post(url, { text: text.slice(0, 3500) }) : "missing webhook";
    } else err = `unknown channel type ${ch.type}`;
    results.push([ch.type, err]);
  }
  results.project = cfg.project || path.basename(path.dirname(file));
  return results;
}

const icon = { commit: "✅ Commit", feature_done: "🚀 Feature done", release: "📦 Release", test: "🔔 Test" };
const report = (res) => res.forEach(([t, e]) => e && process.stderr.write(`nin-notify: ${t}: ${e}\n`));

async function main() {
  const argv = process.argv.slice(2);
  if (argv.length) {
    // CLI mode
    const event = argv[0];
    const body = argv.slice(1).join(" ") || "(no summary)";
    const cwd = process.cwd();
    const probe = findConfig(cwd);
    const project = probe ? (JSON.parse(fs.readFileSync(probe, "utf8")).project || path.basename(path.dirname(probe))) : path.basename(cwd);
    const res = await send(cwd, event, `${icon[event] || event} — ${project}\n${body}`);
    report(res);
    if (!probe) process.stderr.write("nin-notify: no .nin-notify.json found, nothing sent\n");
    return;
  }

  // Hook mode
  let raw = "";
  for await (const c of process.stdin) raw += c;
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return;
  }
  const cmd = String((input.tool_input && input.tool_input.command) || "");
  if (!/\bgit\s+(-\S+\s+)*commit\b/.test(cmd)) return;
  const cwd = input.cwd || process.cwd();
  if (!findConfig(cwd)) return;

  const head = git(cwd, "rev-parse", "HEAD");
  if (head.status !== 0) return;
  const hash = head.stdout.trim();
  const gd = git(cwd, "rev-parse", "--absolute-git-dir").stdout.trim();
  const marker = path.join(gd, "nin-notify-last");
  let last = "";
  try {
    last = fs.readFileSync(marker, "utf8").trim();
  } catch {}
  if (last === hash) return; // commit failed or already announced
  fs.writeFileSync(marker, hash);

  const subject = git(cwd, "log", "-1", "--format=%s").stdout.trim();
  const author = git(cwd, "log", "-1", "--format=%an").stdout.trim();
  const branch = git(cwd, "rev-parse", "--abbrev-ref", "HEAD").stdout.trim();
  const stat = git(cwd, "show", "--stat", "--format=", "HEAD").stdout.trim().split("\n").pop();
  const file = findConfig(cwd);
  let project = path.basename(path.dirname(file));
  try {
    project = JSON.parse(fs.readFileSync(file, "utf8")).project || project;
  } catch {}
  report(await send(cwd, "commit", `${icon.commit} — ${project}\n${branch} · ${hash.slice(0, 7)} · ${author}\n${subject}\n${stat}`));
}

main().catch(() => {}).finally(() => process.exit(0));
