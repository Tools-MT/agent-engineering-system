# Guide: how the Agent Engineering System works

**English** | [Deutsch](guide.de.md)

The README lists what is in the plugin. This guide explains how the parts fit together, in the order you will
meet them. Most sections name the file behind them, so you can read the rule itself.

## The problem it answers

An agent can write code. What goes wrong in practice is around the code:

- **The session forgets.** What was decided, and why, lives in a chat that ends. The next session starts from
  nothing and reopens questions that were settled.
- **The builder is its own judge.** The session that wrote the change reports that it works.
- **"Nothing found" ends the search,** although the search could not have found anything.
- **A correction is made once** and has to be made again next week.

The system answers with four things: documents next to the code, sessions with a fixed role, evidence instead
of assertion, and a person who decides.

## Project memory: documents next to the code

The system keeps what a project knows as plain files in the repository. The agent reads them before a task
and writes to them after it. The plugin ships a template for each:

| Document | Template | What it holds |
| --- | --- | --- |
| Project brief | `templates/project-brief.md` | goal and direction, in the user's words |
| Roadmap | `templates/roadmap.md` | the phases in their order |
| Decision log | `templates/decision-log.md` | what was decided, when and by whom |
| Backlog | `templates/backlog.md` | open items, each with a number and a source |
| Lessons log | `templates/lessons-log.md` | lessons from the phases, with proposals for rules |
| Build log | `templates/build-log.md` | what each phase delivered, backed by commits |
| Project profile | `templates/project-profile.md` | where these files live, and the project's commands and gates |

One rule keeps this honest: memory, old documents and the backlog are hints, not evidence. Before a statement
about the code is made, it is checked against the code (`templates/working-agreements.md`, "Evidence").

## Two kinds of session

**The strategy session** decides what the project builds next and changes no application code. It reads the
handovers, sorts findings into the backlog, reviews the lessons log and, once the user has decided, writes the
planning prompt for the next phase (`skills/strategy-session/SKILL.md`).

**The phase session** delivers one phase. It starts when the user pastes the planning prompt into a fresh
session, and it keeps that role to the end (`skills/phase-workflow/SKILL.md`).

You can start without the first kind. Without a strategy session the user takes its place, and the task
description stands in for the planning prompt.

## The eight stations

**1. Brief.** A wish becomes a task that a fresh session can pick up without asking back. The planning prompt
has a fixed form: goal and reason in the user's words, the raw material, guard rails, and a definition of done
made of objective checks only, such as tests, counts and exit codes (`skills/planning-prompt/SKILL.md`). If a task is too
shallow, `aes:deepen-prompt` answers four questions about it and rewrites it, as long as the original or shorter. If the idea comes
from a video or an article, `aes:assess-source` checks each claim against the real state of the project first.

**2. Plan.** The phase session analyses read-only, then asks its questions bundled: at most four at a time,
each with a recommendation. Then come the spec and the implementation plan. After the user's approval a fresh
reviewer, `aes:plan-reviewer`, reads the plan before the first work package. A mistake found in the plan costs
a paragraph; found after the build it costs a round.

**3. Build.** The work happens in rounds. Each work package has a gate, a check that passes or fails. The test
comes first and fails; then comes the code that makes it pass. A fix is finished only when the question "where
else does this mechanism exist?" has a written answer.

**4. Review.** The session that built a round does not review it. `aes:change-reviewer` reads it without the
history of the session. A review finding is not a build order where the user has limited the scope.

**5. Acceptance.** Every round ends with a test guide. It holds only what needs a person: eyes, judgement,
accounts. Everything a machine can measure, the agent has measured and listed under "Already verified"
(`skills/phase-workflow/references/test-guide.md`). How a claim is proven is the subject of
`aes:verification-methods`: write the statement out, compare its conditions with those of the measurement, and
run a counter-check for every "not found". If a precondition is missing, the result is "inconclusive", not
"absent".

**6. Delivery.** A pull request is merged only on an explicit instruction for that pull request. Approving a
plan is not an instruction to merge.

**7. Operation.** A radar run scans what has changed outside the project, for example security advisories for
the installed versions. A security patch can take the fast track
(`skills/phase-workflow/references/fast-track.md`).

**8. Learning.** A correction from the user is written into the skill notes at once, in the user's words. At
the end of the phase each insight is sorted: a fact about this project, or material for a skill
(`skills/skill-practice/SKILL.md`). Two hooks work for this in a long session: before a compaction one
prints instructions for the summary, after it the other adds the freshly measured Git state (`hooks/README.md`).

## How to begin

1. Install the plugin and copy `templates/working-agreements.md` into your `CLAUDE.md`. The skills rely on it.
2. Try one skill on one task. `/aes:verification-methods` is a good first one: call it when something is about
   to be called done.
3. For a whole project, fill in `templates/project-profile.md`, open a session with `aes:strategy-session` and
   let it write the first planning prompt. Paste that prompt into a fresh session.

Each skill has an invented example of what it produces, under `skills/*/examples/`. Reading one of them is the
fastest way to see whether this way of working suits you.

## What it does not do

- It adds no features to your product.
- It enforces nothing by itself. The rules are text that the agent follows; the two hooks add context and block
  nothing.
- The skills, agents and templates are in English.
- It has not been used in practice in this English form. The state of each part is in the README, under "Status".

## Where it comes from

The method comes from a German working edition used in the author's own projects. The whitepaper behind
it is in German: https://michel-trenkner.de/arbeitsweise
