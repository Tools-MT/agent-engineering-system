---
name: phase-workflow
description: Delivers one planned phase of work from the first analysis to the closing retrospective, in a fixed order with read-only analysis, bundled questions, spec and implementation plan, the user's approval, a plan review, rounds that each end with a test guide, a merge only on an explicit instruction, and a handover. Use when a session opens with "We are working on phase <name>. Follow the skill aes:phase-workflow.", or when, inside such a session, the next round, the merge or the closing is due. Also covers the fast track for a security patch when the planning prompt chooses it. Not for one-off fixes, reviews or merges outside a phase. Not for setting direction or ordering phases (aes:strategy-session) and not for writing the prompt that starts a phase (aes:planning-prompt).
---

# Phase workflow

How one phase is delivered: from reading the task to the merged pull request and the notes that outlive the session.

This skill assumes two kinds of sessions. A **strategy session** sets direction: it keeps the roadmap, orders the
phases and writes a planning prompt for each of them (`aes:strategy-session`, `aes:planning-prompt`). A **phase
session** is a fresh session that receives that prompt and delivers one phase by following this skill. The planning
prompt gives direction, guard rails and decisions. **The phase session plans the build itself,** because the plan
is then made in the session that has the context to carry it out.

A phase session opens with this sentence:

> We are working on phase <name>. Follow the skill aes:phase-workflow.

The rules that hold in every message (order of work, evidence, approvals, data) are the working agreements
(`templates/working-agreements.md`). This skill applies them to a phase. Paths that begin with `templates/` are
relative to the root of this plugin, two levels above this file.

## Before the first use

Three things are settled once per project, before the first phase.

1. **The working agreements are in the `CLAUDE.md` the session loads,** the project's or the user's personal one.
   The template says how to copy them. If the session does not see them, for example because no heading "Part 1:
   what the skills rely on" is in its context, say so in the first message and ask the user before going on.
   Without them this skill refers to rules that are not there.
2. **The project has a project profile, or the fallbacks in the next section apply.** Setup questions come before
   the analysis, at most four at a time like all questions.
3. **Without a strategy session, the user takes its place.** The user's task description stands in for the
   planning prompt. Where this skill says the strategy session decides, plans or changes something, the user
   decides it. Where it says the strategy session merges, the phase session merges on the user's explicit
   instruction for that pull request.

## What comes from the project profile

Anything specific to one project lives in its project profile (`templates/project-profile.md`). This skill expects
to find there: where the documents and the evidence folder (the raw output of checks) are, the commands and the
mandatory gates, a build without side effects, the test server, how shared resources are coordinated, whether the
repository has a link checker (a tool that tests the links in Markdown files), the merge and deploy chain, and
rules of its own. Such rules are, for example, the numbering of backlog and lessons-log entries, and tracks: the
parallel lines of work on the roadmap, if the project runs more than one.
**Where the project profile differs from this skill, the project profile wins.**

If the project has no profile: where the table gives a fallback, use it and say so; where it says ask, ask.

| This skill needs | Fallback without a project profile |
| --- | --- |
| Where spec, plan, test guide, skill notes and handover are stored | Ask the user for one folder inside the repository |
| Lessons log, backlog, build log | The files from this plugin's templates, in that folder |
| Mandatory gates | Type check, linter and the test suites the repository defines; if it defines none, ask |
| Build without side effects | None. Read the build script first; if it migrates, uploads or deploys, ask |
| Test server | A port of its own per worktree, never the one the main checkout uses |
| Coordination of shared resources | Ask the user who else is working in the repository, and on what |
| Evidence folder | Ask the user where the raw output of checks should go |
| Link check | A link checker the repository already has, over the changed Markdown files; if it has none, ask |
| Merge and deploy | One pull request at a time with the repository host's own tool; ask how production deploys |

## Overview

A **phase** is one planned unit of work, normally one branch and one pull request, built in several rounds. The
planning prompt sets its extent. A **round** is one slice of the phase that the user tests before the next one
begins. A round is built from **work packages**: one change each, with a **gate**. A gate is a check with a
pass-or-fail result that must pass before the work package counts as done, such as a test, the linter or the type
check. Besides the gate of each work package there are the project's **mandatory gates**: the checks that must
pass before every merge, whatever the work package was.

The order is fixed: **analyse and research → questions → plan → questions about the plan, revise the plan → the
user's approval → plan review → implement.** Never two of these steps in one go. Decisions that were made are
binding. With new facts, present a finding; do not reopen the decision yourself.

