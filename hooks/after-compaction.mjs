#!/usr/bin/env node
// SessionStart hook with the matcher "compact". Adds a reminder and the freshly measured Git state of the start
// folder to the context. Nothing is stored: a file written before compaction would be older than Git itself.

import { finish, git, isMain, readInput } from "./lib.mjs";
import { AFTER, NO_GIT, NOT_MEASURED, NO_UPSTREAM, STOPPED, WORKTREES } from "./texts.mjs";

const MAX_CHANGED = 15;
const MAX_WORKTREES = 30;
const MAX_LINE = 200;
// The hook has 20 seconds in hooks.json. Reading the input takes at most 1.5 seconds and one Git call at most 2;
// measuring stops once this budget is used, so that the result is always printed in time.
const BUDGET_MS = 8000;

const cut = (line) => (line.length > MAX_LINE ? `${line.slice(0, MAX_LINE)}...` : line);

/**
 * Builds the lines of context from the start folder.
 * @param {string} cwd
 * @param {(cwd: string, args: string[]) => string | null} run the Git runner, injected for tests
 * @param {() => number} now the clock, injected for tests
 */
export function buildContext(cwd, run = git, now = Date.now) {
  const lines = [AFTER];
  const started = now();
  const spent = () => now() - started > BUDGET_MS;
  const top = cwd ? run(cwd, ["rev-parse", "--show-toplevel"]) : null;
  if (!top) {
    lines.push(NO_GIT);
    return lines;
  }
  lines.push(cut(`Folder: ${top}`));
  // Each step runs only while there is budget left; the first step that finds none says so and ends the list.
  const steps = [
    () => lines.push(cut(`Branch: ${run(cwd, ["rev-parse", "--abbrev-ref", "HEAD"]) ?? "unknown"}`)),
    () => {
      const ahead = run(cwd, ["rev-list", "--count", "@{upstream}..HEAD"]);
      lines.push(ahead === null ? NO_UPSTREAM : `Not pushed: ${ahead} commits`);
    },
    () => {
      const log = run(cwd, ["log", "-5", "--format=  %h %s"]);
      if (log) lines.push("Last commits:", ...log.split("\n").map(cut));
    },
    () => {
      const status = run(cwd, ["--no-optional-locks", "status", "--short"]);
      if (status === null) {
        lines.push(`Not committed: ${NOT_MEASURED}`);
        return;
      }
      const changed = status.split("\n").filter(Boolean);
      lines.push(`Not committed: ${changed.length} files`);
      lines.push(...changed.slice(0, MAX_CHANGED).map((l) => cut(`  ${l}`)));
      if (changed.length > MAX_CHANGED) lines.push(`  ... ${changed.length - MAX_CHANGED} more`);
    },
    () => {
      const list = run(cwd, ["worktree", "list"]);
      const trees = list ? list.split("\n").filter(Boolean) : [];
      if (trees.length > 1) {
        lines.push(WORKTREES);
        lines.push(...trees.slice(0, MAX_WORKTREES).map((l) => cut(`  ${l}`)));
        if (trees.length > MAX_WORKTREES) lines.push(`  ... ${trees.length - MAX_WORKTREES} more`);
      }
    },
  ];
  for (const step of steps) {
    if (spent()) {
      lines.push(STOPPED);
      break;
    }
    step();
  }
  return lines;
}

async function main() {
  try {
    const input = await readInput();
    const cwd = typeof input?.cwd === "string" ? input.cwd : process.cwd();
    const additionalContext = buildContext(cwd).join("\n");
    finish(JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext } }));
  } catch (error) {
    // Fail loudly, but never block the session.
    finish(JSON.stringify({ systemMessage: `aes: the hook after compaction failed: ${error?.message ?? error}` }));
  }
}

if (isMain(process.argv[1], import.meta.url)) main();
