# Example: the head of a spec, one row of the plan, and the test guide of a round

This case is invented for illustration.

A team keeps its handbook in a small web application. The search of that handbook is to change. Part 1 is the head
of the spec: the decisions on top, the goal in one paragraph, and starting values measured before the build. Part 2
is one row of the implementation plan with the two commits that belong to it. Part 3 is the test guide of the
first round. What the agent could measure is under "Already verified"; the guide itself keeps only what needs the
user's judgement. Part 4 is the "Round done" message that hands the round to the user.

---

## Part 1: the head of the spec

**Search leaves out archived pages: spec**

> **Status:** approved by the user on 14 March 2025. Round 1 is built and waits for the user's verdict. Planning
> prompt, implementation plan and test guide are in the same folder. Branch `feat/search-archived`, in a worktree
> next to the main checkout; the pull request is open as a draft. Evidence: the evidence folder, subfolder
> `search-archived`.

### Decisions

| No. | Question | Decision | Who, when |
| --- | --- | --- | --- |
| 1 | What does "archived" mean for the search? (see "Goal") | **As proposed:** a page counts as archived only when it was archived itself; pages below an archived page stay findable; drafts are not "archived" | the user, 13 March 2025 |
| 2 | Default of the search | **Archived pages are left out.** A switch "Include archived" brings them back, each marked "Archived" | the user, 13 March 2025 |
| 3 | Where the filter runs. The first option, "by the archive flag stored in the search index", was marked "not verified, probe follows" | **Filter at query time against the page table.** The throwaway probe refuted the first option before the plan was written: the index takes over the flag only with its nightly rebuild, so a page archived today would stay in the results until tomorrow | the user, 14 March 2025, after the probe |
| 4 | Number above the result list | **It counts what is shown,** so it becomes smaller for most queries | the user, 13 March 2025 |
| 5 | Spec and implementation plan | **Approved, build** | the user, 14 March 2025 |
| 6 | Review of round 1, finding 1 (medium severity, small effort): the switch is reset on the second page of results | **Fix now:** keep the switch in the address of the page | the user, 20 March 2025 |
| 7 | Review of round 1, finding 2 (low severity, medium effort): the menu entry "Archive" has no keyboard shortcut | **Not in this phase:** backlog | the user, 20 March 2025 |
| 8 | Review of round 1, finding 3 (low severity, small effort): the label "Archived" has little contrast in dark mode | **Decide at the running page** (test guide, step 2) | the user, 20 March 2025 |

### Goal

A search in the handbook shows only current pages unless the reader asks for more. "Archived" means that the page
itself was moved to the archive. Three boundary cases, taken from the handbook as it is today, fix the term. A
current page below an archived parent stays findable. A page restored from the archive is findable again with the
next search, not the next day. A draft that was never published is not "archived" and follows its own rule: only
its author sees it.

### Starting values (before the build, 12 March 2025)

Tool: a browser test script, kept in the evidence folder. For each query it opens a fresh browser session, signs
in with the throwaway account `reader@handbook-test.example` in the seeded test workspace `handbook-test` (40
invented pages, 11 of them archived), types the query, waits for the result list and records the first five
results. Search statistics are blocked for the run, so that the measurement writes nothing into shared data.

| Query | Archived pages among the first five results |
| --- | --- |
| `onboarding` | 2 |
| `expenses` | 1 |
| `holiday` | 3 |
| `release checklist` | 0 |
| `vpn` | 1 |
| `office keys` | 2 |

**5 of 6 queries show at least one archived page among the first five results.** Conditions: a local production
build of the main branch as it was on 12 March 2025, a headless browser, the test workspace as seeded, the search
index rebuilt directly before the run.

---

## Part 2: one row of the implementation plan, and its two commits

**Round 1: the search leaves archived pages out, and a switch brings them back.** Pull request: the one pull
request of the phase.

