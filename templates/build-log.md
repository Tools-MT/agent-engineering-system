# Build log

The record of what each phase delivered and how it was verified. One section per phase, newest first. The build
log records the course of the work; rules belong in `CLAUDE.md` or a skill, decisions in the decision log, open
items in the backlog.

## Phase <name>

- **Status:** planned | running | done on <date>
- **Pull requests:** with the merge commit
- **What was built:** in two or three sentences
- **What was verified, and how:** gate, command, exit code, where the evidence is
- **What was left out on purpose:** with the backlog number
- **Warnings of the production build after the merge:** read, and new ones entered in the backlog

In the fast track, this section also carries the evidence and the test guide, because there is no separate spec
and plan.
