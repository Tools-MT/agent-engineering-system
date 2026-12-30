---
name: verification-methods
description: Shows how to prove a claim and what the proof actually covers. Use when a result is about to be reported as verified, fixed, live or absent - an empty search or zero rows before something is deleted, numbers that look too uniform (the same everywhere, exactly the batch size), a dependency or framework upgrade, row-level-security or tenant permissions that return too little, a check that passes from the command line while users see something else, a data clean-up script, a first-time installation that never ran. Provides the counter-check for empty results, the throwaway probe against a package or service, and "inconclusive" instead of "not there". Does not cover reviewing a diff, finding the cause of a bug or designing a whole test suite.
---

# Verification methods

A piece of evidence shows exactly what was measured under its conditions, and nothing more. The expensive mistakes
are rarely wrong measurements. They are correct measurements under the wrong condition: through a command-line
client instead of the browser, through a development override instead of the live version, with a cookie instead
of without.

Two terms used throughout. The **live version** is what users actually reach or install. A **development override**
is any flag or setting that loads a local or special build instead, such as loading a plugin from a local folder or
pointing a client at a preview.

The working agreements (`templates/working-agreements.md`) say *that* claims are backed by evidence; this skill says
*how*. What has to be proven is the business of the skill or the rules for the subject at hand, for example the
project's rules for access and security. Paths that begin with `templates/` are relative to the root of this
plugin, two levels above this file.

## The statement first, then the evidence

1. **Write out the statement** that is to be proven, as a full sentence. "In production, without a development
   override, the export page shows the new column" can be checked. "The export works" cannot.
2. **Put the conditions of the statement next to the conditions of the measurement:** version, place (local,
   production, another project), path (browser or command-line client, with or without a cookie, development
   override or live version), state of the data, point in time. If one differs, the measurement does not prove the
   statement.
3. **Measure the goal, not the exit code.** Exit 0 means nothing went wrong. Whether the right thing happened shows
   in the target state, such as the version in the lockfile and the warning that is gone.
4. **Run a counter-check** for every "not there", "not found" and "0": the same query against a case that must
   exist. Only when that one hits does the empty result mean something. See
   [the example](examples/empty-result.md).
5. **Measure acceptance as soon as the data exists,** not after the step that cannot be undone.

## Methods

- **Throwaway probe at the package or the service,** before a recommendation or a build depends on how a framework
  behaves. Read the place in the installed package (file and line), or build a small probe in a throwaway folder and
  remove it afterwards. A framework may strip a header before your code sees it, or apply a convention to one folder
  only; neither is visible from your own code. "It says so in the backlog" or "it says so in the project notes" does
  not rule anything out.
- **Pin the current behaviour in tests** before a major upgrade or a refactoring: write tests that pass against the
  current behaviour and would fail if it changed. After the upgrade they pass unmodified, or every difference is
  explained.
- **Permissions and tenants.** Run the same SQL statement as the role the application connects with at runtime,
  once without and once with the tenant scope set (the session setting your row-level-security policies read), in a
  transaction that ends in `ROLLBACK`. Never with the owner connection: it bypasses the policies and "proves"
  everything. In PostgreSQL, without the tenant scope `SELECT`, `UPDATE` and `DELETE` silently see zero rows, and an
  `INSERT` fails with a permission error, not with a missing-value error. A dry run with `ROLLBACK` against a shared
  database still runs there and holds locks while it runs, so coordinate it first; a read-only probe is free. Steps,
  SQL pattern and sources: [references/details.md](references/details.md).
- **Hand-written SQL counts as unverified** until it has run once, in full, against the existing data: in a
  transaction with `ROLLBACK`, with a count before and after. Reading is not enough, not even a reviewer's reading.
  Steps: [references/details.md](references/details.md).
- **Measure on the real path.** Through the browser if users take the browser: a check with a command-line client
  can pass while every browser request is dropped. Measure the sequence a visitor goes through, not the coldest
  single call, and the live version after the merge, not a development override. Give measuring runs an identifier
  so that only they write measurement rows. Measure first, change second.
- **A path that never ran is measured from its real initial state** before it counts as finished: installation,
  first-time setup, migration from zero. Tests whose preconditions come from the existing system do not prove it. A
  suite can be green against a database in which someone once created an extension by hand, while every fresh
  installation fails at an early migration. Rebuild the initial state as a throwaway (an empty database branch, a
  fresh container), run a second time after the fix without the workaround, then delete it. If that costs money, ask
  the user per run.
