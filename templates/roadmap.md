# Roadmap

Kept by the strategy session (`aes:strategy-session`, step 5). The sections stay in this order.

## 1. Guidelines

The user's guiding sentences, word for word, with the date.

## 2. Starting position, checked against the code

Checked on <date>, `main` at <commit>. A row that was checked later says so in its own cell.

| Capability | State | Location |
| --- | --- | --- |
| | real \| stub \| missing | `file:line` |

A capability is one thing the product lets someone do. A stub is a surface with nothing working behind it.

## 3. Milestones

| Milestone | How to recognise it (checkable) | Estimate |
| --- | --- | --- |

## 4. Phases in order

Status: `planned` · `running` · `done` (with the merge commit) · `removed` (with the decision)

| Order | Phase | Content | Needs | Origin | Milestone | When | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | planned |

- Phases have a name.
- "Order" is a number for a phase on a track, and "side track" for smaller work beside the tracks.
- "Needs" lists phases, decisions or manual work that must be done first.
- "Origin" names the guideline, decision, backlog item or finding the phase comes from.
- "When" is the month or period in which the phase fits. It is an estimate, not a reason to wait.

After a direction review, each phase also has its bet:

| Phase | Worth building if | Refuted by | Observation available on | Value depends on |
| --- | --- | --- | --- | --- |

Fill "Value depends on" only if the project builds on language models: the AI model, the harness (the program
around an AI model that runs its tools and enforces the rules) or domain knowledge.

## 5. Dependencies

What blocks what, in one line each.

## 6. Working in parallel

| Track | Running now | Next |
| --- | --- | --- |

Side tracks, if any, with what they touch. When a planning prompt is handed over, the user gets an excerpt of this
section: for each track the running phase and the next ones, the side tracks, and the milestones with their
estimates.

## 7. Tasks without code

What only the user can do (accounts, contracts, decisions with a deadline), with the date it is needed.

## 8. Trace

| Source (guideline, decision, backlog item, finding) | Where it went (phase, guard rail, rejected) |
| --- | --- |

In this table every phase and every decision appears exactly once. Nothing is planned here that has no origin.

## 9. How to check this roadmap

- Every phase has an origin; every phase on a track has a milestone.
- Every "needs" points at something that exists.
- Section 2 was checked against the code, not copied from an older version of this page.
- In section 8 every phase and every decision appears exactly once.
