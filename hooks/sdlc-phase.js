// SessionStart: tell Claude which SDLC phase the project is in and the next step, from docs/specs.
const fs = require("fs");
const path = require("path");

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let cwd = process.cwd();
  try {
    cwd = JSON.parse(raw).cwd || cwd;
  } catch {}
  const root = path.join(cwd, "docs", "specs");
  const list = (d) => {
    try {
      return fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith(".md"));
    } catch {
      return [];
    }
  };
  const docs = path.join(cwd, "docs");
  const has = (...p) => fs.existsSync(path.join(docs, ...p));
  if (!has("specs") && !has("analysis")) return; // not an nin-plugin project: stay silent

  const specs = list("specs");
  const status = (f) => {
    const m = fs.readFileSync(path.join(root, "specs", f), "utf8").match(/^status:\s*(\w+)/m);
    return m ? m[1] : "draft";
  };
  const built = specs.filter((f) => status(f) === "built").length;
  const plans = list("test-plans").length;
  const reports = list("test-reports").length;

  let phase, next;
  if (!specs.length) {
    phase = "Analysis";
    next = has("analysis")
      ? "requirement-to-spec বা prd-to-requirements দিয়ে spec লেখো"
      : "/nin-plugin:feasibility দিয়ে feasibility study করো";
  } else if (!built && !has("design", "architecture.md")) {
    phase = "Design";
    next = "/nin-plugin:system-design দিয়ে architecture ও ER design করো";
  } else if (built < specs.length) {
    phase = "Development";
    next = "/nin-plugin:build-spec দিয়ে বাকি spec build করো";
  } else if (plans < specs.length || reports < specs.length) {
    phase = "Testing";
    next = "/nin-plugin:write-tests ও /nin-plugin:manual-test চালাও";
  } else {
    phase = "Deployment/Maintenance";
    next = "/nin-plugin:release দিয়ে release করো; bug এলে /nin-plugin:triage";
  }

  const msg = `SDLC status: phase = ${phase}. Specs ${specs.length} (built ${built}), test plans ${plans}, test reports ${reports}. Suggested next step: ${next}. Mention this to the user in one short Bangla line at the start only if relevant.`;
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: msg } }));
});
