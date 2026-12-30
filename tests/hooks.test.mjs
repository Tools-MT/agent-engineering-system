// Run from the repository root with: node --test
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { PassThrough } from "node:stream";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildContext } from "../hooks/after-compaction.mjs";
import { git, readInput } from "../hooks/lib.mjs";
import { AFTER, BEFORE, NO_GIT, NO_UPSTREAM, WORKTREES } from "../hooks/texts.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const script = (name) => fileURLToPath(new URL(`../hooks/${name}`, import.meta.url));

/** A fake Git runner: answers from a table keyed by the first argument, null for everything else. */
const fake = (table) => (_cwd, args) => table[args[0]] ?? null;

test("without a repository the context says so and stops there", () => {
  const lines = buildContext("/nowhere", fake({}));
  assert.deepEqual(lines, [AFTER, NO_GIT]);
});

test("without a start folder Git is not asked at all", () => {
  let asked = 0;
  const lines = buildContext("", () => {
    asked++;
    return "x";
  });
  assert.equal(asked, 0);
  assert.deepEqual(lines, [AFTER, NO_GIT]);
});

test("a repository yields folder, branch, unpushed count, commits and changed files", () => {
  const lines = buildContext(
    "/repo",
    fake({
      "rev-parse": "/repo",
      "rev-list": "2",
      log: "  x1 first\n  x2 second",
      "--no-optional-locks": " M a.txt\n?? b.txt",
      worktree: "/repo x1 [main]",
    }),
  );
  assert.ok(lines.includes("Folder: /repo"));
  assert.ok(lines.includes("Not pushed: 2 commits"));
  assert.ok(lines.includes("  x1 first"));
  assert.ok(lines.includes("Not committed: 2 files"));
  assert.ok(lines.includes("   M a.txt"));
  assert.ok(!lines.includes(WORKTREES), "a single worktree is not listed");
});

test("no upstream is reported as such, not as zero", () => {
  const lines = buildContext("/repo", fake({ "rev-parse": "/repo" }));
  assert.ok(lines.includes(NO_UPSTREAM));
  assert.ok(!lines.some((l) => /^Not pushed: \d+ commits$/.test(l)));
});

test("more than fifteen changed files are cut with a count of the rest", () => {
  const status = Array.from({ length: 20 }, (_, i) => ` M f${i}.txt`).join("\n");
  const lines = buildContext("/repo", fake({ "rev-parse": "/repo", "--no-optional-locks": status }));
  assert.ok(lines.includes("Not committed: 20 files"));
  assert.ok(lines.includes("  ... 5 more"));
  assert.equal(lines.filter((l) => /^ {3}M f\d+\.txt$/.test(l)).length, 15);
});

test("several worktrees are listed under their heading", () => {
  const worktree = "/repo abc [main]\n/repo-b def [feature]";
  const lines = buildContext("/repo", fake({ "rev-parse": "/repo", worktree }));
  const at = lines.indexOf(WORKTREES);
  assert.ok(at > 0);
  assert.deepEqual(lines.slice(at + 1), ["  /repo abc [main]", "  /repo-b def [feature]"]);
});

test("the Git runner returns null when the command throws", () => {
  const out = git("/x", ["status"], () => {
    throw new Error("spawn git ENOENT");
  });
  assert.equal(out, null);
});

test("input is read as soon as the JSON is complete, without waiting for the stream to end", async () => {
  const stream = new PassThrough();
  const started = Date.now();
  const pending = readInput(5000, stream);
  stream.write('{"cwd":"/repo","hook_event_name":"SessionStart"}');
  const data = await pending; // the stream is never ended
  assert.equal(data.cwd, "/repo");
  assert.ok(Date.now() - started < 1000, "resolved long before the limit");
});

test("input that never becomes JSON resolves to null at the limit", async () => {
  const stream = new PassThrough();
  const pending = readInput(50, stream);
  stream.write("not json");
  assert.equal(await pending, null);
});

test("input that is JSON but not an object resolves to null", async () => {
  const stream = new PassThrough();
  const pending = readInput(50, stream);
  stream.end("[1,2]");
  assert.equal(await pending, null);
});

test("the hook before compaction prints its instructions and exits 0", () => {
  const out = spawnSync(process.execPath, [script("before-compaction.mjs")], { encoding: "utf8", input: "" });
  assert.equal(out.status, 0);
  assert.equal(out.stdout.trim(), BEFORE);
});

