// Run from the repository root with: node --test
//
// Every fake credential below is assembled at run time, so that this file itself contains nothing a scanner
// would flag.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { RULES, mask, scanLine, scanText } from "../scripts/secret-scan.mjs";

const script = fileURLToPath(new URL("../scripts/secret-scan.mjs", import.meta.url));
const rules = (line) => scanLine(line).map(([rule]) => rule);
// Letters outside the hex alphabet, so that a fake never counts as a hex value by accident.
const A = (n) => "Xy7".repeat(Math.ceil(n / 3)).slice(0, n);

const FAKES = {
  "anthropic-key": `sk-${"ant"}-${A(24)}`,
  "openai-key": `sk-${"proj"}-${A(24)}`,
  "stripe-key": `sk_${"live"}_${A(20)}`,
  "google-api-key": `AI${"za"}${A(35)}`,
  "google-oauth-secret": `GOC${"SPX"}-${A(24)}`,
  "github-token": `gh${"p"}_${A(36)}`,
  "github-fine-grained-token": `github_${"pat"}_${A(30)}`,
  "slack-token": `xo${"xb"}-${A(20)}`,
  "npm-token": `np${"m"}_${A(36)}`,
  "huggingface-token": `h${"f"}_${A(32)}`,
  "aws-access-key": `AK${"IA"}${"ABCDEFGH12345678"}`,
  "azure-storage-key": `Account${"Key"}=${A(44)}`,
  "bearer-token": `Bear${"er"} ${A(30)}`,
  "private-key": `-----BEGIN ${"PRIVATE"} KEY-----`,
  jwt: `ey${"J"}${A(12)}.ey${"J"}${A(12)}.${A(12)}`,
  "url-with-password": `postgres://app:${"hunter2pass"}@db.example.test:5432/app`,
  "slack-webhook": `https://hooks.slack.com/${"services"}/T${A(8)}/B${A(8)}/${A(24)}`,
  "basic-auth-header": `Authorization: Bas${"ic"} ${A(24)}`,
  "sendgrid-key": `S${"G"}.${A(22)}.${A(43)}`,
};

test("there is one fake for every rule, so no rule goes untested", () => {
  assert.deepEqual(Object.keys(FAKES).sort(), RULES.map(([name]) => name).sort());
});

for (const [rule, value] of Object.entries(FAKES)) {
  test(`rule ${rule} finds its kind of value`, () => {
    assert.ok(rules(`value: ${value}`).includes(rule));
  });
}

test("an assignment to a telling name is found by its name", () => {
  assert.deepEqual(rules(`SESSION_${"SECRET"}=${A(32)}`), ["assignment"]);
  assert.deepEqual(rules(`"api${"Key"}": "${A(32)}"`), ["assignment"]);
});

test("a reference to a variable is not a value", () => {
  assert.deepEqual(rules(`API_${"KEY"}=process.env.PAYMENT_PROVIDER_API_KEY_FOR_BILLING`), []);
  assert.deepEqual(rules(`${"TOKEN"}_NAME: session_token_cookie_name_for_the_app`), []);
});

test("a long random value without any name is found", () => {
  assert.deepEqual(rules(`see ${A(44)} in the log`), ["long-value"]);
});

test("a long value made of hex characters with mixed case is reported once, not twice", () => {
  const value = "Ab1".repeat(15);
  assert.deepEqual(rules(`see ${value} in the log`), ["long-value"]);
});

test("long prose, paths and lower-case identifiers are not random values", () => {
  assert.deepEqual(rules("a_very_long_lower_case_identifier_that_goes_on_and_on_for_ever"), []);
  assert.deepEqual(rules(`src/components/Feature1/SomeVeryLongFileNameThatGoesOn2/index`), []);
});

test("a generated hex secret is found, a Git object name and a named hash are not", () => {
  const hex = "0a1b".repeat(8);
  assert.deepEqual(rules(`cron: ${hex}`), ["hex-value"]);
  assert.deepEqual(rules(`fixed in ${"0a1b".repeat(10)}`), []);
  assert.deepEqual(rules(`sha256: ${"0a1b".repeat(16)}`), []);
});

test("the marker skips a line, but only with a reason", () => {
  const line = `token ${FAKES["github-token"]}`;
  assert.deepEqual(rules(`${line} # secret-scan: allowed, fake value in documentation`), []);
  assert.ok(rules(`${line} # secret-scan: allowed,`).length > 0);
});

test("the report never repeats the value", () => {
  const [[, shown]] = scanLine(`x ${FAKES["github-token"]}`);
  assert.ok(!shown.includes(FAKES["github-token"]));
  assert.equal(mask("abcdefghij"), "abcd… (10 characters)");
});

test("scanText reports the line number", () => {
  const hits = scanText(`clean\nalso clean\nkey ${FAKES["npm-token"]}\n`);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].line, 3);
});

