// Shared parts of the two compaction hooks. No dependencies, nothing is stored, no network calls.

import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * Reads the hook input from stdin. Resolves as soon as the text parses as JSON, when stdin ends, or after
 * `limitMs`, whichever comes first, so the hook never waits for a stream that stays open.
 * @returns {Promise<Record<string, unknown> | null>} the parsed object, or null if there was none
 */
export function readInput(limitMs = 1500, stream = process.stdin) {
  return new Promise((resolve) => {
    let raw = "";
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      stream.pause();
      try {
        const data = JSON.parse(raw);
        resolve(data && typeof data === "object" && !Array.isArray(data) ? data : null);
      } catch {
        resolve(null);
      }
    };
    const timer = setTimeout(finish, limitMs);
    stream.setEncoding("utf8");
    stream.on("data", (chunk) => {
      raw += chunk;
      try {
        JSON.parse(raw);
        finish();
      } catch {
        // not complete yet
      }
    });
    stream.on("end", finish);
    stream.on("error", finish);
  });
}

/**
 * Runs a Git command in `cwd`. Returns the trimmed output, or null when Git is missing, the folder is not a
 * repository, or the command fails or takes too long. Null means "not measured", never "nothing there".
 */
export function git(cwd, args, run = execFileSync) {
  try {
    const out = run("git", ["-C", cwd, ...args], {
      encoding: "utf8",
      timeout: 2000,
      stdio: ["ignore", "pipe", "ignore"],
      windowsHide: true,
    });
    return String(out).trim();
  } catch {
    return null;
  }
}

/**
 * True when the file at `moduleUrl` is the script Node was started with. Both sides are resolved to their real
 * path, so a symbolic link to the script counts as the script; otherwise a linked hook would exit without running.
 */
export function isMain(argvPath, moduleUrl) {
  if (!argvPath) return false;
  try {
    return realpathSync(argvPath) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return false;
  }
}

/** Writes text to stdout and ends the process once it is flushed. */
export function finish(text) {
  process.stdout.write(text, () => process.exit(0));
}
