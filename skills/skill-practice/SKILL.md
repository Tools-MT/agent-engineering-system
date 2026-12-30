---
name: skill-practice
description: Shows how skills are created, tested, refined and retired, and where a lesson belongs. Use when the user says "make this a skill" or "turn this into a skill", when a skill is written, changed or tested, when a skill does not trigger or loads for the wrong requests, when the end of a phase raises the question "skill, CLAUDE.md or project fact?", when rules in skills and CLAUDE.md should be pruned or checked for being out of date, when someone else's skill or plugin is about to be installed or copied and should be read first, or when a subagent file is written. Provides the levels a lesson can live at, the steps from a recurring task with the user's corrections to a tested skill, the trigger test, the comparison run with and without the skill, the review of third-party skills and the quarterly expiry review. Does not cover writing the prompt for a fresh session, reviewing code or the subject matter of any single skill.
---

# Skill practice

How to create, test, refine and retire skills. Shared skills live in a plugin or in a skill repository of your
own. Skills that apply to one project only live in that project.

Words used here. **The user** is the person who decides and approves. **The agent** is the model doing the work. A
**phase** is one planned unit of work, normally one branch and one pull request. The **working agreements** are the
rules that apply in every message; they are in `templates/working-agreements.md` and have to be copied into your
own `CLAUDE.md` before a skill can rely on them. A **worktree** is a second working folder of the same Git
repository, on a branch of its own. The **live version** of a skill is the one that is installed and loaded in
daily work; a **development override** is a flag that loads a local copy for one run instead. A finding is
**inconclusive** when the measurement could not have shown what it was looking for.

Paths that begin with `templates/` are relative to the root of this plugin, two levels above this file. So is
`scripts/secret-scan.mjs`.

## Where a lesson belongs

| Level | Place | Criterion |
| --- | --- | --- |
| Personal working agreement | the user's own `CLAUDE.md` | applies in every message and in every project; one line |
| Shared skill | a skill in a plugin or in your own skill repository | a procedure or subject knowledge for certain tasks that carries over to other projects |
| Project skill | `.claude/skills/` in the repository | a procedure that applies only in this repository |
| Project rule | the `CLAUDE.md` at the root of the repository | applies to every task in this project |
| Area fact | a `CLAUDE.md` next to the code | applies only to this code |
| Rule by file pattern | `.claude/rules/<name>.md` with `paths:` | applies to code in several folders, such as permission rules or gates (checks with a pass-or-fail result that must pass before a piece of work counts as done) |
| History | the build log (`templates/build-log.md`) | how it came about |

Claude Code reads all of these places, but at different moments. Before you put a rule into an area `CLAUDE.md` or
into a rule by file pattern, read "How the places load" below.

A skill is loaded when Claude judges it relevant from its description, or when someone calls it by name. So whatever
must apply in every message is not a skill. A procedure that comes up for the second time becomes a skill. Subject
knowledge gained in a phase, about security or data protection for instance, improves an existing skill of yours.

At the end of a phase, sort every entry this phase added to the skill notes (the running list of the user's
corrections, step 1 below) and to the lessons log (the project's list of mistakes and what was learned,
`templates/lessons-log.md`) by this table. The working agreements require this sorting ("Learning") and ask only
whether an insight is a fact about the project or material for a skill; the table says where exactly it goes.

## Creating a skill

1. **Announce it before the work begins,** in the planning prompt (the prompt that starts a fresh session on a
   piece of work, see `aes:planning-prompt`) or at the start of the session. Then the agent watches for the user's
   corrections while they happen instead of searching for them at the end, and writes each one down at once in the
   skill notes of the phase (`templates/skill-notes.md`): the correction, what prompted it, and whether it is
   material for a skill or a fact about the project. A summary of a session keeps the outcome and loses the
   corrections that led to it. If the request comes only afterwards, as "make this a skill" once the work is done,
   there are no notes: go on with step 2 and take the corrections from the transcripts in step 3.
2. **Search first whether the skill already exists,** among your own skills and in a public skill directory (a
   website that lists skills other people have published; this package names none on purpose). Use only technical
   terms as search words, in English and in your working language: the search term leaves your machine. A search
   that failed is "inconclusive", not "no such skill"; an empty result counts only after the same search has found
   a term that must have hits. Never install a result straight from the search. Review what you found as
   [references/third-party-skills.md](references/third-party-skills.md) describes, and write search, review and
   result into the skill notes. Something is adopted only after the user has said yes.
3. **Harvest the raw material:** the transcripts of the sessions in which the task came up, above all the user's
   corrections and decisions. The author finds them as files on the local machine, one per session, with one JSON
   object per line; this is an observation, not documented behaviour, so no path is named here. Read them by hand
   or with a script of your own that writes only to a temporary folder. Transcripts can contain credentials,
   because whatever a tool printed is in them. Never pass extracts on, and never commit them unfiltered. A filter
   masks only the patterns it knows; the rest stays in plain text.
