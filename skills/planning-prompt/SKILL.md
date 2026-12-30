---
name: planning-prompt
description: Writes the planning prompt, the text the user pastes into a fresh session so that it takes over a piece of work. Use when the user asks to write the prompt for the next phase, to prepare or kick off a new session, to start a side track, a security patch or a review task in a session of its own, to hand work over to a fresh session, or to write the first prompt in a project that has not worked with strategy and phase sessions before. In a strategy session the request can come in passing, right after a merge. Provides the template with model, process, read-first list, goal and why in the user's own words, raw material, guard rails, an "Already researched" section with sources, the skills line and a definition of done that rests on objective checks. Not meant for delivering the phase itself (aes:phase-workflow), deciding which phase comes next (aes:strategy-session), deepening a prompt or task that already exists (aes:deepen-prompt), summarising retrospectives or plain status questions.
---

# Planning prompt

A planning prompt is the text the user pastes into a fresh session so that it takes over a piece of work: a phase,
a side track, a security patch or a review task. The **strategy session** writes it. That is the session that sets
direction and changes no application code (`aes:strategy-session`). The session that receives it is a **phase
session** and follows `aes:phase-workflow`. Where a project has no strategy session, the user's description of the
task takes the place of the planning prompt.

The planning prompt hands over direction, guard rails and decisions. **The phase session plans the build itself,**
because it is the session that has the code in its context. A planning prompt therefore contains no work packages:
it does not say which changes are made, or in which order. It may name a method where one is decisive, and it may
suggest rounds.

The prompt is a file in the repository: `<docs>/plans/<phase>-prompt.md`, where `<docs>` is the documents folder
the project profile names (`templates/project-profile.md`). Without a project profile, ask the user for one
folder inside the repository. The file has a short header for the user, then a horizontal line, then the prompt in
a fenced code block. The header says which session wrote the prompt and when, what it rests on, from when the
session may start, and where and with which AI model to start it. The user copies the content of the block below
the line, without the two fence lines.

## Before the first use

- Paths that begin with `templates/` are relative to the root of this plugin, two levels above this file.
- The working agreements (`templates/working-agreements.md`) must be in the `CLAUDE.md` that sessions in this
  project load, the project's or the user's personal one; the template says how to copy them. The session that
  receives the prompt relies on them. If the session does not see them, say so before writing the prompt and ask
  the user before going on.
- For a project that has not worked this way before, see "The first prompt in a project" below.

## Template

The first line is fixed, word for word; only `<name>` changes. It names the skill the phase session follows, and
a session that opens with it is a phase session, not a strategy session.

```
We are working on phase <name>. Follow the skill aes:phase-workflow.
Branch: <type>/<name>, from main, in a worktree of its own (../<repo>-<topic>)
Model: <AI model>. Security and data work only on the strongest available model.
Process: full process (default) | fast track (only for a security patch that is a patch release, or a minor
release whose release notes name no change in behaviour)
[only if the project runs tracks, shares resources between sessions or has numbering rules for parallel
sessions; the condition covers the two fields "Track and shared resources" and "Numbering":]
Track and shared resources: <track or side track>; the shared resources the phase will probably need.
Coordinate first, as the project profile describes.
Numbering: you number your own findings, as the project profile describes.
Manual work for the user: what the phase needs from the user, by when, and whether that result will still be
valid when it is used
Read first: CLAUDE.md (<sections>), project brief, build log (<section>), decision log, backlog (<items>),
lessons log (<items>), <code files>
Goal and why: ... (in the user's own words, where they exist)
Work from the raw material: ... (code, package source, counts, primary sources; not summaries)
Method: ... (only where a particular method is decisive)
Guard rails: ...
Already researched (<session>, <date>, `main` at <commit>; to be re-checked): ... source and date for each entry
Rounds: round 1 ..., round 2 ... (a suggestion; you plan them)
Out of scope: ...
Skills: which skills this phase uses, which ones it will probably improve, and whether a new one is needed.
Take the skill inventory at the start (which skills fit the phase, where one is missing) and write the user's
corrections into the skill notes at once.
To settle with the user at the start: ...
Already decided (do not reopen): ... Merging only on an explicit instruction for the specific pull request, such
as "merge" or "to main", one pull request at a time.
Definition of done (objective checks only: tests, counts, exit codes, outside standards): ... and build log,
backlog, lessons log (retrospective), CLAUDE.md, documents and memory are up to date.
```

The same template is in the plugin as a file to copy: `templates/planning-prompt.md`.

Reading the template:

- "You" is the phase session that receives the prompt.
- A **round** is one slice of a phase that the user tests before the next begins.
- The **full process** is the whole of `aes:phase-workflow`. The **fast track** is its short path for a security
  patch that is a patch release, or a minor release whose release notes name no change in behaviour.
  `aes:phase-workflow` describes both.
