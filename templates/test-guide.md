# Test guide: phase <name>, round <n>

The manual checklist the agent hands the user at the end of a round. It contains only what needs the user's eyes,
judgement or accounts. No Git commands, and no placeholders in anything meant for copying.

## What this is about

How things were before (with the measured value), what is different now, what you check, and how long it takes.

If this takes you longer than about 15 minutes, the big picture comes first: where the phase stands, what the
result is needed for, what has been prepared and why, and one example for each decision.

## Preparation

- Test server: <address>, on a port of its own; its log is at: <path>
- What has been prepared for you, and why:

## Steps

One section per thing to judge. Finished sections carry "done on <date>, do not run again". A section that guards
against a regression names the change it secures.

### A: <what you judge>

- **What to do:** the visible label and where it is on the screen. What you are to type is written out as one
  block to copy.
- **The agent's first check:** approve | reject, with a comment that is ready to use | look at it yourself
- **How to judge it:** the criterion
- **What each choice leads to:**
- **Checked against:** which evidence
- **What a comment of yours is used for:**

Notes for the agent who fills this in:

- A value you ask the user to check is shown itself, visibly marked, not in an excerpt where it has to be found.
- A step that makes an AI model respond says which behaviour is expected.
- A step with deliberately wrong input names its purpose and warns against running it on production.
- Where the same manual step repeats many times: "one row first, then report back".

## Already verified

Measured by the agent. One line per piece of evidence.

| What | Result | Conditions |
| --- | --- | --- |
| the statement as a sentence | number, exit code or location (`file:line`) | version, place, path, date; limit of the measurement; where the evidence is stored |

## Not verified (on purpose)

What was left unmeasured, and why.

## Open with you

Decisions and manual work that only you can do, each with a recommendation. The question whether to merge is not
asked here; it comes after your answers.

---

**Round done** (the message that hands the round to the user): the full local path to this guide and the section
of the round, the address of the test server, and for each gate the command and its exit code.
