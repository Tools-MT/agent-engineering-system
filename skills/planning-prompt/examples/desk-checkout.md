# Example: a planning prompt for the phase desk-checkout

This case is invented for illustration.

A tool library run by volunteers has a small web app. Members reserve tools online, and volunteers hand them out
at the desk on lending evenings. The strategy session checked the state against the code and found that the desk
screen reports success and stores nothing. The user decided to build the desk first. Before the handover the
prompt was deepened with `aes:deepen-prompt`; that is where the reframing of the goal and the method come from.
Everything below the first horizontal line is the file the strategy session wrote.

What to look at:

- The goal quotes the user first. The reading that follows is marked as the strategy session's, and it reframes
  the task: not "make the button work" but "a loan exists exactly once".
- The raw material is code, counts and a paper sheet, and the prompt says what it is not.
- "Already researched" names file and line or the query, with the date, for each entry. What is not known stands
  there as not verified.
- Work on the shared database is named together with its condition, for the probe and for the tests.
- The definition of done needs neither the user's opinion nor the phase session's say-so to decide whether it is
  met. What the user still has to decide is under "To settle", and the definition of done refers to it.
- No work packages: the prompt does not say which change comes when. The rounds are a suggestion, the method names
  what must be shown, and the guard rails name limits.

---

# Planning prompt: desk-checkout (track A)

Written by the strategy session on 6 February. It rests on: the roadmap of 5 February (first phase in track A,
the phase milestone M1 depends on), the user's decision D3 of 6 February, `main` at the commit tagged `v0.6.0`.
The session may start: now. Start a fresh session in: the main checkout of the repository, with this AI model:
the strongest available one. Copy the content of the block below the line into that session, without the two
fence lines.

---

