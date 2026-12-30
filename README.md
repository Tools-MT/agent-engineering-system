<p align="center">
  <img src="assets/hero.png" alt="Agent Engineering System: a coordinated engineering system for AI agents. One path through eight stations, from brief to learning, and what was learned goes back in." width="100%" />
</p>

<p align="center"><strong>English</strong> | <a href="README.de.md">Deutsch</a></p>

# Agent Engineering System

A coordinated engineering system for AI agents: skills, review agents and hooks that plan, verify and remember
what matters. The decisions stay with a person.

It is a plugin for Claude Code, called `aes`. It does not add features to your product. It gives the agent a way
of working: who decides what, in which order work happens, what counts as proof, and where lessons go so that the
next session does not repeat the mistake.

```
/plugin install aes --marketplace Tools-MT/agent-engineering-system
```

One step, on Claude Code 2.1.275 or later. On an older version, add the marketplace first
(`/plugin marketplace add Tools-MT/agent-engineering-system`) and then install `aes@tools-mt`.

Then copy the working agreements into your `CLAUDE.md`; the skills rely on them. The file is
`templates/working-agreements.md` in this repository. After the installation it also lies in the plugin's folder
on your machine, so you can simply ask the agent to copy the working agreements of the aes plugin into your
`CLAUDE.md`.

## The path every piece of work takes

Brief → plan → build → review → acceptance → delivery → operation → learning.

| Station | What happens | What carries it |
| --- | --- | --- |
| Brief | A wish becomes a task that a fresh session can pick up without asking back. | `aes:strategy-session`, `aes:planning-prompt`, `aes:deepen-prompt`, `aes:assess-source` |
| Plan | Analyse, ask, then spec and implementation plan. Nothing is built yet. | `aes:phase-workflow`, agent `aes:plan-reviewer` |
| Build | The test comes first and fails. Then the code that makes it pass. | `aes:phase-workflow`, `aes:verification-methods` |
| Review | The session that built it never reviews it. | agent `aes:change-reviewer` |
| Acceptance | What only a person can judge is in a test guide; everything else the agent has measured. | `aes:phase-workflow`, `aes:verification-methods` |
| Delivery | Pull request, merge on an explicit instruction, deployment. | `aes:phase-workflow` |
| Operation | Security advisories and updates, in a radar run when one is due. | `aes:strategy-session`, the fast track in `aes:phase-workflow` |
| Learning | Every correction is written down. If it carries over, it becomes a rule or a skill. | `aes:skill-practice`, hooks |

## What is in it

| Part | Count | Where |
| --- | --- | --- |
| Skills | 7 | `skills/` |
| Review agents | 2 | `agents/` |
| Hooks | 2 | `hooks/` |
| Templates | 16 | `templates/` |
| Scripts | 1 | `scripts/` |

**Skills**

| Skill | Use it when |
| --- | --- |
| `aes:strategy-session` | you set direction, keep the roadmap, sort findings, or decide what comes next |
| `aes:planning-prompt` | a fresh session is to take over a phase and needs a prompt it can start from |
| `aes:deepen-prompt` | a task should become deeper, not longer |
| `aes:assess-source` | you found a video, a talk or an article and want to know what it means for your project |
| `aes:phase-workflow` | a session delivers a phase: analyse, plan, build in rounds, verify, hand over |
| `aes:verification-methods` | something is about to be called verified, fixed, live or absent |
| `aes:skill-practice` | a skill is created, tested, refined or retired, or a third-party skill is to be adopted |

**Agents.** `aes:plan-reviewer` reads an approved implementation plan before the first work package.
`aes:change-reviewer` reads the result of a round before you test. Both are instructed to change nothing in the
project; they can run check commands and write their own report file.

**Hooks.** Before a compaction, instructions for the summary; after it, the freshly measured Git state. See
`hooks/README.md`.

**Templates.** Working agreements, project profile, project brief, roadmap, decision log, backlog, lessons log,
build log, security queue, planning prompt, spec, implementation plan, test guide, skill notes, handover, pull
request. Copy what you need into your repository; keep the security queue out of a public one.

**Script.** `scripts/secret-scan.mjs` looks for credentials before a commit or a publication. Its limits are
stated at the top of the file.

## Start here

| You want to | Start with |
| --- | --- |
| try it on one task | copy the working agreements, then ask for the task; call `/aes:verification-methods` when something is about to be called done |
| run a project with it | fill in `templates/project-profile.md`, then open a session with `aes:strategy-session` and let it write the first planning prompt |
| deliver one phase | paste the planning prompt into a fresh session; its first line is `We are working on phase <name>. Follow the skill aes:phase-workflow.` |
| review a plan or a change | call the agents `aes:plan-reviewer` and `aes:change-reviewer` |
| adapt it | change your project profile and, with care, Part 2 of the working agreements: the skills rely on six of its rules, and the template names them |

## What it looks like

Every skill ships one invented example of what it produces. Three to start with:

- a planning prompt that a fresh session can start from: `skills/planning-prompt/examples/desk-checkout.md`
- a spec excerpt with its decisions, and the test guide of the same phase:
  `skills/phase-workflow/examples/search-spec-and-test-guide.md`
- an empty search result and the counter-check that makes it mean something:
  `skills/verification-methods/examples/empty-result.md`

## Without the system, with the system

| Without | With |
| --- | --- |
| The session that wrote the code says it works. | A fresh reviewer reads it, and each claim has a line of evidence with its conditions. |
| "Nothing found" ends the search. | A counter-check shows whether the search could have found anything; otherwise the finding is "inconclusive". |
| The fix repairs the place that was reported. | The sibling search asks where else the mechanism exists, and the answer is written down. |
| The plan is reviewed once it is built. | The plan is reviewed before the first work package. |
| The user clicks through a checklist. | The agent measures what a machine can measure; the test guide holds only what needs a person. |
| A correction is forgotten with the session. | It goes into the skill notes at once and is sorted at the end of the phase: project fact or skill. |

## Requirements

- Claude Code 2.1.275 or later for the one-step install (the version is the one `claude plugin validate` names in
  Claude Code 2.1.358; checked on 26 December 2026).
- Node.js on the `PATH` for the hooks and the script; Git for the hook after compaction.

## Status

What is proven and what is not, on the day of publication.

- The method comes from a German working edition used in the author's own projects. This English edition is newly
  written from it: real incidents, names and numbers were removed, the rules were kept as mechanisms. It has
  not been used in practice in this form.
- The two agents are new and not yet proven in use.
- The hooks have unit tests and were loaded by Claude Code 2.1.358 on Windows. macOS and Linux inside Claude Code
  are not measured. Without Node.js on the `PATH`, the hooks do not run and the session continues normally.
- Whether the English skill descriptions trigger at the right requests has not been measured.
- All examples are invented and marked as such.
- Statements about other software name their source and the date they were checked.

## Background

How the parts fit together, station by station: `docs/guide.md`.

The whitepaper behind this method (in German): https://michel-trenkner.de/arbeitsweise

More about the author: https://michel-trenkner.de

If the system helps you, a star tells others it is worth a look.

## Maintenance

This repository is assembled from the author's private working repository and follows the German working edition
at irregular intervals. Issues and pull requests are welcome;
there is no promise of a response time. A change that is accepted is made in the working repository and arrives
here with the next release, with credit; the pull request itself is closed with a link to that release, because
the next assembly would overwrite a merge made here. Please report security problems privately to
hallo@michel-trenkner.de, not in a public issue.

How to contribute: `CONTRIBUTING.md`. Security: `SECURITY.md`. What changed: `CHANGELOG.md`.

## Licence

MIT. See `LICENSE`.
