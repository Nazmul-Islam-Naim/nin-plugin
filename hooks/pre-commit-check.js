// PreToolUse(Bash): before `git commit`, run the project's tests; block the commit if they fail.
// Skip once with NIN_SKIP_PRECOMMIT=1 in the command, e.g. `NIN_SKIP_PRECOMMIT=1 git commit ...`.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return;
  }
  const cmd = String((input.tool_input && input.tool_input.command) || "");
  if (!/\bgit\s+(-\S+\s+)*commit\b/.test(cmd) || /NIN_SKIP_PRECOMMIT=1/.test(cmd)) return;

  const cwd = input.cwd || process.cwd();
  const has = (f) => fs.existsSync(path.join(cwd, f));
  const jobs = [];

  if (has("package.json")) {
    let scripts = {};
    try {
      scripts = JSON.parse(fs.readFileSync(path.join(cwd, "package.json"), "utf8")).scripts || {};
    } catch {}
    const real = (s) => s && !/no test specified/.test(s);
    if (real(scripts.lint)) jobs.push(["npm", ["run", "lint", "--silent"]]);
    if (real(scripts.test)) jobs.push(["npm", ["test", "--silent"]]);
  }
  if (has("artisan")) jobs.push(["php", ["artisan", "test"]]);
  else if (has("pytest.ini") || has("pyproject.toml") || has("requirements.txt")) {
    if (has("tests") || has("test")) jobs.push(["python", ["-m", "pytest", "-q"]]);
  }
  if (has("pubspec.yaml") && has("test")) jobs.push(["flutter", ["test"]]);

  for (const [bin, args] of jobs) {
    // one command string + shell avoids npm.cmd EINVAL on Windows and the args-with-shell warning
    const r = spawnSync(`${bin} ${args.join(" ")}`, { cwd, encoding: "utf8", shell: true, timeout: 280000 });
    // ponytail: a tool that is not installed (spawn error) is skipped, not treated as a failure
    if (r.error || r.status === 127 || /is not recognized|command not found/.test(r.stderr || "")) continue;
    if (r.status !== 0) {
      const tail = ((r.stdout || "") + (r.stderr || "")).split("\n").slice(-25).join("\n");
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "deny",
            permissionDecisionReason:
              `Commit blocked: \`${bin} ${args.join(" ")}\` failed. Fix it, then commit again (skip once with NIN_SKIP_PRECOMMIT=1 only if the user asks).\n${tail}`,
          },
        })
      );
      return;
    }
  }
});