```
We are working on phase desk-checkout. Follow the skill aes:phase-workflow.

Branch: feat/desk-checkout, from main, in a worktree of its own (../toollibrary-desk-checkout)

Model: the strongest available model. The phase writes loans, the data every later phase depends on.

Process: full process.

Track and shared resources: track A. The phase will probably need the shared development database for one
migration and for dry runs. Coordinate first, as the project profile describes.

Numbering: you number your own findings, as the project profile describes.

Manual work for the user: one trial at the desk, about an hour next to one volunteer, with test members and
test tools on the test server. It is needed after round 3 and before the phase is merged. The result is still
valid at the merge, because the desk screen does not change between the trial and the merge. One trial proves
the approach. Training the other volunteers waits until shortly before milestone M1: training on a screen that
still changes would have to be repeated.

Read first: CLAUDE.md (sections "Database" and "Roles") · the project brief · the build log (last entry) ·
the decision log (entries D1 to D3) · backlog items 9 and 14 · lessons log item 4 ·
app/desk/checkout.ts, app/reservations/create.ts, db/schema/loans.ts

Goal and why: The user: "A lending evening has to work without me in the room." The strategy session's reading,
checked against the code: today a volunteer presses "hand out", the screen says done, and nothing is stored. The
task is not the button. It is the moment when two volunteers at two tablets hand out the same drill: the loan
has to be decided in one place, the database, and each screen has to say truthfully who got it. Returns, the
list of who has what, and later the reminders all depend on loans that exist exactly once.

Work from the raw material, not from summaries:
- the code of the desk handler and of the reservation that a hand-out turns into a loan, not the backlog entry
  that called the desk "done"
- the database, read-only and counts only: reservations by status, reservations whose pick-up date has passed,
  tools with more than one open reservation for the same evening
- the source of the installed database library for how it runs a transaction and how it reports a conflict,
  not its guide
- one filled-in paper lending sheet from a past evening, with the names removed (the user has them): what
  volunteers write down today is the list of cases the screen has to cover

Method:
1. A table of cases before any code. For each state of a tool (free, reserved, on loan, withdrawn for repair)
   and each action at the desk (hand out with a reservation, hand out without one, take back), one outcome.
   Every empty cell is a decision for the user. The table becomes the test, row by row.
2. The double hand-out is shown by a test with two requests at the same moment, not by an argument in a review.
3. A throwaway probe before any recommendation that depends on how the database library behaves. A dry run
   against the shared development database ends in ROLLBACK and is coordinated first, as the project profile
   describes; a read-only count is free.

Guard rails:
- "A member never sees what another member has borrowed" holds at the desk as well. What a volunteer may see
  is one of the questions below.
- No payments of any kind in this phase.
- Loans are written in one place in the code. The desk gets no write path of its own.
- Invented members and tools only, in probes, tests, the trial and screenshots.
- Only what this prompt names. Findings outside it go to the backlog with a reason.

Already researched (strategy session, 5 February, `main` at the commit tagged v0.6.0; to be re-checked):
- app/desk/checkout.ts:12-19: the handler checks the tool id and returns { ok: true }. It writes nothing.
  Read on 5 February.
- db/schema/loans.ts:8-31: the table loans has tool_id, member_id, out_at, due_at and returned_at. Nothing in
  the schema prevents two open loans for one tool. Read on 5 February.
- Counts on the shared development database, read-only, 5 February: loans 0 rows; reservations 312 rows, 41 of
  them with status open and a pick-up date in the past. Counter-check: the same connection returns 58 rows from
  tools, so the zero is real. It says nothing about lending, because no code has ever written to loans.
- app/auth/roles.ts:8: the roles are member, volunteer and admin. The browser test "volunteer opens the desk
  page" passed on 5 February with exit code 0.
- Not verified: how the installed database library reports a conflict between two writes. Its guide and its
  changelog say different things. This is an open question for your analysis, not an argument.

Rounds (a suggestion; you plan them):
1. raw material, table of cases, probes, then the decisions with the user
2. hand out and take back, following the table
3. the list at the desk of who has what

Out of scope: reminders for overdue loans (backlog item 14), damage reports, payments, a second branch,
changes to the pages members see.

Skills: the phase uses aes:phase-workflow and aes:verification-methods (throwaway probe, counter-check for the
counts). What a volunteer may read at the desk is an access rule and has no skill here; the spec states it and
the reviewer is briefed for it. The phase will probably show whether
aes:verification-methods says enough about probes under concurrent writes. No new skill is expected. Take the
skill inventory at the start (which skills fit the phase, where one is missing) and write the user's
corrections into the skill notes at once.

To settle with the user at the start: the empty cells of the table, among them: whether a volunteer may hand
out a tool without a reservation; what happens to a reservation that was never picked up; what a volunteer may
see of a member's other loans.

Already decided (do not reopen): no card payments before the second branch opens (guideline 2 in the project
brief, 3 February); volunteers get no admin rights (decision D2, 3 February); the desk before the reminders
(decision D3, the user, 6 February). Merging only on an explicit instruction for the specific pull request,
such as "merge" or "to main", one pull request at a time.

Definition of done (objective checks only: tests, counts, exit codes, outside standards):
- The table of cases is complete. Every cell has an outcome and the name of a test, and the tests were red
  before the build.
- Two hand-outs of the same tool at the same moment leave exactly one open loan, shown by a count. The request
  that lost gets an answer that says so. The test was red before the build.
- A hand-out and a return through the browser, signed in as a volunteer without admin rights, leave exactly
  one closed loan: count before, count after.
- Signed in as a volunteer, a request for the loans of a member who is not at the desk returns nothing. The
  counter-check is the request that the user's decision from "To settle" allows, and it returns rows.
- The number of reservations by status is the same before and after the migration.
- Measured against an outside standard: the desk screen at tablet width meets the WCAG 2.2 success criteria
  2.5.8 (target size) and 4.1.3 (status messages), with one piece of evidence for each.
- Gates for each round, by exit code: type check, linter, unit tests, browser tests, and the build without
  side effects that the project profile names. Tests that write run against a database of their own; on the
  shared development database only after coordination, as the project profile describes.
- Build log, backlog, lessons log (retrospective), CLAUDE.md, documents and memory are up to date, and the
  handover is written.
```