**Branch and pull request.** Open the pull request as a draft with the first push. It is merged once, after the
last round. If a round is to go live on its own, the plan says so, and that round gets a pull request of its own.
The closing documentation is a second pull request that contains only documents (step 9).

**The role is set by the opening message.** A session that opened with the sentence above is a phase session, even
if a later request sounds like strategy. Working on the planning prompt does not change the role. The phase
session adds facts about the code it changed to the `CLAUDE.md` of that directory (step 9). Rules, the project
profile and project skills are changed only by the strategy session; the phase session proposes such changes in
the lessons log (the project's numbered list of lessons, `templates/lessons-log.md`). The skills of this plugin are
the exception: a session may improve them when the user asks for it, as a pull request to the user's own copy or
fork of the plugin, as `aes:skill-practice` describes.

**Where you work.** Work in a worktree of your own, next to the main checkout, on a branch cut from the newest
main branch: `git worktree add ../<repo>-<topic> -b <type>/<topic> origin/main`. `<type>` is the kind of change,
for example `feat`, `fix` or `docs`. Then switch the session into the worktree. In Claude Code that is the
`EnterWorktree` tool with `path`. For a path outside its own worktree folder the tool asks the user to confirm,
and the switch takes the working directory and the project configuration, such as `CLAUDE.md`, with it. Without
the switch the session keeps the configuration of the folder it started in, and the path-bound rules of the
worktree (`.claude/rules/`) are not loaded: they load only when a session starts there or switches there (see
"Sources").

The main checkout belongs to the user. Apart from creating and removing your worktree, exactly one writing command
is allowed there: `git pull --ff-only` after a merge. If it fails, delete nothing, discard nothing and set nothing
aside with `git stash`; tell the user which files are in the way. Copy local environment files such as
`.env.local` into the worktree yourself, as files, and never print their values. Push every commit to your own
branch at once, as a backup. Only a red test commit waits for its green one
([references/build-and-verify.md](references/build-and-verify.md), "Tests").

## Procedure

1. **Analysis and research, read-only.** What the analysis finds is reported in the message that carries the
   questions of step 2, and it goes into the spec in step 3. It needs no file of its own.
   - If the planning prompt names an AI model, compare it with the model the session runs on before anything
     else, and report a difference in the first sentence of your first message. Only the user can switch it.
   - Findings come with evidence: `file:line` read in this session, commit hashes, URLs with the date of
     retrieval. Memory, old documents, the backlog and the prompt are hints, not evidence.
   - Before you rule something out, check it against the installed package or the code. A note that something
     was left out of an earlier task ("not in the scope of that work") does not prove that it cannot be done.
   - If you reuse a finding from an earlier spec, state the conditions under which it was measured then: version,
     environment, date.
   - Read the lessons log.
   - **Skill inventory at the start.** Which skills does the phase need? List the skills of the project
     (`.claude/skills/`), of this plugin and of the other installed plugins, and read the ones that fit in full
     before the analysis. If a subject or a procedure has no skill, that gap is the first entry in the skill notes
     (see "Record at once"). The spec names the skills used and the gaps.
   - **Research: reference projects and open source.** Look for existing projects that solve the same problem.
     Download and read them, do not run them. Record for each one its link, its licence, how mature it is, and
     the decision whether and how far to follow it.
   - If the phase builds a page for visitors, look at two or three comparable live sites as references, and the
     spec shows the layout as a sketch before the build.
2. **Questions, bundled.** At most four at a time, two to four options each, the recommendation first. If more
   are open, the next ones follow after the answers. Before the questions comes "What this is about", a short
   opening in plain language: what is happening, what can go wrong, what you propose. The answer to something the
   user asked stays in the visible part of the message: a question dialog (a tool that shows the questions as a
   form) can cover the text written just before it. Never fill a gap in the requirements with a default of your
   own.
   - **A recommendation that depends on how a framework or service behaves is backed by a throwaway probe first**
     (a small test in a throwaway folder, removed afterwards; `aes:verification-methods`). If that cannot be done
     quickly, the option says "not verified, probe follows".
   - **Write "X does Y" in an option only if you can point to the line that does it** (`file:line` in your own
     working copy). This holds for every statement about what a tool or an output will do. Without that line the
     option says "will be built" or "the documentation says".
   - **Rebuild or keep?** A question about rebuilding or keeping something states its counted usage, starting at
     the first click, or it says "not measured".
   - **Accounts and roles:** the target state first (what the product is meant to allow), then an invented person
     ([references/spec-and-plan.md](references/spec-and-plan.md)).
3. **Spec and implementation plan,** stored where the project profile says. Starting points: `templates/spec.md`
   and `templates/implementation-plan.md`. Planning skills from other plugins may help; the order of work above
   takes precedence. What the two documents contain is in
   [references/spec-and-plan.md](references/spec-and-plan.md): for the spec, among other things, proof of how
   services behave, the feature table for a reference project, starting values, terms with boundary cases and the
   preconditions of each finding; for the plan, the rounds and the work packages, each with its gate and sibling
   line.
4. **Questions about the plan, then revise it.** Present spec and plan to the user, ask what the plan leaves open,
   and work the answers in. Approval is the user's explicit yes to this spec and this plan, asked as a decision
   question; it may arrive in the same message as the answers. It is not an instruction to merge. Building starts
   only after the approval and the plan review
   ([references/build-and-verify.md](references/build-and-verify.md), "Plan review").
5. **Implement, round by round.**
   - Test first, and see it fail. Logic goes into pure, testable functions. Small commits: first the red test,
     then the code, so a work package is two commits
     ([references/build-and-verify.md](references/build-and-verify.md), "Tests"). Stage only explicit paths.
   - Before touching a shared resource (a database, the lockfile, anything another session or environment also
     uses), coordinate first, as the project profile describes.
   - Commands stay checkable ([references/build-and-verify.md](references/build-and-verify.md), "Commands").
   - **A sibling line for every work package that fixes or changes an existing mechanism.** It is the line in
     the commit message that answers "Where else does this mechanism exist?". Write out that question first, then
     how you searched: the command and its result. Search for the mechanism, not for the place where the fault
     was found. For example:
     `Siblings: rg -n -F "formatPrice(" src/ → 3 hits; 2 already round per item, 1 fixed here (src/cart/total.ts:27)`.
     A work package that only adds something new writes `Siblings: none, new mechanism`.
   - If a work package applies the same change to many places, for example to every component that still uses an
     old interface, answer the question for each place. Search the code that is shipped to the browser as well
     as the server code.
   - **The commit message is written from the output:** first `git diff --cached --stat` and every search with
     its output, then the message.
   - **Data rules** (tenant separation, visitor and customer data, secrets) **and negative claims** (sentences
     that say something does not happen, such as "we never send ..." in a privacy policy or in interface text)
     get evidence or a test for each path on which data comes in.
   - If the build deviates from the spec, that is a dated amendment in the spec: a note that records the change
     and its reason. Details and exceptions, such as a test that was written after the code, a major upgrade and
     migrations: [references/build-and-verify.md](references/build-and-verify.md).
6. **Verify automatically.**
   - Read check output in full. Make the next step conditional on the exit code, and run a gate in a tool call
     of its own (working agreements, "Evidence").
   - **Evidence folder.** The full output of each gate goes into a log of its own in the evidence folder, ending
     with a line `EXIT=<code>`. One overview lists every gate with its name, its command and its exit code. The
     run writes the exit codes itself; none is typed in afterwards. This plugin ships no script for that
     ([references/build-and-verify.md](references/build-and-verify.md), "Verification run").
   - **Link check.** If the phase changes Markdown files and the repository has a link checker, it runs with the
     gates. If the repository has none, ask the user. Do not fetch a tool of your own choice.
   - A **fresh reviewer**, one without the history of the session, reads every round before the user tests. The
     plugin's `aes:change-reviewer` is meant for this; it is new and not yet proven in use
     ([references/build-and-verify.md](references/build-and-verify.md), "Reviewer brief").
   - **A review finding is not a build order where the user has limited the scope of the work** (working
     agreements, "Scope of the work"): such findings are presented with severity and effort, not built silently.
     After the fixes the reviewer is called again with its first report and checks them.
   - For the reviewer and for every subagent, the data rules for their own probes hold: only test data, never
     real visitor or customer data. Where the product has accounts, that means test organisations and throwaway
     accounts. Test data is invented; domains end in `.example`.
7. **A test guide for the user ends every round:** the checklist of what only the user can check. Details in
   [references/test-guide.md](references/test-guide.md), an example in
   [examples/search-spec-and-test-guide.md](examples/search-spec-and-test-guide.md). The next round starts only
   after the user's feedback. New requirements that come out of it: if small and on topic, a round of their own
   with approval; otherwise the backlog. Findings outside the task are reported, not built.
8. **Merge only on an explicit instruction for the specific pull request, such as "merge" or "to main".** Approval
   of the plan and "looks good" after testing are not such an instruction. The pull request of the phase is
   merged after the last round; a round with a pull request of its own is merged after that round. The phase
   session merges pull requests with code itself; pull requests that change only documentation are merged by the
   strategy session. **Ask about merging only after the user has answered the test guide, never in the same
   batch of questions.** A yes to "merge" applies to the code as it was when you asked, and another answer in the
   same batch can send you back to change that code. Before the merge, rebase onto the newest main branch and
   run the suites again. Merge one pull request at a time. The merge counts only once there is evidence that the
   host reports it as merged. Content of the pull request, deployment and starting values:
   [references/build-and-verify.md](references/build-and-verify.md), "Merge".
9. **Closing, in a pull request of its own that contains only documents.** After the code is merged, the phase
   session writes the closing documentation in its worktree, on a new branch cut from the main branch as it is
   after the merge, and opens a pull request for it. The strategy session merges that pull request. Only then are
   the branches and the worktree removed.
   - **What it contains:** the status in spec and plan, the build log (the record of what each phase delivered,
     `templates/build-log.md`), the backlog (`templates/backlog.md`), the lessons log, the handover, and facts
     for `CLAUDE.md`.
   - **`CLAUDE.md` takes only facts from the code, placed where the code is:** the `CLAUDE.md` of that directory,
     or the path-bound file that covers it where the project keeps such facts in files of that kind. The project
     profile says which. A change to the rules of working, to the project profile or to a project skill is not
     written here; propose it in the lessons log.
   - Update the memory, if the project keeps notes for the agent across sessions. Tell the user the steps that
     remain after the deployment.
   - **Handover** with four fixed fields (`templates/handover.md`): provably done, with evidence · tried, and why
     it did not work · still open, each leftover item with a backlog number of its own · the exact next step.
     The template adds what is waiting for the user, the retrospective, and a list that points to the findings
     and proposals of the phase in the backlog and the lessons log.
   - **Retrospective** with four questions: What went well? What had to be reworked, and what did only the user's
     test guide find? What should change in the procedure? **What belongs in a skill?** (`aes:skill-practice`)
     Build this last answer from the skill notes of the phase, not from the memory of the session.
   - The answers go into the lessons log as entries. Changes to the procedure go there only as a proposal.
   - In tracks with a business goal, for example sales, the result comes first and the documentation second.

## Fast track for security patches

Everything above is the full process. The fast track is its short path for a security patch. It applies only when
the planning prompt chooses it, and only to a patch release or to a minor release whose release notes name no
change in behaviour: [references/fast-track.md](references/fast-track.md).

## Record at once

When the user reports a fault or corrects the agent, a lessons-log entry is written at once, or the counter of an
existing lesson goes up. From the second occurrence on, the entry carries a proposal for a rule, as an automatic
check where that is possible. If the correction concerns a skill of this plugin, the entry says so, and a pull request for
the skill follows when the user asks for it (`aes:skill-practice`). In severe cases (data loss, security, data crossing tenant boundaries, real visitor
or customer data) the proposal for a rule is written at the first occurrence.

**Skill notes are written at once, not at the end.** When a long session is summarised to free context, the
summary can lose corrections. Every correction by the user and every insight that carries over to other work goes
into the skill notes of the phase at that moment (`templates/skill-notes.md`; stored where the project profile
says): the date, what prompted it, the user's words verbatim, what was wrong and what is right, the skill it
belongs to, and the place where it happened, which later serves as the example.

## Common mistakes

A table of mistakes and what to do instead:
[references/common-mistakes.md](references/common-mistakes.md).

## Example

- [examples/search-spec-and-test-guide.md](examples/search-spec-and-test-guide.md): an invented case. The head of
  a spec with its decision table and the starting values measured before the build; one row of the
  implementation plan with the red and the green commit that belong to it; the test guide of the first round,
  which keeps only what needs the user's judgement; and the "Round done" message.

## Sources

- `EnterWorktree`, the project configuration and path-bound rules ("Where you work"): Claude Code documentation,
  pages on worktrees and memory, read on 27 December 2026.
- That a question dialog can cover the text written just before it (step 2) is the author's observation in
  Claude Code. It is not in the documentation.
- The statements about GitHub and PostgreSQL carry their source at the top of
  [references/build-and-verify.md](references/build-and-verify.md).
