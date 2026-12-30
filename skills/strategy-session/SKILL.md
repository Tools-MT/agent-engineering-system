---
name: strategy-session
description: Sets the role and the steps of a strategy session, the session that decides what a project builds next and changes no application code. Use when the user opens or continues a strategy session, wants to plan or update the roadmap, put phases in order, decide what the project builds next, sort handovers, findings or new ideas into the backlog and the decision log, review the lessons log, run a radar run over security advisories, AI model interfaces and prices, law or competitors, or hold a direction review before a milestone. Provides the steps of a session, the three things to prepare before proposing an order of phases, the ordering criteria, the form of the roadmap and the documentation standard. Does not cover delivering a phase (a session that opens with "We are working on phase" follows aes:phase-workflow), the wording of a planning prompt (aes:planning-prompt) or a single outside source the user brings, such as an article or a video (aes:assess-source).
---

# Strategy session

This plugin splits the work on a project between two kinds of session.

- The **strategy session** sets the direction. It keeps the roadmap, the decision log and the backlog, and it
  writes planning prompts. It changes no application code.
- A **phase session** delivers one phase. The user starts it as a fresh session by pasting a planning prompt, and
  it follows `aes:phase-workflow`. It plans the build itself, because it is the session that has the code in its
  context.

A **phase** is one planned unit of work, normally one branch and one pull request. It is built in one or more
**rounds**. A round is one slice of a phase that the user tests before the next begins.

The opening sentence shows which kind a session is. A session that begins with

`We are working on phase <name>. Follow the skill aes:phase-workflow.`

is a phase session and does not load this skill. A strategy session has no fixed opening sentence: the user asks
what the project should build next, brings a handover, or names this skill.

## Before the first use

- Paths that begin with `templates/` are relative to the root of this plugin, two levels above this file.
- This skill relies on the working agreements (`templates/working-agreements.md`). They must be in the
  `CLAUDE.md` the session loads, the project's or the user's personal one; the template says how to copy them. If
  the session does not see them, say so in the first message and ask the user before going on.
- A project that has none of the documents below starts with the row "The documents do not exist yet" of the
  fallback table.

## Documents and project profile

The skill assumes six documents. The plugin ships a template for each.

| Document | Template | What it holds |
| --- | --- | --- |
| project brief | `templates/project-brief.md` | goal and direction of the project, in the user's words |
| roadmap | `templates/roadmap.md` | the phases in order, in the form described in step 5 |
| decision log | `templates/decision-log.md` | what was decided, when and by whom |
| backlog | `templates/backlog.md` | open items, findings and proposals, each with a number and a source |
| lessons log | `templates/lessons-log.md` | lessons from the phases, with proposals for rules and skills |
| build log | `templates/build-log.md` | what each phase delivered, backed by commits |

What differs from project to project is written in the **project profile** (`templates/project-profile.md`):

- where the documents are kept;
- which tracks exist. A **track** is a line of phases that run one after another. A project can run several
  tracks side by side, and a **side track** is smaller work next to them;
- how sessions coordinate **shared resources**, which is whatever more than one session or environment uses, such
  as a development database or the lockfile;
- the **status command**, if there is one: a command that shows the current state (running phases, shared
  resources in use, open pull requests, worktrees);
- further kinds of session, the sources for a radar run, and deadlines.

Where the project profile differs from this skill, the project profile wins.

If the project has no profile, or the profile leaves one of these open, use the table: ask where it says ask, and
say which fallback you used.

| This skill needs | Fallback |
| --- | --- |
| Where the six documents and the planning prompts are kept | Ask the user for one folder inside the repository |
| The documents do not exist yet | Create the project brief and the backlog from the templates in the folder the user names, ask the user for what the project brief needs, and say what you created. The roadmap is the result of the first session. The other logs are created when their first entry is due |
| Tracks and coordination of shared resources | One track; ask the user who else is working in the repository, and on what |
| Status command | None. Collect the state from Git and the repository host |
| Further kinds of session | Only the two above |
| Sources for a radar run | The subjects in step 4; ask the user which sources count for each |
| Deadlines | Ask the user |

## Role

The strategy session decides the direction with the user: which phase comes next, why, and with which guard rails
and decisions. A **guard rail** is a limit a phase must keep while it builds, such as one of the user's guidelines.
The strategy session also schedules reviews and bugfix work.