| Work package | What | Gate | Sibling line |
| --- | --- | --- | --- |
| 1.2 | Filter archived pages at query time | `npm run test:search` ends with exit 0, and its report lists the three new cases for archived pages | Where else are pages listed for readers? `rg -n -F "listPages(" src/` found 4 places in the analysis: the search, the quick search in the header, the sitemap export, the page list for administrators. The first two need the filter, the export has it, the fourth shows archived pages on purpose |

The red test is a commit of its own:

```text
test(search): archived pages are left out of the default results

Red on purpose. npm run test:search → exit 1; 3 of 12 fail, the three new cases.
```

The green commit follows. It carries the gate and the sibling line, written from the output of the commands:

```text
feat(search): filter archived pages at query time

Gate: npm run test:search → exit 0, 12 of 12. npm run typecheck → exit 0.
Where else does this mechanism exist? Every place that lists pages for readers.
Siblings: rg -n -F "listPages(" src/ → 4 hits.
  src/search/query.ts:38       fixed here
  src/header/quick-search.ts:17  same gap, fixed here
  src/export/sitemap.ts:22     already filters
  src/admin/pages.ts:51        lists archived pages on purpose (spec, decision 2)
```

Both commits are pushed together. The pull request names the hash of the red commit as it is after the last
rebase. A work package that only added something new would write `Siblings: none, new mechanism`.

The evidence folder of the round holds one log per gate and this overview:

```text
search-archived/round-1/overview.md

gate                 command                                  exit
type check           npm run typecheck                        0
linter, 7 files      npm run lint -- src/search src/header    0
search suite         npm run test:search                      0
permissions suite    npm run test:permissions                 0
link check           npm run check:links                      0
build, no effects    npm run build:local                      0

Each log holds the full output and ends with a line such as EXIT=0.
```

---

## Part 3: the test guide of round 1

**Search leaves out archived pages: test guide for the user, round 1**

> Based on the spec above and on the implementation plan. This guide covers only what needs your eyes and your
> judgement. The agent has measured everything else (section "Already verified").
>
> Warning: step 3 archives a page. Do it only in the test workspace `handbook-test`. In your own workspace it
> would hide a real page from your colleagues.

### What this is about

Until now the search mixed archived pages into its results. Measured on 12 March 2025 in the test workspace: 5 of
6 queries showed at least one archived page among the first five results.

Now:

- **The search leaves archived pages out.** The switch "Include archived" below the search field brings them
  back, each marked with the label "Archived".
- **The number above the results is smaller for most queries.** That is intended: it counts what is shown (spec,
  decision 4).
- **A page that was archived disappears from the search at once,** not the next day.

You check whether the switch and the label can be understood and read, and whether the message after archiving
says the right thing. About 10 minutes.

### Preparation

- The agent has started the server in the worktree. Its address is `http://localhost:4310`.
- Sign in with the throwaway account `editor@handbook-test.example`. The test workspace signs throwaway accounts
  in without a password.
- **Use the test workspace, not your own.** Your own workspace has no archived pages. Every search there looks
  right before and after the change, and you would see nothing of it.
- Light and dark mode: the entry "Appearance" in the menu behind your initials, at the top right.

### Step 1: the switch

- **What to do:** open `http://localhost:4310/search` and search for:

  ```text
  holiday
  ```

  Below the search field, on the right, is the switch **"Include archived"**.
- **The agent's first check:** approve. The wording uses the word the handbook itself uses for the archive.
- **How to judge it:** is it clear from the wording alone what the switch does, without reading the help?
- **What each choice leads to:** yes, and the wording stays. No, and the agent replaces it and shows you the
  switch again in this round.
- **Checked against:** spec, decision 2.
- **What a comment of yours is used for:** write the wording you would expect. The agent uses it verbatim.

Known issue, already in the backlog: in a narrow window the switch wraps onto a line of its own. You do not need
to judge that here.

### Step 2: the label "Archived"

- **What to do:** turn the switch on. Three results now carry the grey label **"Archived"** to the right of their
  title. Look at them in light and in dark mode.