4. **Write the draft.** If you have a skill-authoring tool installed (a skill or plugin that asks you questions
   and drafts the file; this package names none on purpose), use it. Either way the draft goes through four steps:
   state the intent, ask about the gaps, write, define test cases. The example linked at the end of this page
   prints the head and the outline of a finished skill file.
5. **Real examples go into `examples/`:** your best pieces of work, each with where it comes from (project, file,
   commit, date) and with other people's data removed. A skill of your own without a real example is not released.
   The examples in this public package are invented and marked as such, because the real cases they were written
   from stay private.
6. **Corrections become the section "What not to do",** each with what prompted it. These are the sentences nobody
   would write down unprompted. (In this public package that section names the mechanism instead, for the same
   reason as in step 5. The example shows an entry with what prompted it.)
7. **Every fact comes with its source and date** (versions, deadlines, limits, prices), so that the expiry review
   can find it. The expiry review is the quarterly check of all rules, see "Retiring rules" below.
8. **Form.** The name equals the folder name: lower-case letters, digits and hyphens, at most 64 characters,
   without the words "claude" and "anthropic". The description is written in the third person, says what the skill
   does and when to use it, has at most 1,024 characters and is worded a little pushy, so that in doubt the skill
   is loaded. The body stays under 500 lines. Details go into `references/`, one level deep. Paths use forward
   slashes only. Tools are scripts in `scripts/`. In Claude Code, the skill list cuts a description off at 1,536
   characters.
   **The most important things come first, and `SKILL.md` stays under roughly 5,000 tokens.** After a conversation
   has been compacted, Claude Code re-attaches only the first 5,000 tokens of each skill, and at most 25,000 tokens
   for all skills together. What the agent had read from `references/` is then present only as far as the
   summary kept it; this is the author's inference and was not measured. After a compaction, call the skill again.
9. **Check** (next section), then open a pull request from a worktree of your own. The skill takes effect only
   after the user's explicit instruction for that pull request, such as "merge" or "to main". A skill outside a
   repository, a personal skill in the home folder for instance, has no pull request; the checks and the user's
   approval stay the same.

## Checking

- **Form.** For a skill in a plugin, `claude plugin validate <path>` on the plugin folder exits with 0; with
  `--strict`, warnings fail the run as well. Check by reading the limits of step 8 that the validator does not
  cover. For a skill outside a plugin, a project skill for instance, this package names no validator: check all of
  step 8 by reading.
- **Credentials.** This package ships a script for the search. `node scripts/secret-scan.mjs <paths>` scans files
  and folders; `--staged` in place of the paths scans what is staged in Git, read from the index. Run it before
  every commit and over every commit message. `--staged` fits a pre-commit hook that you set up yourself; the
  package ships no Git hook. For the commit message, pass the file that holds it as a path, in a `commit-msg` hook
  for instance. Exit 1 means a hit. Exit 2 means the scan did not run, which is inconclusive, not clean. A line
  with the marker `secret-scan: allowed, <reason>` is skipped, so every marker needs its reason. The scan
  recognises known key prefixes, long values assigned to telling names such as PASSWORD, and long random values.
  It does not see anything inside binary files, archives, PDFs and office documents, no secret that spans several
  lines, and no password shorter than 24 characters, not even under a telling name. A file the scan cannot read
  is not a clean run: check it by hand or keep it out of the commit. A clean run is not proof that nothing is
  there. The exact limits are at the top of the script.
- **Trigger test: does the skill load where it should?** Send twenty real requests in fresh sessions, each three
  times, and record whether the skill is called. This package ships no tool for these runs; you count by hand.
  Some requests should trigger the skill, the others are near misses. A result holds only when every request that
  should trigger was called in at least 2 of 3 runs and every near miss in at most 1 of 3. Where requests fail,
  improve the description and measure again. Before the run, check that the skill is in the skill list **with**
  its description (`/context` shows the list); otherwise the result is inconclusive. How to word the requests,
  how to see that the skill was called and what else makes a run inconclusive:
  [references/testing.md](references/testing.md).
- **Comparison run on a real task,** once with the skill and once without. The run without the skill must read
  nothing that already contains the skill's content (the spec, the decision log, earlier versions, examples in the
  repository), or it runs in a project that has none of this. Otherwise the comparison measures those documents,
  not the skill. Why an empty folder is not enough, and the checks that decide whether a run measured anything:
  [references/testing.md](references/testing.md).
- **Both are model calls on the user's account or quota.** Name their number and kind beforehand and get the
  approval the working agreements require.
- **A draft can be tested without making it live.** In Claude Code, `claude --plugin-dir <worktree>` replaces the
  installed plugin of the same name for that one run. This does not show whether the skill triggers in daily use:
  the override appears to place the plugin elsewhere in the skill list than an installation does, so a
  description that is listed in the test can be missing afterwards. The author observed the difference and did
  not isolate the cause. Measure triggering after the merge, on the live version.

