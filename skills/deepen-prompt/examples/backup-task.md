# Example: two tasks of one project, deepened

This case is invented for illustration.

A farm shop runs a small web app for its stock and prints its shelf labels from it. The example has two parts.
The first shows the exception: a task of two sentences, where the rewrite may grow. The second shows the rule: an
excerpt of a planning prompt, where the rewrite is shorter than the original.

## 1. A two-sentence task

### The task

The user pastes the four questions and, above them, this task:

> Add a nightly backup for the production database. The hosting provider keeps snapshots for 30 days anyway, so
> one dump per night to the storage bucket is enough.

### Checked before writing

The task depends on two assumptions. Both were checked before a word of the answer was written, and neither holds.

| Assumption | Checked against | Result |
| --- | --- | --- |
| "The provider keeps snapshots for 30 days" | the provider's plan page and its snapshot documentation, retrieved on 9 May | 30 days holds for the larger plans; the plan this project is on keeps 7 |
| A dump per night would be new | `ops/backup.sh:14` and the list of scheduled jobs, read on 9 May | a nightly dump already exists; it writes to the disk the database runs on; the repository holds no restore script |

### The four answers

**What a top professional would do that the task does not ask for.** They would treat the restore as the task, not
the backup. A dump proves that a file was written. Only a restore proves that the data comes back, how long that
takes and how much is missing afterwards. The task says "enough" without saying for what: nobody has decided how
many hours of data may be lost or how long a restore may take. Both are the user's decisions.

**Raw material.** The dump files as they lie on the disk (size per night, the last lines of each), the exit codes
and the log of the nightly job, row counts per table in production, the provider's plan page. Not the operations
page in the project's documentation and not the summary in the build log: those serve only for cross-checking.

**Methods and tools.** A restore drill: restore last night's dump into an empty throwaway database inside the
production environment, compare the row count of every table with the count taken when the dump was made, time
the restore, and remove the database afterwards. A failure table: disk full, dump cut off, bucket unreachable,
credentials expired; for each row, how it becomes visible. A dump that is cut off on purpose, to see the drill
turn red.

**Independently checkable.** A drill script that exits non-zero when a count differs or the restore takes longer
than agreed. Its exit code and its counts decide, not the user's impression and not the agent's report. An alert
when the newest dump is older than the agreed loss window. The truncated dump fails the drill.

### The rewrite

> **Goal and why.** After a loss of the production database, the data comes back within a time and with a loss the
> user has agreed to. The task is the restore; the nightly dump is one means.
>
> **Work from the raw material:** the dump files on the disk, log and exit codes of the nightly job, row counts
> per table, the provider's plan page. Not the operations page.
>
> **Method.** A restore drill into an empty throwaway database inside the production environment, removed
> afterwards, with row counts per table. A failure table, one row per way the backup can fail.
>
> **Already researched.** The plan keeps snapshots for 7 days, not 30 (provider's plan page, retrieved on 9 May).
> A nightly dump exists and writes to the database's own disk (`ops/backup.sh:14`, read on 9 May). Not verified:
> whether these dumps can be restored. Measure it in the first step.
>
> **To settle with the user at the start.** How many hours of data may be lost? How long may a restore take?
>
> **Definition of done.** The drill runs on a schedule and exits non-zero on a differing count or an exceeded
> restore time. A truncated dump turns it red. A dump older than the agreed window raises an alert. No dump lies
> only on the database's disk.

### What goes to the user

The task exists only in the conversation, so the rewrite is in the answer itself, after this opening:

> **What this is about.** You asked for a nightly dump; what protects the data is a restore that has been tried,
> and the 30 days the task relies on are 7 on our plan.

Then come the four answers in brief, the rewrite, and the note on length: the task had 28 words, the rewrite
has 214. It is longer, which the exception for a task of one or two sentences allows. The added words are the
two open decisions, the two checked facts with their sources, and the criteria for "done". Nothing was added that
the four answers did not produce.

### What the first part shows

- Both checked assumptions are quoted with source and date. A conclusion in the task ("so one dump is enough")
  depended on a figure that had no source; the primary source said something else.
- The answer about the top professional reframes the task. It does not append points to it.
- What could not be checked becomes a question in the prompt, not a fact.

## 2. An excerpt of a planning prompt

### The prompt

The user names the file of the planning prompt for the label printing and pastes the four questions below it.
The excerpt:

> **Goal and why.** Fix the label printing. Labels are sometimes cut off at the edge, and the shop wants clean
> labels on every shelf. Customers have noticed, and it does not look professional.
>
> **Work from the raw material:** the print documentation, the notes from the last phase and the summary of the
> complaints in the backlog.
>
> **Method.** Test thoroughly on several printers and in all common browsers, compare the results by eye and
> follow best practices for print layouts.
>
> **Guard rails:** do not break the existing label layout; keep the code clean and maintainable; all browsers
> must work; printing must not get slower; no new dependencies unless really necessary.
>
> **Rounds:** round 1 analysis, round 2 fixes for each browser, round 3 fixes for each printer, round 4 polish.
>
> **Definition of done.** The labels look right on all tested printers and browsers, and the shop owner confirms
> it after a week in the shop.

### Checked before writing

| Assumption | Checked against | Result |
| --- | --- | --- |
| Labels are cut off "sometimes" | the two complaints in the shop's mailbox, word for word, read on 14 March | both name the bottom row of the sheet with 24 labels; neither names another row |
| The browser lays out the print | `labels/print.ts:22`, read on 14 March | the server builds a PDF with fixed positions; no browser takes part in the layout |

### The four answers, in brief

- **Top professional:** the complaint is about geometry, not about printing in general. The task is that every
  label lies inside the area the sheet and the printer can print.
- **Raw material:** the generated PDF itself, the sheet maker's dimension drawing, the two complaints word for
  word. Not the summary in the backlog.
- **Methods and tools:** a table of every label position against the printable area, made before any change.
- **Independently checkable:** a test that reads the generated PDF and fails when a label leaves the printable
  area; a count of the labels per sheet.

### The rewrite

> **Goal and why.** Both complaints say that the bottom row of the 24-label sheet is cut off; neither says
> "sometimes". Every label has to lie inside the area the sheet and the printer can print.
>
> **Work from the raw material:** the generated PDF (page size, label positions), the sheet maker's dimension
> drawing, both complaints word for word. Not the backlog summary.
>
> **Method.** A table of label positions against the printable area, before any change.
>
> **Guard rails:** the content of a label stays as it is.
>
> **Already researched.** The server builds the PDF (`labels/print.ts:22`, read on 14 March); no browser takes
> part. Not verified: the margin of the shop's printer. Measure it first.
>
> **Rounds:** round 1 measure, round 2 fix.
>
> **Definition of done.** A test reads the generated PDF and fails if a label leaves the printable area; it was
> red before the build. 24 labels per sheet, counted.

### What the second part shows

The excerpt had 153 words, the rewrite has 148. It gained a field ("Already researched") and still got
shorter, because the generic terms went: "test thoroughly", "best practices", guard rails that named no limit of
this task, and a definition of done that rested on someone's impression. One guard rail and two rounds fell with
a checked assumption: no browser takes part in the layout.