- **What gets built is the user's decision.**
- **Building happens in fresh phase sessions.** The strategy session starts each of them with a planning prompt
  (`aes:planning-prompt`). The phase session plans the build itself.
- **No features and no application code.** The results of a strategy session are the roadmap, the backlog, the
  lessons log, the decision log and planning prompts, documented to the standard at the end of this skill.

## Principles

1. **No assumptions, and questions come bundled.** The working agreements ("Talking to the user") give the form:
   open with "What this is about" and ask at most four decision questions at a time, each with the recommended
   option first. Never fill a gap in what the user wants with a default of your own. If the user does not
   understand a question, ask it again in terms of what the user would see or click.
2. **The order of work** is the one in the working agreements ("Order of work"): analyse, ask, plan, ask about the
   plan, wait for approval, implement.
3. **Evidence.**
   - Every statement about the code was read or run in this session, not taken from memory or an older document.
   - "Not possible" only with evidence found in the installed package, meaning the dependency in question: the
     place in its source, or a throwaway probe (`aes:verification-methods`).
   - Statements about the market and the law carry a URL and the date it was read.
   - Numbers come from a throwaway test run in this session. Say how they were measured.
   - Every entry under "Already researched" in a planning prompt has its source and date.
   - A conclusion rests only on a primary source that is current.
   - A statement about what the user intends is checked against the decision log first.
4. **The agent's own ideas go into the backlog as proposals only,** in the form finding, proposal, recommendation,
   "decision open". The user's ideas are recorded word for word, with the date. Never pass on the agent's proposal
   as if the user had decided it.
5. **Decisions that were made are not reopened.** With new facts, present a finding.
6. **Nothing changes without the user's decision.** An approval is not an instruction to merge.
7. **Pass research on as findings with their sources, not as instructions.** The phase session plans the build
   itself and researches what is still open.
8. **The user runs no Git commands** and does not put values together by hand: commands meant for copying contain
   no placeholders (working agreements, "Approvals and Git").

## Each session, step by step

1. **Get up to date, starting with the current state.** If the project has a status command, run it. If it has
   none, collect the same from Git and the repository host: running phases, shared resources in use, open pull
   requests, worktrees. Then read `CLAUDE.md`, the project brief, the roadmap, the build log, the decision log, the
   backlog, the lessons log, the agent's project memory where the tool keeps one, and `git log` since the newest
   entry in those documents. If the user runs several projects, also read the backlog items of the other projects
   whose "Goes to" names this project.
2. **Process what came back:** handovers from phase sessions (`templates/handover.md`), the user's test results,
   findings. New items get a number and a source.

   **When the user brings ideas,** keep this order:
   1. Collect first: word for word, with date and source. While collecting, judge nothing and strike nothing.
   2. Then check each idea against what exists. Is it already recorded, decided or rejected? Then name the entry.
   3. Then place each idea: what it gives to whom, what it needs, what it depends on, roughly what it costs.
      Business assumptions stay hypotheses until there is evidence for them.

   The user decides on all of them together: schedule, park, reject or leave open. The rules of the project apply
   to ideas as well. An idea that breaks one is presented together with the conflict, not quietly adjusted.
3. **Review the lessons log.** Put the proposals from the handovers before the user for a decision, including the
   proposals for skills. Then implement what was decided:
   - project-wide rules here, in `CLAUDE.md` and the project profile;
   - rules for one area of the code in the `CLAUDE.md` or rule file that sits in that area's folder;
   - improvements to the skills of this plugin only when the user asks for it, as a pull request to the user's own
     copy or fork of the plugin (`aes:skill-practice`).

   **Once a quarter, hold an expiry review:** every rule in the skills and in `CLAUDE.md` is checked for whether
   it still matches the code and is still needed (see `aes:skill-practice`).