function withFolder(files, run) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "secret-scan-"));
  try {
    for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), content);
    return run(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
const cli = (args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });

test("a clean folder exits 0 and says how many files were scanned", () => {
  withFolder({ "a.md": "hello\n", "b.txt": "world\n" }, (dir) => {
    const out = cli([dir]);
    assert.equal(out.status, 0);
    assert.match(out.stdout, /Scanned 2 text files/);
  });
});

test("a folder with a credential exits 1 and names file, line and rule, masked", () => {
  withFolder({ "env.txt": `first\nGITHUB=${FAKES["github-token"]}\n` }, (dir) => {
    const out = cli([dir]);
    assert.equal(out.status, 1);
    assert.match(out.stdout, /env\.txt:2: \[github-token\]/);
    assert.ok(!out.stdout.includes(FAKES["github-token"]));
  });
});

test("a binary file is named as not scanned instead of passing silently", () => {
  withFolder({ "image.bin": Buffer.from([0x89, 0x50, 0x00, 0x01]) }, (dir) => {
    const out = cli([dir]);
    assert.equal(out.status, 0);
    assert.match(out.stdout, /skipped 1 binary files/);
    assert.match(out.stdout, /not scanned: .*image\.bin/);
  });
});

test("an unknown argument, no argument and a missing path all exit 2", () => {
  assert.equal(cli(["--stagd"]).status, 2);
  assert.equal(cli([]).status, 2);
  assert.equal(cli([path.join(os.tmpdir(), "does-not-exist-secret-scan")]).status, 2);
});

// Added after an outside reading of the script.

test("ordinary code is not reported", () => {
  assert.deepEqual(rules(`  pass${"word"}: hashedPasswordFromDatabase,`), []);
  assert.deepEqual(rules(`Authorization: Bear${"er"} YOUR_ACCESS_TOKEN_HERE`), []);
  assert.deepEqual(rules("REDIS_URL=redis:/" + "/default:${REDIS_PASSWORD}@redis:6379"), []);
  assert.deepEqual(rules("url: postgres:/" + "/app:<password>@db.example.test/app"), []);
  assert.deepEqual(rules(`checksum = "${"0a1b".repeat(16)}"`), []);
});

test("a password shorter than 24 characters is not found, and the header says so", () => {
  assert.deepEqual(rules(`DB_PASS${"WORD"}=${A(11)}`), []);
  const header = fs.readFileSync(script, "utf8").split("import ")[0];
  assert.match(header, /fewer than 24 characters/);
});

function withRepo(run) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "secret-scan-repo-"));
  const git = (...args) => spawnSync("git", args, { cwd: dir, encoding: "utf8" });
  try {
    git("init", "-q");
    git("config", "user.email", "test@example.test");
    git("config", "user.name", "Test");
    return run(dir, git);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
const staged = (dir) => spawnSync(process.execPath, [script, "--staged"], { cwd: dir, encoding: "utf8" });

test("--staged scans what is staged, even when the working file was cleaned afterwards", () => {
  withRepo((dir, git) => {
    const file = path.join(dir, "env.txt");
    fs.writeFileSync(file, `GITHUB=${FAKES["github-token"]}\n`);
    git("add", "env.txt");
    fs.writeFileSync(file, "GITHUB=\n");
    const out = staged(dir);
    assert.equal(out.status, 1, out.stdout + out.stderr);
    assert.match(out.stdout, /env\.txt:1: \[github-token\]/);
  });
});

test("--staged ignores what is only in the working file", () => {
  withRepo((dir, git) => {
    const file = path.join(dir, "env.txt");
    fs.writeFileSync(file, "GITHUB=\n");
    git("add", "env.txt");
    fs.writeFileSync(file, `GITHUB=${FAKES["github-token"]}\n`);
    const out = staged(dir);
    assert.equal(out.status, 0, out.stdout + out.stderr);
    assert.match(out.stdout, /Scanned 1 text files/);
  });
});

test("--staged outside a repository exits 2, not 0", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "secret-scan-norepo-"));
  try {
    const out = spawnSync(process.execPath, [script, "--staged"], {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, GIT_CEILING_DIRECTORIES: path.dirname(dir) },
    });
    assert.equal(out.status, 2, out.stdout + out.stderr);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("started through a symbolic link, the script still scans", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "secret-scan-link-"));
  try {
    const link = path.join(dir, "pre-commit.mjs");
    try {
      fs.symlinkSync(script, link);
    } catch {
      t.skip("symbolic links cannot be created here");
      return;
    }
    fs.writeFileSync(path.join(dir, "env.txt"), `GITHUB=${FAKES["github-token"]}\n`);
    const out = spawnSync(process.execPath, [link, path.join(dir, "env.txt")], { encoding: "utf8" });
    assert.equal(out.status, 1, out.stdout + out.stderr);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
