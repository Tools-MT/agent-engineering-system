# Verification methods: details

Step by step for the methods in the skill. Statements about other software name their source and the date they
were last checked; where they rest on the author's own observation, they say so.

## Contents

Permissions and tenants · Hand-written SQL · Cases expected to be red · Cleaning up existing data in three stages ·
Measuring run with an identifier · Mutation proof · Throwaway probe · When a probe is green and still proves nothing

## Permissions and tenants (row-level security)

The question: does a query return too little because the policy is wrong, or because the tenant scope is missing?
The tenant scope is the session setting your policies read to decide which rows belong to the current tenant.

1. Coordinate first where the project shares a database: a dry run with `ROLLBACK` still runs there and holds its
   locks until the transaction ends. A read-only probe (`SELECT`) is free.
2. Connect as, or switch to, the **role the application uses at runtime**. Never use the owner connection.
3. One transaction: the same statement once without and once with the tenant scope set, then `ROLLBACK`.
4. Reading the result: zero rows without the scope and the expected rows with it means the policy is right and the
   failing call ran without a scope. Zero in both cases points to the policy or the data.

A pattern for PostgreSQL. The role, the setting and the table are examples; use the names of your project and a
test tenant, never a real customer:

```sql
BEGIN;
SET LOCAL ROLE app_runtime;                               -- the role the application connects with
SELECT count(*) FROM invoices;                            -- without the tenant scope
SELECT set_config('app.tenant_id', 'test-tenant-1', true); -- true: only for this transaction
SELECT count(*) FROM invoices;                            -- with it
ROLLBACK;
```

What misleads here, in PostgreSQL:

- **Existing rows are hidden without an error.** For `SELECT`, `UPDATE` and `DELETE`, rows the policy does not allow
  "are silently suppressed; no error is reported". Without any policy on a table with row security enabled, "a
  default-deny policy is used, meaning that no rows are visible or can be modified". Both look like "no data".
- **New rows fail on the policy before anything else.** "WITH CHECK expressions are enforced before any other
  constraints." So an `INSERT` without the tenant scope fails as a policy violation even when a required column is
  missing as well. In the author's use the error carried SQLSTATE `42501` (`insufficient_privilege`), not `23502`
  (`not_null_violation`); this code is an observation, so verify it on your version.
- **The owner connection proves nothing.** "Superusers and roles with the `BYPASSRLS` attribute always bypass the
  row security system", and "Table owners normally bypass row security as well".

Source of the quotations: PostgreSQL documentation, version 19, pages "CREATE POLICY" and "Row Security Policies";
names of the two codes: appendix "PostgreSQL Error Codes". Last checked on 27 December 2026.

## Hand-written SQL

Migrations, policies and functions. A policy can read correctly in review and still be rejected by the database,
for instance because the database parses an expression differently from how a person reads it. Reading confirms the
intention, nothing more.

1. Count beforehand: rows per table that will be touched.
2. `BEGIN`, the whole file, count again, query the new policy once in the runtime role, `ROLLBACK`.
3. The count afterwards equals the count before. Until then the plan and the report say "not verified".

The dry run holds locks while it runs; against a shared database, coordinate it first.

## Cases expected to be red

"Red until X is applied" is sometimes right, for example before a migration. But nothing behind such a case has been
checked. Once the waiting case passes, it may create a row that a later case did not expect, and a third case turns
red.

1. Each waiting case states what it waits for.
2. Afterwards the whole suite runs, not only the waiting case, and it runs before the merge.
3. A new red case is measured before its expectation is changed. Then comes the counter-check that it still turns
   red at the real fault.

## Cleaning up existing data in three stages

1. `--check`: count only, broken down by the properties that make up the problem and by where the rows come from.
2. `--dry-run`: go through the whole write path and roll back. Count with `count()`, not by adding up batches.
3. `--write`: write, then run `--check` again. The real run of a script that deletes or changes data needs the
   user's word.

These three flags are a convention for your own scripts; this plugin does not ship such a script.

Afterwards do not report "0 open". Report the count before and after with its origin. New rows after a clean-up are
no evidence against the code as long as their origin is open: they may come from another environment that still
writes to the same database.

## Measuring run with an identifier

- The measuring run sends an identifier of its own, and only requests with that identifier write measurement rows.
  Normal operation stays clean and the measurement can be attributed.
- First the current value with its conditions (region, cold or warm, which sequence), then the change, then the
  same measurement.
- Measure the sequence users experience (a visit with a page view), and next to it the worst case. Name both.

## Mutation proof

Only as an exception, when a test was written after the code:

1. The tests are committed.
2. Break the rule in the code on purpose. Check that the file really changed, for example by its checksum: a shell
   can swallow quotation marks so that the mutation never takes effect and the test stays green for the wrong reason.
3. Run the test and see it turn red. Read the message, not only the count.
4. Restore only the mutated file from its own backup, in `try`/`finally`. Never reset by checking out whole
   folders. At the end the working tree is clean.
5. Note it in the pull request.

## Throwaway probe

- Place: an empty folder in the system's temporary directory. Never the repository and never the user's settings.
  If the probe needs a setting, pass it for that one run only (in Claude Code: `--settings`).
- Record the result with version and date, remove the probe afterwards and show that it is gone.
- A probe in Claude Code itself: `claude -p` with `--output-format stream-json --verbose`, then read the first
  event of the output, which lists what the session loaded. Limit the run with `--max-turns 1` and give it empty
  input (`< /dev/null` in a POSIX shell). To keep out tools that write or reach the network, use
  `--strict-mcp-config` and a deny list in `--disallowedTools`.
- Such a run is a model call on the user's account or quota. Name the number and kind of runs beforehand; where the
  working agreements require approval per run, get it.

The flags were checked against `claude --help` and the first event was read in a run of Claude Code 2.1.358 on
27 December 2026; the run reported a cost.

## When a probe is green and still proves nothing

- **Only the good case ran.** A cost limit trusts a number nobody checked; a checking script accepts empty input as
  fine. Every example ran, none against its own promise. For each promise, write one case that breaks it and see it
  turn red once. This also holds for example code inside skills.
- **Red or green for the wrong reason.** A test is green before the fix because another check stopped earlier. On
  the red run, read the message, not only the number.
- **A field is ambiguous.** A status field with an unclear value leaves open which of two paths was taken. A value
  that is wrong on purpose settles it: if the run still passes, the other path was in effect.
- **Everything ran in the convenient folder.** A probe changes into a folder and acts there in one call; the written
  guide splits this into two calls, and the second would act on the wrong folder. Scripts take the full path as an
  argument and stop without it. Run one probe from a wrong folder.
- **Acceptance comes after the irreversible step.** If the plan checks a result only after data has been rewritten
  in production, check it beforehand instead, for instance in memory against the new values. After the step, the
  real path only confirms. This is step 5 of the skill.
- **The build has separate layers.** Something registered in one layer of a bundled build can be missing in another.
  The development server and unit tests do not show it. Prove it with a production build that is started, with the
  dependency in question switched off, and read which message appears. Two things help: register the thing where
  every entry point loads it anyway, and recognise errors by a code, not by class identity, because the same class
  can exist once per layer.
- **An assertion passes on nothing.** Every single assertion has to be seen red, not only the test as a whole. A
  check over a list is true for an empty list: if no request ever reached the stubbed endpoint, every assertion
  about "all requests" is green against the old code as well. Assert first that there was something to check.
