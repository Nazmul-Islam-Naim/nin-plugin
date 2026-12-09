// PreToolUse(Write|Edit|Bash): block writing or committing secret files (.env, keys, credentials).
const { spawnSync } = require("child_process");
const path = require("path");

const SAFE = /^\.env\.(example|sample|template|dist)$/i;
const SECRET = /^(\.env(\..+)?|\.nin-notify\.local\.json|id_rsa|id_ed25519|credentials\.json|service-account.*\.json|.+\.(pem|key|p12|pfx|keystore|jks))$/i;
const isSecret = (f) => {
  const b = path.basename(String(f).replace(/[\\]/g, "/"));
  return !SAFE.test(b) && SECRET.test(b);
};

const deny = (why) =>
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: why },
    })
  );

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return;
  }
  const t = input.tool_input || {};

  if (t.file_path) {
    if (isSecret(t.file_path)) deny(`Blocked: ${t.file_path} looks like a secret file. Put secrets in the user's own environment; write only a .env.example with empty values.`);
    return;
  }

  const cmd = String(t.command || "");
  const add = cmd.match(/\bgit\s+add\s+(.+)/);
  if (add) {
    const bad = add[1].split(/\s+/).find((a) => !a.startsWith("-") && isSecret(a));
    if (bad) return deny(`Blocked: \`git add ${bad}\` stages a secret file. Add it to .gitignore instead.`);
  }
  if (/\bgit\s+(-\S+\s+)*commit\b/.test(cmd)) {
    const r = spawnSync("git", ["diff", "--cached", "--name-only"], { cwd: input.cwd || process.cwd(), encoding: "utf8" });
    const bad = (r.stdout || "").split("\n").filter(Boolean).find(isSecret);
    if (bad) deny(`Blocked: ${bad} is staged and looks like a secret. Unstage it (git restore --staged ${bad}) and add it to .gitignore.`);
  }
});
