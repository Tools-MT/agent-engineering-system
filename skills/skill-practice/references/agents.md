# Subagents: when, how, with what

A subagent is a second session that the agent starts for part of a task: an empty context of its own, a task of its
own, tools of its own, a model that can be chosen. Only its final report comes back, and it cannot put a question
to the user on the way; permission prompts of a subagent running in the foreground still reach the user. A
subagent file fixes task, tools and model, so that the agent does not write them anew every time. A subagent is
therefore not knowledge but a way of working; knowledge belongs in a skill.

Claude Code calls these files agents and keeps them in a folder `agents/`. This page says subagent, to keep them
apart from the agent, which is the session doing the work.

## Contents

Skill or subagent · When to start one · Writing the task · Creating a subagent file · What this package ships ·
Traps · Sources

## Skill or subagent

| Question | Skill | Subagent |
| --- | --- | --- |
| Are the user's answers needed along the way? | yes | no, it cannot ask |
| Should someone look at it who does not know the conversation? | no | yes, that is its main use |
| Does a lot of intermediate material arise that the agent does not need? | no | yes |
| Does it change files the agent is working on right now? | yes | no |

## When to start one

Start one when the workflow requires it, or when the task means reading a lot and you need only the conclusion.
The workflow of this package (`aes:phase-workflow`) requires a fresh reviewer at the end of a round (one slice of
a phase that the user tests) and a review of an approved plan. For a question that three searches answer, a
subagent is not worth it: it reads everything anew that the agent already knows.

## Writing the task

- **What this is about,** the scope of the work with paths, what has already been ruled out, the form of the
  answer. The subagent knows nothing beyond that. Where a subagent file lists what it needs, as the two of this
  package do under "What you need", the task hands over all of it.
- **The data rules.** A subagent file can contain a base set, as both subagents of this package do; the task
  still names the project's own. When the agent starts a subagent whose file contains none, a general-purpose one
  for instance, it writes them into the task itself (working agreements, "Safety and data"). What the session
  agreed with the user is not in the subagent's context.
- **No hypothesis,** if you want an independent judgement. Otherwise the subagent confirms the hypothesis instead
  of testing it.
- **The report file is its first action,** and every finding goes into it at once. Name the file in the task. A
  subagent that writes only at the end loses everything when it stops early, at a usage limit for instance.
  Without a file named in the task, the report is the final message.
- **Name the model when you start it.** Without one, the model from the subagent's file applies, and if the file
  names none, the model of the session. Where a file inherits the model and the session runs on a smaller
  one, name the stronger model for that start.
- Its report is a hint, not evidence. Whatever a decision depends on, the agent checks itself.

## Creating a subagent file

1. Write a subagent file once you have needed the same subagent three times. Until then, write the task out each
   time.
2. The file is `agents/<name>.md` in a plugin, where it applies in every project that loads the plugin and is
   called `<plugin>:<name>` (a subfolder adds a segment to the name), or it is in `.claude/agents/` in the project.
3. Header: `name` as the file is named. `description` says what the subagent does, what it does not do and which
   other subagent fits instead, without the word "proactively", which invites the agent to start it unasked.
   `model` is stated explicitly. `inherit` is allowed only with its reason written down where a reviewer sees it,
   in the pull request that adds the file. `tools` is as short as possible; without that line the subagent gets
   every tool available to subagents.
4. Body: one sentence with the task, then the procedure, what it looks for, what is not a finding, the form of the
   report.
5. When several subagent files contain the same data rules, keep one source for that text and check that every
   file matches it.
6. A pull request, as for skills.

Descriptions are in the context of every session, so two sentences, not ten. Only subagent files belong in the
folder `agents/` of a plugin: Claude Code reads every `.md` file there as one, even without a usable header.

## What this package ships

| Task | Subagent |
| --- | --- |
| Read an approved plan before it is implemented | `aes:plan-reviewer` |
| Read the result of a round | `aes:change-reviewer` |

Both are new and not yet proven in use. They also serve as examples of a subagent file: each description names
the other subagent, each lists under "What you need" what the task has to hand over, and each contains a base set
of data rules. When the task names a report file, they create it as their first action.

Both inherit the model, because a public package cannot name your strongest one. Name it when you start them.

Both have `Bash` for read-only commands and the project's check commands, and `Write` for the report file. That
they change no project file is an instruction in their text, not a block: a tool list with `Bash` and `Write`
cannot enforce it.

## Traps

- **Two subagents change the same file.** Run writing subagents one at a time, or each in a worktree of its own
  (a second working folder of the repository, on a branch of its own).
- **The subagent that may do everything.** One that only reads gets no `Edit`. It gets `Write` only to keep its
  report file.
- **A reviewer on the weaker model because it is cheaper.** What a weaker reviewer misses does not show as a gap in
  its report. Security and data reviews run on the strongest model only.
- **Passing its report on to the user unread.** Only the summary of a subagent returns to the agent's
  conversation; do not count on the user having read it. The agent says in its own words what matters.

## Sources

The statements about Claude Code on this page were checked against its documentation on 27 December 2026, together
with those in the skill itself; the pages are listed there under "Sources".
