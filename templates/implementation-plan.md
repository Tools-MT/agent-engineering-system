# Implementation plan: phase <name>

**Status:** draft | approved by the user on <date> | plan review done on <date> | being built | done

Implements the spec at: <path>

## Rounds

A round is a slice of the phase that the user tests before the next begins.

### Round 1: <what the user can see or do afterwards>

| Work package | What | Gate | Sibling line |
| --- | --- | --- | --- |
| 1.1 | | a command with a pass-or-fail result that anyone can run, and the result that counts | where else this mechanism exists: the search command and what the analysis found, or "none, new mechanism" for a package that only adds something new |

A gate depends neither on the user's opinion nor on the say-so of the agent that wrote the plan. Each work package
is two commits: the red test, then the code that turns it green.

**Pull request:** the one pull request of the phase, or one of its own if this round is to go live alone.

**Test guide in outline:** what the user will check after this round, and what the agent measures itself.

**Manual work scheduled for the user:** what, when its result is needed, and whether it will still be valid then.

**Shared resources and cost:** which shared resources the round touches and how that is coordinated; what costs
money or quota, with a number.

## Order and dependencies

What has to be probed first because everything else depends on it.

## Findings of the plan review

A fresh reviewer (`aes:plan-reviewer`, or a brief of your own) reads this plan after approval and before the first
work package. Findings that touch a decision of the user, the scope of the work or a commitment go to the user
before implementation; the rest are worked in as dated amendments.

| No. | Finding | Severity | Touches decision, scope or commitment? | State |
| --- | --- | --- | --- | --- |

## Amendments

| Date | Amendment | Finding no. |
| --- | --- | --- |