- **If a service's documentation contradicts itself and no probe is possible,** believe neither page. Shape the
  design so that it does not depend on the disputed point, and write down the limit ("not measured on the service").
- **Against production, one request at a time with a pause,** never in a polling loop. A burst of requests can look
  like an attack to a platform's abuse protection, which may then block further requests, including legitimate
  ones. Wait for a deployment through its deploy status, not by fetching the site.
- **"Inconclusive" instead of "not there".** Every negative finding names its preconditions (page loaded, readable,
  consent given, tenant scope set, query complete) and shows that they were met. Otherwise the finding is
  "inconclusive". Write one test per precondition in which only that precondition is missing. When a check has to
  pick one of several equal candidates, it picks by a stated property, never by the order in which they happen to
  arrive; otherwise the result changes between runs.
- **Counting and existing data.** Classify first, then change: not every call that looks suspicious is wrong, and a
  blanket change breaks the correct ones. Clean up in three stages, `--check`, `--dry-run`, `--write`, each with a
  broken-down count. A dry run counts with `count()`, not by adding up batches, or it reports exactly the batch
  size. Counts state where the rows come from, because more than one environment may write to a shared database.
  Before a new run, compare with the last one; every step backwards becomes a check of its own.
- **Check the measuring tool first,** against a known case. Uniform results (the same rate everywhere, exactly the
  batch size) point to a fault in the measurement, not in what is measured. Try every search pattern once against a
  known value; if a search list mixes literal entries and regular expressions, try one of each kind. A checking
  tool says what it checked and stops at an argument it does not know; otherwise "clean" and "called wrongly" look
  the same.
- **Measure platform behaviour on the platform.** What hosting or the runtime contributes (the status of a rewrite,
  how static files are served) is proven only by a request there. Locally the same code can answer differently.
  Before measuring, switch off load that the measuring tool itself causes (software rendering in a headless test
  browser, for instance), and name it in the evidence. The same holds for separate layers of a bundled build:
  something registered in one layer can be missing in another.
- **Test first, see it fail, for each assertion.** Green against the old code proves nothing. If that was skipped,
  only a mutation proof counts: break the rule on purpose, see the test turn red, restore. For each promise, write
  one case that breaks it, and on the red run read the message, not only the count. Steps and examples, including
  probes that are green and still prove nothing: [references/details.md](references/details.md).
- **A green test refutes a finding only for its own condition.** Before "cannot reproduce", change the size, the
  speed and the state.
- **A case that is expected to be red is a gap in the run.** As soon as it should be green, the whole suite runs.
  If another case turns red, measure first, then change the expectation, then run the counter-check.

## What the user checks, what the agent measures

- What the agent can measure, it measures. The test guide (the manual checklist the agent hands the user at the end
  of a round of work) contains only what needs the user's eyes, judgement or accounts. Buttons, messages on
  incomplete input, saving and counting are checked by the agent in a browser test against invented data.
- The user's "looks good" proves only what the user saw. If the claim is about something that appears in the
  server's terminal output, only the log proves it: clear the development cache, start the server so that its output
  goes to a log file, and quote the line.
- A check page shows exactly the value under test, visibly marked, and fails loudly when the value is missing.
- Tables and matrices for the user are complete, with no rows dropped silently.

## Writing down the result

One line per piece of evidence, as in the section "Already verified" of a test guide:

| What | Result | Conditions |
| --- | --- | --- |
| the statement as a sentence | number, exit code or location (`file:line`) | version, place, path, date; limit of the measurement; where the evidence is stored |

Store the raw output in the folder your project keeps for evidence, without secrets: values masked, signatures and
identifiers removed. If the project has no such folder, ask the user where it should go.

## What not to do

- **Do not hand the user a check that a machine can run.** A list of click-through checks for the user is a sign
  that a browser test is missing.
- **Do not report an uncertain finding as a result.** A source that was read only in part counts as "not read in
  full", and when in doubt the finding is "inconclusive".
- **Do not mistake the most convenient measuring path for the real one.** A cold call from the command line is the
  worst case, not what a visitor experiences. Measure the visit, and name the worst case next to it.
- **Do not leave rows out of an overview.**
- **Do not prove a claim about the live version with a development override.**
- **Do not report "no hit" without a counter-check.**

## Example

- [examples/empty-result.md](examples/empty-result.md): an invented case. An empty query result is about to be
  reported as "not there"; the counter-check shows that the query could not have found anything, and what it takes
  before the empty result means something.