## Rewriting or moving a skill

When a skill is rewritten, translated, split or moved, every rule has to arrive and still say the same thing.

- Comparing sentence by sentence shows what was lost. It does not show what was distorted: it does not notice a
  missing "not", "only" or "never", and it does not see the order of a list. Read sentences with a negation or an
  exception, and lists whose order is a ranking, by hand against the old version.
- When a skill is split or its rules move to several places, compare per reader: check each old sentence only
  against what the session that needs it actually loads. Checked against all new places at once, a sentence counts
  as found even when it now sits in a skill that session never loads.
- When you remove something from a text (a name, a command, a number), replace the value, not the line, and read
  every changed place afterwards. Mechanical removal can leave a sentence that is empty or says something else. A
  check that searches for forbidden strings asks whether something forbidden is left, not whether the sentence is
  still true.

## Refining on second use

When a session meets an edge case, or a correction from the user that a shared skill should have prevented,
improve the skill in that same session: create a worktree of the skill repository, change the skill, commit with
what prompted the change (date, project, what went wrong), open a pull request. For a skill you installed from
someone else, that repository is your own copy or fork; a proposal to its author leaves the project name out. It is merged only on the user's
explicit instruction for that pull request. Afterwards the installed copy is updated only by a fast-forward pull.
Never edit the installed copy: a change there takes effect at once in every project that loads it. That is why
this work needs a worktree even where the rest of your work does not use one.

## How the places load

The moment at which Claude Code loads a place decides where a rule has to go:

- An area `CLAUDE.md` and a rule by file pattern load when the agent reads, writes or edits a matching file, not
  on a search, and an area `CLAUDE.md` only in folders below the one in which the session started. So enter a
  neighbouring worktree explicitly before working there (in Claude Code with the tool `EnterWorktree` and its
  `path`), or start the session there.
- The first draft of a new file is composed before its rule is in context: the rule loads with the first read,
  write or edit of a matching file, and a change made through a shell command does not load it at all. Put
  anything that must apply while a new file is drafted into the root `CLAUDE.md` too.
- A rule about code outside a folder goes into a rule whose `paths:` name that code, not into the area file.
- Square brackets in `paths:` start a bracket expression. To match a folder such as `[clientId]` literally, escape
  the bracket; the documentation gives the form `'\['` inside single quotes. Unescaped, the pattern means
  something else, and the rule can be silently missing for that folder.

## Subagents

A subagent is a way of working (a context of its own, a fixed task), not knowledge. When one is worth starting,
what goes into its task, how a file under `agents/` is written and which ones this package ships:
[references/agents.md](references/agents.md).

## Retiring rules

Once a quarter, an expiry review goes over the rules in skills and in `CLAUDE.md`:
[references/expiry-review.md](references/expiry-review.md).

## Third-party skills and plugins

Review first, adapt second: [references/third-party-skills.md](references/third-party-skills.md).

## What not to do

The first two entries come from corrections in real work, the last three are the author's own conclusions.

- **Do not take in rules that are too specific.** A rule that describes one incident is as narrow as that incident
  and still costs every later session its length. A skill describes the mechanism and shows one example.
- **Do not change the meaning of a template when you adopt it; adapt it and say where.** A silent change, one
  that swaps the tasks of two skills for instance, reads like the template and was approved by nobody. Every
  deviation from a template goes into a table with the columns "template", "here" and "reason", and the table is
  put to the user for approval. The same applies in the other direction: before a template or a shared skill takes
  effect in a project, check each of its lines against that project's decisions (decision log, `CLAUDE.md`,
  roadmap, open backlog items). Where the user decided otherwise, the deviation goes into the table with its
  source; otherwise the template silently reverses the decision.
- **Do not create a skill per phase.** A phase does not come back; the procedures and the subject knowledge in it
  do.
- **Do not put rules that always apply into a skill.** When the skill does not trigger, they are missing at
  exactly that moment.
- **Do not add a guard test that was never seen red.** A test that already passed before the code existed proves
  nothing (`aes:verification-methods`).

## Example

- [examples/release-notes-skill.md](examples/release-notes-skill.md): an invented case. A recurring task with the
  user's corrections becomes a skill, each insight is sorted by level, and one proposed rule is turned down as too
  specific while the mechanism behind it is kept.

## Sources

Statements about Claude Code were checked against its documentation on 27 December 2026 (pages on memory, skills,
subagents, worktrees, plugins and the command line). The limits for names and descriptions, the 500 lines, one
level of references, forward slashes and scripts come from the Agent Skills documentation (overview and best
practices), read on the same day. The two Git hooks named under "Checking" were checked against the documentation
that ships with Git (page githooks) on the same day. Where a sentence says it is the author's observation, it is
not in the documentation.
