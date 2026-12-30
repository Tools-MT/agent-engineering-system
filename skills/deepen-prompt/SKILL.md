---
name: deepen-prompt
description: Deepens a prompt, a planning prompt or a task that already exists, without making it longer. Use when the user says make this prompt deeper, not longer, sharpen this task before I hand it over, rewrite this task the way a professional would, or asks what a top professional would do with this task, and when the user pastes the four questions this skill is built on, even with nothing but a file name in front. Answers the four questions first (what a top professional would do that the task does not ask for, which unprocessed raw material they would start from, which methods and tools they would use, how the result can be checked independently of the user and the agent), checks the few assumptions those answers depend on, then rewrites the prompt so that it asks for exactly that. Does not write a new planning prompt from scratch (aes:planning-prompt), does not assess an outside source such as an article or a video (aes:assess-source) and does not carry out the task itself.
---

# Deepen a prompt

A prompt gets deeper when it hits the actual problem, starts from raw material and names a check that neither the
user nor the agent can influence. It does not get deeper through more points, more guard rails or more text.

The skill is built on the following text. A user can paste it word for word, with or without the file name of a
planning prompt in front:

> I want a deeper version of this task, not a longer one. Before you rewrite it:
> Say what a top professional in this field would do here that I am not asking for so far.
> Name the least processed source material they would start from, instead of what has already been prepared for me.
> Name the specific methods and tools they would use.
> Say how it could be checked, independently of you and me, whether the result is right.
> Then rewrite my prompt so that it asks for exactly that.

That is four questions, then the rewrite. A planning prompt is the prompt the user pastes into a fresh session so
that it takes over a piece of work; `aes:planning-prompt` writes one.

**The rewrite is as long as the original or shorter.** One exception: if the original task is only one or two
sentences, the rewrite may be longer. The answer then says openly by how much and why.

You can use this skill without the plugin's strategy and phase sessions. It refers to two documents a project may
keep: the decision log (what the user has decided, with dates) and the backlog (open items with a number and a
source). The plugin ships a template for each, `templates/decision-log.md` and `templates/backlog.md`; where a
project keeps them is written in its project profile (`templates/project-profile.md`). Paths that begin with
`templates/` are relative to the root of this plugin, two levels above this file. The opening "What this is
about" and the form of a decision question come from the working agreements
(`templates/working-agreements.md`, "Talking to the user").

## Steps

1. **Read the subject in full:** the prompt, and what it presupposes (decisions, backlog items, the code it names).
   In a phase session (a session that was started to deliver one phase, see `aes:phase-workflow`), deepening is
   work on the session's own task, not a change of role. The result is a proposal to the user, and the session
   does not go through the steps of a strategy session (`aes:strategy-session`).
2. **Before writing, check the two or three assumptions the deepening depends on,** in the code, in the installed
   package, on the live page or in a primary source. Read or measured, not supposed. If the prompt assumes how a
   library handles a step, read that place in the installed package. If it assumes what a page or an interface
   returns, request it and look. How to do that is covered in `aes:verification-methods`.
3. **Write the four answers,** each one concrete and with its source:
   - **Top professional:** the blind spot of the task, not a list of good practice. It can be a reframing ("the
     task is not the backup, it is the restore") or a separation (one complaint that is really several, each with
     its own cause).
   - **Raw material:** what a professional picks up first, before anyone has prepared it: code, the source of a
     package, counts in the database, raw server responses, real result pages, the user's own wording. Say
     explicitly what they do **not** start with: documentation, the build log (the project's running record of what
     was built) and summaries serve only for cross-checking.
   - **Methods and tools:** named and usable, not generic terms. For example a state table before the code, abuse
     cases for each transition, a restore drill, or a throwaway probe (a small experiment in a temporary folder that
     is removed afterwards).
   - **Independently checkable:** criteria that decide without the user and without the agent: a test that was red
     before, a count, an outside standard (a published checklist such as the ones OWASP maintains, a public
     validator that someone else runs), a measurement after a stated period.
4. **Rewrite the prompt** so that it asks for exactly these four things. In a planning prompt they go into the
   fields "Goal and why", "Work from the raw material", "Method" and "Definition of done", in this order
   (`templates/planning-prompt.md`). Decisions already made stay. What turns out to be an assumption becomes a
   question in the prompt ("not verified, measure in the first step"). A statement or figure under "Already
   researched", another field of the planning prompt, has its source and its date. If a conclusion depends on it,
   the source must be primary and current.
5. **Answer the user:** "What this is about" in one sentence, the four answers in brief, then where the rewrite is
   and by how much it is shorter or longer. The rewrite is in the file or the pull request; if the task exists
   only in the conversation, it is in the answer itself. If a new decision comes up on the way, ask it as a
   decision question with a recommendation. Do not write it into the prompt silently.

## What not to do

- **Do not make the prompt longer.** New sections, more guard rails and extra rounds are not depth. The wording
  above says so itself: "not a longer one".
- **Do not use an unverified figure as an argument.** A figure from an older or second-hand source can be out of
  date, and a conclusion that rests on it falls with it. A note such as "to be re-checked" protects the session that
  receives the prompt, not the argument.
- **Do not carry over a statement about the user's project from the old prompt** without checking it against the
  decision log. A prompt is a snapshot: what it says about the user's intentions can have been wrong when it was
  written, or a later decision can have replaced it.
- **Do not change role.** In a phase session, do not load the skill of another role (`aes:strategy-session`,
  `aes:planning-prompt`), and do not merge the rewritten prompt on your own. The role is set by the opening
  message, and merging needs the user's explicit instruction for the specific pull request (working agreements,
  "Order of work" and "Approvals and Git").
- **Do not put generic terms where a tool belongs** ("test thoroughly", "follow best practices"). A generic term
  can be neither carried out nor checked, so the session that receives the prompt fills it with whatever comes to
  mind.

## Example

- [examples/backup-task.md](examples/backup-task.md): two invented cases. In the first, a two-sentence task is
  deepened: two assumptions are checked first and neither holds, the four answers reframe the task, and the rewrite
  says by how much it grew and why. In the second, an excerpt of a planning prompt is deepened and gets shorter.
