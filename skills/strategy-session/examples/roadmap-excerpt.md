# Example: a roadmap excerpt

This case is invented for illustration.

## The situation

A tool library run by volunteers has a small web app. Members reserve tools online, and volunteers hand them out
at the desk on lending evenings. The user founded the library and wrote the first version of the app. The user
asks the strategy session what should be built next.

The backlog lists "desk checkout" as done and "reminder e-mails" as the next item. The obvious proposal is to
start the reminders.

The strategy session does not take the order from the backlog. Before it proposes an order of phases, it prepares
three things: the state of each capability checked against the code, the user's own words, and a trace. The
excerpt below is the result. It shows the guidelines, the starting position, the milestones, the phases and the
trace. The sections "Dependencies", "Working in parallel", "Tasks without code" and "How to check this roadmap"
are left out here.

## 1. Guidelines (the user's words, 3 February)

1. "A lending evening has to work without me in the room."
2. "No card payments before the second branch opens."
3. "A member never sees what another member has borrowed."

## 2. Starting position, checked against the code

Checked on 5 February, `main` at the commit tagged `v0.6.0`.

| Capability | State | Location |
| --- | --- | --- |
| reserve a tool online | real | `app/reservations/create.ts:41`; the browser test for it passes |
| hand out and take back at the desk | stub | `app/desk/checkout.ts:12` reports success and writes no loan |
| volunteer role | real | `app/auth/roles.ts:8`; a volunteer can open the desk page and no admin page |
| reminder for overdue loans | missing | no code; it needs loans with a due date, and no loan is ever written |
| card payments | missing | no code |
| second branch | missing | `db/schema/tools.ts:5`; no table knows a location |

The second row changes the plan. The backlog entry was a hint, and the code is the evidence: the desk screen
exists, the function behind it does not.

## 3. Milestones

| Milestone | How to recognise it (checkable) | Estimate |
| --- | --- | --- |
| M1: a lending evening without the founder | a browser test signs in as a volunteer without admin rights, hands out a test tool and takes it back; afterwards exactly one closed loan exists | end of March |
| M2: the second branch is open | a member of branch A gets zero rows for the loans of branch B, with a counter-check that the same query returns the member's own loans | September |
| M3: expensive tools go out against a deposit | a browser test hands out a tool marked as expensive only after a test deposit is recorded | not before M2; no date yet |

## 4. Phases in order

Status: `planned` · `running` · `done` (with the merge commit) · `removed` (with the decision)

| Order | Phase | Content | Needs | Origin | Milestone | When | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | desk-checkout | loans are written at the desk and closed on return | nothing | guideline 1; finding of 5 February (stub) | M1 | February to March | planned |
| 2 | branches | tools and loans belong to a location | desk-checkout | decision D1 of 3 February (a second branch opens in autumn) | M2 | summer | planned |
| 3 | card-deposits | a deposit by card for expensive tools | branches | guideline 2, which sets the earliest time | M3 | after M2 | planned |
| side track | overdue-reminders | members are reminded when a loan is overdue | desk-checkout | backlog item 14, the user's idea of 20 January | none | after desk-checkout | planned |

Why this order, by the four ordering criteria:

- **Risk for security and data** decides nothing here. The audit of the dependencies on 5 February reports no open
  advisory, and guideline 3 cannot be broken yet: no loan is written (second row of the starting position).
- **What the next milestone depends on** puts desk-checkout first. M1 cannot be reached while the desk writes
  nothing.
- **Dependencies** move the reminders behind desk-checkout: they need loans with a due date. The reminders have no
  milestone, so they run as a side track once desk-checkout is merged, and only if the user has time for a second
  test guide in those weeks.
- **Effort** changes nothing: no two phases compete for the same place in the order.

One thing is decided before the launch, apart from the order: how a location is stored cannot be changed once
the second branch lends tools. This goes to the user as a decision question before the phase
"branches" starts, not during it.

## 8. Trace

In this table every phase and every decision appears exactly once.

| Source (guideline, decision, backlog item, finding) | Where it went (phase, guard rail, rejected) |
| --- | --- |
| guideline 1, with the finding of 5 February that the desk is a stub | desk-checkout. In the backlog the status "done" is struck through and replaced by "scheduled", with the date and the finding; it is not overwritten |
| decision D1 of 3 February: a second branch opens in autumn | branches |
| guideline 2 | card-deposits, not before M2 |
| backlog item 14 | overdue-reminders |
| guideline 3 | no phase of its own; it becomes a guard rail in every planning prompt, a limit each phase must keep |
| decision D2 of 3 February: volunteers get no admin rights | no phase of its own; already real (`app/auth/roles.ts:8`) |

## What goes to the user

One recommendation with its reason, then the question: start desk-checkout now and the reminders afterwards as a
side track, instead of the reminders first. The reason is the second row of the starting position.

Below the question stands the excerpt of the roadmap, so that the user sees where each session will sit:

- Track A: **desk-checkout** (next to start) → branches → card-deposits
- Side track: overdue-reminders, after desk-checkout is merged
- Milestones (estimates): M1 end of March · M2 September · M3 not before M2
- Fresh sessions to start after the decision: one, for desk-checkout

After the user's decision the strategy session writes the planning prompt for desk-checkout and opens a pull
request with the roadmap, the corrected backlog entry and the decision.