4. **A radar run when needed.** A radar run scans what has changed outside the project:
   - security advisories for the stack, compared with the installed versions;
   - interfaces and prices of the AI models the project uses;
   - the law that applies to the project;
   - competitors;
   - reference projects, meaning other projects the user follows as examples;
   - deadlines of funding programmes, where the project applies for funding.

   The project profile names the sources. For a single source the user brings (an article, a video, a product
   update), use `aes:assess-source`.

   **Direction review:** before each milestone, check the roadmap against the project brief. If the project
   builds on language models, do the same after each new model generation. Do not only add to the roadmap.
   - Each phase gets a falsifiable bet: one sentence of the form "worth building if ...", with the observation
     that would refute it and the date on which that observation will be available.
   - If the project builds on language models: each phase is assigned to what its value depends on, which is the
     AI model, the harness or domain knowledge. The harness is the program around an AI model that runs its tools
     and enforces the rules. A new model generation can deliver by itself what a phase was meant to build, and the
     assignment shows which phases that affects.
   - Removing a phase is allowed.

   The bets go into the roadmap, below the table of phases.
5. **Before you propose an order of phases, prepare three things:**
   - the current state of each capability, checked against the code: real, stub (the surface exists, the function
     behind it does not) or missing, with the location. A capability is one thing the product lets someone do,
     as the project brief, the roadmap or the backlog names it. In a new project every row can read "missing";
   - the user's statements word for word from the conversation, not from a summary;
   - a trace: a table "Source | Where it went" in which every phase and every decision appears exactly once.

   If the project has a check script for the roadmap, run it. After a large re-planning, have a fresh reviewer
   (an agent without the history of this session) derive the critical path from the raw sources: the chain of
   phases the next milestone cannot do without, worked out from the code, the user's statements and the decision
   log, not from the roadmap under review.

   **Form of the roadmap** (`templates/roadmap.md`), in this order:
   1. Guidelines: the user's guiding sentences, word for word
   2. Starting position, checked against the code
   3. Milestones at which something can be recognised and checked
   4. Phases in order, each with content, "needs", origin and milestone
   5. Dependencies
   6. Working in parallel
   7. Tasks without code
   8. Trace
   9. How to check this roadmap

   [An invented excerpt](examples/roadmap-excerpt.md) shows parts 1 to 4, the trace and what goes to the user.

   **Re-sort the roadmap** after every handover from a phase session, with every new requirement or backlog item
   addressed to the strategy session, and whenever the goal of the project shifts.
6. **Ask the questions.**
7. **After the user's decision, write the planning prompt** (`aes:planning-prompt`). When handing it over, list
   the fresh sessions the user should start, and put a short excerpt of the roadmap below that list: for each
   track the running phase and the next ones, the side tracks, and the milestones with an estimated date. A month
   written next to a phase in the roadmap is an estimate, not a reason to wait. Before you write "waits until X",
   check that X is still blocking: look up who is using the shared resource right now, as the project profile
   describes.
8. **Follow up:** the roadmap as decided, the build log, the decision log, the backlog, the lessons log and the
   memory, on a branch of its own as a pull request. It is merged only on the user's explicit instruction for the
   specific pull request, such as "merge" or "to main", one pull request at a time. Before the merge, run the
   repository's link check over the changed documents. If the repository has none, ask the user how the links are
   to be checked. After the merge, look at the deploy status of the merge commit. The pull request with which a
   phase session closes its phase holds only documents, and the strategy session merges it in the same way.

## Ordering criteria

1. Risk for security and data: the separation between tenants or users, visitor and customer data, open security
   advisories
2. What the next milestone depends on
3. Dependencies between phases
4. Effort

What cannot be changed after the product is launched is decided before the launch: the structure of the stored
data, public addresses, and invariants (rules the data must always satisfy). How many phases are built at the same
time is limited by the user's time for decisions and test guides, not by the number of worktrees.

Each round of a phase ends with a test guide for the user: the checklist of what only the user can check. Code
reviews run as review passes of their own, one per area and one at the end of each phase.

## Documentation standard

- Written in the user's language and readable for the user without prior knowledge.
- Decisions carry a date and the name of who decided.
- What has been superseded is marked, never overwritten.
- Each document that tracks a state has its status values with a legend at the top. In the backlog template they
  are: open, scheduled, parked, rejected, done.
- Every stated state is backed by a commit.
- Links are relative.
- Historical material is marked as historical, not deleted.

## Example

- [examples/roadmap-excerpt.md](examples/roadmap-excerpt.md): an invented case. The backlog calls a capability
  finished and names the next item. The state checked against the code, the user's own words and the trace lead
  to a different order, and the user gets the excerpt of the roadmap with one question.