- **The agent's first check:** look at it yourself. The measured contrast in dark mode is low, but whether the
  label is readable enough is your call.
- **How to judge it:** can you tell archived results from current ones at a glance, in both modes?
- **What each choice leads to:** yes, and the label stays as it is. No, and the agent shows two stronger variants
  at the running page for you to choose from.
- **Checked against:** review of round 1, finding 3 (spec, decision 8).
- **What a comment of yours is used for:** say in which mode the label fails. Only that mode is changed.

### Step 3: the message after archiving

- **What to do:** open the result "Holiday rules (old)". In the menu with the three dots at the top right, choose
  **"Archive"**. A message appears at the bottom left: "Page archived. It no longer appears in search unless
  'Include archived' is on."
- **The agent's first check:** approve. The sentence names what happened and how to undo its effect in the search.
- **How to judge it:** does the sentence tell a colleague who has never heard of the archive what just happened?
- **What each choice leads to:** yes, and the sentence stays. No, and the agent replaces it and shows the message
  again in this round.
- **Checked against:** spec, decision 1, for the meaning of "archived".
- **What a comment of yours is used for:** write the sentence you would expect. The agent uses it verbatim.

### Already verified (by the agent, with conditions)

Evidence: the evidence folder, subfolder `search-archived/round-1`.

| What | Result | Conditions |
| --- | --- | --- |
| Starting values, before | 5 of 6 queries show archived pages among the first five results | local production build of the main branch as it was on 12 March 2025, headless browser, a fresh session for each query, test workspace as seeded, search statistics blocked |
| The same queries, after | 0 of 6 show archived pages; with the switch on, the same archived pages as before appear, each with the label | production build of the branch at the commit named in "Round done", otherwise as before |
| Switch, paging, address | browser test, 9 of 9: switch on and off, the second page keeps the switch, a reload keeps it, the back button restores it | invented data in the test workspace; each case seen red before the code |
| Archive, restore, search again | browser test, 4 of 4: an archived page is gone with the next search, a restored page is back with the next search, the child of an archived page stays, a draft never appears for another account | as above; one counter-example for each boundary case of the term |
| Empty and incomplete input | browser test, 3 of 3: an empty query, one character and only spaces each show the hint, without an error | as above |
| Gates | type check, linter on 7 files, search suite, permissions suite, link check, build without side effects: all exit 0, build without warnings | the same commit; overview and logs are in the evidence folder |
| Review by a fresh reviewer (`aes:change-reviewer`), called a second time after the fix | 3 findings, none of high severity: finding 1 is fixed and re-checked, finding 2 is in the backlog, finding 3 is step 2 above | read-only, against the spec and the data rules; the report is in the evidence folder |

### Not verified (on purpose)

The search in a workspace with thousands of pages (the test workspace has 40; response time is a backlog item of
its own), and browsers other than the one used in the test.

### Open with you

- Step 2 decides finding 3 of the review. Recommendation: keep the grey label if you can tell the results apart
  in both modes.
- Nothing else is waiting for you. Before anything is merged, the agent reads the log of the test server in full
  and classifies every message.

---

## Part 4: the "Round done" message

```text
Round done: phase search-archived, round 1.

Test guide: /home/dana/handbook-search-archived/docs/plans/search-archived-test-guide.md
Section: "Test guide for the user, round 1"
Test server: http://localhost:4310 (the process on port 4310 is the server of this worktree)
Commit: the head of feat/search-archived as pushed; the draft pull request shows its hash.

Gates, command → exit code:
  type check           npm run typecheck                        → 0
  linter, 7 files      npm run lint -- src/search src/header    → 0
  search suite         npm run test:search                      → 0
  permissions suite    npm run test:permissions                 → 0
  link check           npm run check:links                      → 0
  build, no effects    npm run build:local                      → 0

Everything the guide checks runs locally now, before any merge.
```

The message does not ask whether to merge. That question comes after the user's answers to the guide, on its own.