test("the hook after compaction prints valid JSON for SessionStart and exits 0", () => {
  const input = JSON.stringify({ cwd: root, hook_event_name: "SessionStart", source: "compact" });
  const out = spawnSync(process.execPath, [script("after-compaction.mjs")], { encoding: "utf8", input });
  assert.equal(out.status, 0);
  const data = JSON.parse(out.stdout);
  assert.equal(data.hookSpecificOutput.hookEventName, "SessionStart");
  assert.ok(data.hookSpecificOutput.additionalContext.startsWith(AFTER));
  assert.ok(data.hookSpecificOutput.additionalContext.length < 10000, "stays under the documented cap");
});

test("the hook after compaction survives broken input", () => {
  const out = spawnSync(process.execPath, [script("after-compaction.mjs")], { encoding: "utf8", input: "not json" });
  assert.equal(out.status, 0);
  assert.ok(JSON.parse(out.stdout).hookSpecificOutput.additionalContext.startsWith(AFTER));
});

test("hooks.json points at scripts that exist and starts them without a shell", () => {
  const config = JSON.parse(readFileSync(new URL("../hooks/hooks.json", import.meta.url), "utf8"));
  const entries = Object.values(config.hooks).flat().flatMap((group) => group.hooks);
  assert.equal(entries.length, 2);
  for (const entry of entries) {
    assert.equal(entry.command, "node");
    assert.equal(entry.args.length, 1);
    const file = entry.args[0].replace("${CLAUDE_PLUGIN_ROOT}", root);
    assert.doesNotThrow(() => execFileSync(process.execPath, ["--check", file]));
  }
});

// Added after an outside reading of the hooks.

test("a failed status is reported as not measured, never as zero files", () => {
  const lines = buildContext("/repo", fake({ "rev-parse": "/repo", "rev-list": "0" }));
  assert.ok(lines.includes("Not committed: could not be measured (Git failed or took too long)"));
  assert.ok(!lines.some((l) => /^Not committed: \d+ files$/.test(l)));
});

test("a clean repository is reported as zero files", () => {
  const lines = buildContext("/repo", fake({ "rev-parse": "/repo", "--no-optional-locks": "" }));
  assert.ok(lines.includes("Not committed: 0 files"));
});

test("status is asked without taking optional locks", () => {
  const seen = [];
  buildContext("/repo", (_cwd, args) => {
    seen.push(args.join(" "));
    return args[0] === "rev-parse" ? "/repo" : "";
  });
  assert.ok(seen.includes("--no-optional-locks status --short"));
  assert.ok(!seen.includes("status --short"));
});

test("a missing upstream and a failed command are not told apart, and the line says so", () => {
  const lines = buildContext("/repo", fake({ "rev-parse": "/repo" }));
  assert.ok(lines.includes("Not pushed: unknown (no upstream branch, or Git failed)"));
});

test("when the time budget is used up, Git is not asked again and the context says so", () => {
  let now = 0;
  let asked = 0;
  const lines = buildContext(
    "/repo",
    (_cwd, args) => {
      asked++;
      now += 4000; // every call takes four seconds
      return args[0] === "rev-parse" ? "/repo" : "x";
    },
    () => now,
  );
  assert.ok(asked <= 3, `asked ${asked} times`);
  assert.ok(lines.includes("Stopped measuring: the time budget of this hook is used up."));
});

test("a very long line is cut", () => {
  const long = `  x1 ${"word ".repeat(100)}`;
  const lines = buildContext("/repo", fake({ "rev-parse": "/repo", log: long }));
  assert.ok(lines.slice(1).every((l) => l.length <= 203), "every measured line is cut");
  assert.ok(lines.some((l) => l.endsWith("...") && l.length <= 203));
});

test("the script recognises itself as the entry point through a real path, not through a different file", async () => {
  const { isMain } = await import("../hooks/lib.mjs");
  const self = script("after-compaction.mjs");
  assert.equal(isMain(self, new URL("../hooks/after-compaction.mjs", import.meta.url).href), true);
  assert.equal(isMain(script("lib.mjs"), new URL("../hooks/after-compaction.mjs", import.meta.url).href), false);
  assert.equal(isMain(undefined, new URL("../hooks/after-compaction.mjs", import.meta.url).href), false);
});
