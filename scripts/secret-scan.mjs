#!/usr/bin/env node
// Looks for credentials in text files before they are committed or published.
//
//   node scripts/secret-scan.mjs <file or folder> [...]     scan the given paths
//   node scripts/secret-scan.mjs --staged                   scan the files staged in Git (for a pre-commit hook)
//
// Exit 0: nothing found. Exit 1: at least one hit. Exit 2: called wrongly, or a path could not be read.
// A line that carries the marker "secret-scan: allowed, <reason>" is skipped.
//
// Limits, stated plainly: the scan knows a number of token formats, assignments to names such as KEY, SECRET,
// TOKEN and PASSWORD, and long random-looking values. It does not see: a value of fewer than 24 characters, even
// under a telling name; a value with characters outside letters, digits and _-+=~./ ; a secret split over several
// lines; anything inside binary files, archives, PDFs and office documents; token formats it does not know. A
// clean result means "nothing this scan recognises", not "no secret".
//
// As a pre-commit hook: call it with --staged from a hook you set up yourself. It then reads the staged content
// from the Git index, not the working files. To check a commit message, pass the message file as a path, for
// example in a commit-msg hook.

import { execFileSync } from "node:child_process";
import fs, { realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const RULES = [
  ["anthropic-key", /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ["openai-key", /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}/],
  ["stripe-key", /\b[sr]k_(?:live|test)_[A-Za-z0-9]{16,}/],
  ["google-api-key", /\bAIza[0-9A-Za-z_-]{35}/],
  ["google-oauth-secret", /\bGOCSPX-[A-Za-z0-9_-]{20,}/],
  ["github-token", /\bgh[pousr]_[A-Za-z0-9]{36,}/],
  ["github-fine-grained-token", /\bgithub_pat_[A-Za-z0-9_]{22,}/],
  ["slack-token", /\bxox[abposr]-[A-Za-z0-9-]{10,}/],
  ["npm-token", /\bnpm_[A-Za-z0-9]{36,}/],
  ["huggingface-token", /\bhf_[A-Za-z0-9]{30,}/],
  ["aws-access-key", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["azure-storage-key", /AccountKey=[A-Za-z0-9+/=]{40,}/],
  ["bearer-token", /\bBearer\s+([A-Za-z0-9._~+/=-]{20,})/],
  ["basic-auth-header", /\bAuthorization:\s*Basic\s+([A-Za-z0-9+/=]{16,})/i],
  ["slack-webhook", /hooks\.slack\.com\/services\/[A-Za-z0-9]+\/[A-Za-z0-9]+\/[A-Za-z0-9]{16,}/],
  ["sendgrid-key", /\bSG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}/],
  ["private-key", /-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["url-with-password", /\b[a-z][a-z0-9+.-]*:\/\/[^\s:@/'"`]+:([^\s@/'"`]{3,})@[^\s]+/i],
];

// NAME = value, where the name says what it holds. The value is group 1.
const ASSIGNMENT =
  /\b[A-Z0-9_]*(?:API_?KEY|_KEY|SECRET|TOKEN|PASSWORD|CREDENTIAL)[A-Z0-9_]*["']?\s*[:=]\s*["']?([A-Za-z0-9_\-+=~./]{24,})/i;
// A long value that stands alone: 40 or more characters from the base64 alphabet.
const LONG_VALUE = /(?<![A-Za-z0-9_+/.:-])[A-Za-z0-9_+/-]{40,}={0,2}(?![A-Za-z0-9_+=/.-])/g;
// Hex from 32 characters, the usual form of a generated secret.
const HEX_VALUE = /(?<![0-9A-Za-z])[0-9a-f]{32,}(?![0-9A-Za-z])/gi;

// Not a value but a reference to one: the name of an environment variable, or access to it in code.
const REFERENCE = /^(?:[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+|(?:process\.env|import\.meta\.env|os\.environ|env)\.[A-Za-z0-9_.]+)$/;
// Lower-case words joined by separators: a name (a storage key, a cookie), not a value.
const PLAIN_NAME = /^[a-z]+(?:[_./-][a-z]+)+$/;
// Checksums of included files in HTML are not secrets.
const INTEGRITY = /^sha(?:256|384|512)-/;
const HASH_WORD_BEFORE = /\b(?:sha(?:1|256|384|512)?|hash|digest|checksum|commit|merge|rev|blob|tree|object)[\s:=#`'"(-]{0,4}$/i;
export const ALLOWED = /secret-scan:\s*allowed\s*,\s*\S/;

const mixed = (value) => /[a-z]/.test(value) && /[A-Z]/.test(value) && /[0-9]/.test(value);
// Letters only: an identifier in code, not a value.
const IDENTIFIER = /^[A-Za-z]+$/;
// A variable to be filled in, or a stand-in in documentation.
const PLACEHOLDER = /\$\{|^\$[A-Za-z_]|^<[^>]*>$|^(?:your|my|example|placeholder|change_?me|todo|x{4,})/i;
const harmless = (value) =>
  REFERENCE.test(value) || PLAIN_NAME.test(value) || INTEGRITY.test(value) || IDENTIFIER.test(value) || PLACEHOLDER.test(value);

/** Masks a value for the report: the first four characters and the length. */
export const mask = (value) => `${value.slice(0, 4)}… (${value.length} characters)`;

/**
 * Scans one line. Returns the hits as [rule, masked value] pairs.
 * @param {string} line
 */
export function scanLine(line) {
  if (ALLOWED.test(line)) return [];
  const hits = [];
  for (const [name, pattern] of RULES) {
    const m = pattern.exec(line);
    // Where a rule captures the secret part, a reference or a stand-in in its place is not a hit.
    if (m && !(m[1] !== undefined && harmless(m[1]))) hits.push([name, mask(m[0])]);
  }
  const assigned = ASSIGNMENT.exec(line);
  if (assigned && !harmless(assigned[1])) hits.push(["assignment", mask(assigned[1])]);
  if (hits.length > 0) return hits;
  for (const m of line.matchAll(LONG_VALUE)) {
    // Paths and prose are long as well; a random value mixes upper case, lower case and digits.
    if (!harmless(m[0]) && mixed(m[0]) && !m[0].includes("/")) hits.push(["long-value", mask(m[0])]);
  }
  const reported = hits.length > 0;
  for (const m of line.matchAll(HEX_VALUE)) {
    // A value already reported as a long value is not reported a second time.
    if (reported) break;
    // Exactly 40 hex characters is the length of a Git object name; a hash named as such is not a secret either.
    if (m[0].length === 40 || HASH_WORD_BEFORE.test(line.slice(0, m.index))) continue;
    hits.push(["hex-value", mask(m[0])]);
  }
  return hits;
}

/** Scans a text. Returns hits as { line, rule, value }. */
export function scanText(text) {
  const hits = [];
  text.split(/\r?\n/).forEach((line, i) => {
    for (const [rule, value] of scanLine(line)) hits.push({ line: i + 1, rule, value });
  });
  return hits;
}

function filesUnder(target) {
  const stat = fs.statSync(target);
  if (stat.isFile()) return [target];
  const list = [];
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    list.push(...filesUnder(path.join(target, entry.name)));
  }
  return list;
}

function main(argv) {
  const flags = argv.filter((a) => a.startsWith("--"));
  const paths = argv.filter((a) => !a.startsWith("--"));
  const unknown = flags.filter((f) => f !== "--staged");
  if (unknown.length > 0 || (flags.length === 0 && paths.length === 0) || (flags.length > 0 && paths.length > 0)) {
    console.error("Usage: node secret-scan.mjs <file or folder> [...]   or   node secret-scan.mjs --staged");
    if (unknown.length > 0) console.error(`Unknown argument: ${unknown.join(", ")}`);
    return 2;
  }
  let files;
  try {
    if (flags.includes("--staged")) {
      const out = execFileSync("git", ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"], { encoding: "utf8" });
      files = out.split("\0").filter(Boolean);
    } else {
      files = paths.flatMap(filesUnder);
    }
  } catch (error) {
    console.error(`Could not list the files: ${error.message}`);
    return 2;
  }
  const hits = [];
  const skipped = [];
  let scanned = 0;
  const fromIndex = flags.includes("--staged");
  for (const file of files) {
    let buffer;
    try {
      // With --staged the content comes from the index: what will be committed, not what is in the working file.
      buffer = fromIndex ? execFileSync("git", ["show", `:${file}`], { maxBuffer: 64 * 1024 * 1024 }) : fs.readFileSync(file);
    } catch (error) {
      console.error(`Could not read ${file}: ${error.message}`);
      return 2;
    }
    if (buffer.includes(0)) {
      skipped.push(file);
      continue;
    }
    scanned++;
    for (const hit of scanText(buffer.toString("utf8"))) hits.push({ file, ...hit });
  }
  console.log(`Scanned ${scanned} text files; skipped ${skipped.length} binary files.`);
  for (const file of skipped) console.log(`  not scanned: ${file}`);
  if (hits.length === 0) {
    console.log("Nothing this scan recognises. That is not the same as no secret; see the limits at the top of the script.");
    return 0;
  }
  console.log(`${hits.length} hits:`);
  for (const h of hits) console.log(`  ${h.file}:${h.line}: [${h.rule}] ${h.value}`);
  return 1;
}

// Both paths are resolved, so that a symbolic link to this script (a linked Git hook, for instance) still runs it.
function isMain() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}
if (isMain()) process.exit(main(process.argv.slice(2)));