- The line in square brackets is a condition, not part of the prompt. Keep the two fields it names only where
  several sessions work at the same time, and delete the line itself either way. A **track** is a line of phases
  that run one after another; a **side track** is smaller work next to the tracks. **Shared resources** are
  whatever more than one session or environment uses, such as a development database or the lockfile.
- **Guard rails** are limits the phase must keep while it builds, such as one of the user's guidelines. **Out of
  scope** names work that is left out. **Already decided** names decisions that are not reopened.
- The documents named under "Read first" and in the definition of done are the ones the plugin ships templates
  for: `templates/project-brief.md`, `templates/build-log.md`, `templates/decision-log.md`,
  `templates/backlog.md`, `templates/lessons-log.md`. "Memory" is the agent's project memory, where the tool
  keeps one.

## The first prompt in a project

A project that has not worked this way before has no build log, no decision log and no lessons log yet. Its first
prompt keeps the core fields: the first line, Branch, Model, Process, Read first, Goal and why, Work from the raw
material, Guard rails, Already researched, Out of scope, Already decided and the Definition of done. The other
fields are filled where they apply.

- The project brief comes first (`templates/project-brief.md`), in the user's words. "Goal and why" quotes it.
- "Read first" names only what exists: `CLAUDE.md`, the project brief and the code files.
- The definition of done names the documents the phase creates from the templates when their first entry is due.
- The block in square brackets is left out, unless the project already runs several sessions side by side.

The same holds when the user brings this way of working to another existing project.

## Rules for writing

- **Short, with references instead of repetition.** What is written in `CLAUDE.md`, the decision log or the
  backlog is referenced, not copied.
- **The goal comes from the user's wording,** not from the agent's own summary. If the user's sentence holds more
  than one question, separate them. If one complaint may have several causes, list them separately; otherwise the
  phase session will look for a single cause.
- **Name the AI model and the process.** Name the model the phase needs. Security and data work, meaning work on
  access rules or on stored data such as a migration, runs only on the strongest available model: a weaker model
  can follow the form of a skill and miss its content. The fast track is only for a security patch that is a
  patch release, or a minor release whose release notes name no change in behaviour.
- **"Already researched" has a source and a date for each entry.** An entry may stand there without having been
  checked; it is then marked "not verified". An argument in the prompt rests only on a primary source that is
  current. Otherwise it stands as an open question.
- **A statement about what the user intends is checked against the decision log first.**
- **Research is handed over as findings with their sources, not as instructions.** What is still open, the phase
  session researches in its own analysis.
- **"To settle with the user at the start" names real decisions,** none that the documents or the project memory
  already answer. Decisions that were made stand under "Already decided".
- **Manual work for the user has a deadline.** If the phase needs manual work from the user (checks, surveys,
  screenshots), the prompt says by when the result is needed and whether it will still be valid when it is used.
  If the result would be out of date by then, ask the user now for one case that proves the approach, and schedule
  the rest for shortly before it is used. The result of a manual check can expire: an approval given today can be
  open again by the time it is needed.
- **The definition of done rests on objective checks only.** Each criterion is a command with a pass-or-fail
  result that anyone can run; it depends neither on the user's opinion nor on the say-so of the agent that wrote
  the plan. Such checks are tests that were red before the build, counts, outside standards and gates with an exit
  code. What such evidence has to show is in `aes:verification-methods`.
- **The skills line** names which skills the phase uses, which ones it will probably improve, and whether a new
  one is needed. With it the phase session takes the skill inventory at the start (which skills fit the phase, and
  where one is missing) and collects the user's corrections in the skill notes at once
  (`templates/skill-notes.md`).
- **Work that touches shared data is named with its condition.** If the prompt asks for a dry run that ends in
  `ROLLBACK`, for a test that writes to a shared database, or for anything else that touches shared data, it says
  in the same sentence that this must be coordinated first, as the project profile describes. Otherwise the phase
  session can take the prompt as the permission.
- **At the handover to the user,** list the fresh sessions to start and put a short excerpt of the roadmap below
  that list: what is running now and what comes after it. A user who starts several sessions needs to see where
  each of them sits. What the excerpt contains is in `aes:strategy-session`, step 7.

## What not to do

- **Do not prescribe work packages or plan the build.** That turns the roles around: the session without the code
  in its context plans, and the session with the code only carries out.
- **Do not take over an assumption from an older prompt or an entry in a document** without checking it. Both
  describe what was true when they were written.
- **Do not read the roadmap as a lock.** A phase waits for what blocks it, not for a date. What to check before
  writing "waits until X" is in `aes:strategy-session`, step 7.
- **Do not make the prompt longer when the user wants it deeper.** Deeper, not longer, is the job of
  `aes:deepen-prompt`.

## Example

- [examples/desk-checkout.md](examples/desk-checkout.md): an invented case. A complete planning prompt with every
  field of the template. The goal quotes the user and then reframes the task, the raw material is code and counts,
  "Already researched" names file, line and date for each entry, and the definition of done rests on tests that
  were red before the build, on counts and on an outside standard.
