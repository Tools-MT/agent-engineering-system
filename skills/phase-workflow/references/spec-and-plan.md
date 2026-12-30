# Spec and implementation plan: details for step 3

Step numbers refer to the procedure in the skill. Where the files are stored is in the project profile
(`templates/project-profile.md`). Starting points: `templates/spec.md` and `templates/implementation-plan.md`.

## Implementation plan

The plan names the rounds, the work packages with their gate and sibling line, and the test guide in outline.

- **Every gate is a command with a pass-or-fail result that anyone can run.** It depends neither on the user's
  opinion nor on the say-so of the agent that wrote the plan. The plan review looks at exactly that
  ([build-and-verify.md](build-and-verify.md), "Plan review").
- **The sibling line** answers "Where else does this mechanism exist?" for every work package that fixes or
  changes an existing mechanism. In the plan it names the search command and what the analysis found; the commit
  message later repeats the command with its result. A work package that only adds something new writes
  "Siblings: none, new mechanism".
- **Pull request.** The plan says for each round whether it goes into the one pull request of the phase or goes
  live on its own, with a pull request of its own.
- **Manual work for the user.** If the plan schedules manual work for the user, it says when the result of that
  work is needed and whether it will still be valid then.

## What the spec contains, where it applies

- **How services behave is proven once for real before the build,** with a throwaway call or a smoke test (one
  real request that shows the service answers as expected). Documentation alone is not enough. If the call costs
  money, only with the user's approval.
- **Reference projects** from the analysis, each with its link, its licence, how mature it is and the decision
  about it. When an existing project serves as a reference project for the build: a table feature → adopted /
  adapted / left out, approved by the user. Copied code names project, commit and licence in the file header.
- **Starting values:** what the phase is meant to change is measured before the build, with the conditions of
  the measurement (version, place, path, date), so that before and after can be compared.
- **A sketch of the layout,** where the phase builds a page for visitors, with the comparable sites it was held
  against.
- **Appearance is not fixed in the spec.** The user decides it at the running page, for each surface in light
  and in dark mode. The spec lists the surfaces that are decided that way; the decision is made in the test
  guide of the round and then recorded in the spec.
- **Composite states:** where several settings together decide what happens, the spec names the effective state
  and its source. The effective state is shown in every place, not the stored one, and each place gets a
  counter-example. A switch can be stored as "on" and still have no effect because a higher level turns it off.
- **Terms with boundary cases:** every term that becomes a rule or a metric is written down with three boundary
  cases taken from real data; where the real records contain visitor, customer or conversation data, keep the
  case and replace the values with invented ones.
- **Role names per operating mode.** Where a product runs in more than one operating mode, for example hosted
  for many tenants or installed for one, role names are stated for each mode.
- **Preconditions per finding:** if one is missing, the result is "inconclusive", never "not there". For each
  precondition there is one test in which only that precondition is missing.
- **The skills used and the gaps** from the skill inventory in step 1.

## Accounts, roles and tenants (steps 1 and 2)

This section applies where the product has accounts.

- **The target state first.** The analysis names which organisation is meant to work on which domain with which
  sign-in methods, and where that is written (roadmap, target architecture, decision log). If it is written
  nowhere, ask. Only then comes the current state. What the code allows today is not a product decision; it only
  shows the distance to the target. Code can allow something that was never intended, and questions built on it
  presuppose a design nobody decided. So the spec states the target state before it says anything about the
  current code.
- **One person before the question.** A question about roles, permissions or ways into an account begins with an
  invented person and what that person wants to do ("Ana from accounting has no account and opens the invitation
  link ..."), and then gives the options. A term such as "owner" first gets one line that says what it is allowed
  to do in the code today. The spec presents such decisions as user stories before a state table breaks them into
  rows. The table is for the test, not for the decision: a person can judge a story, while a row in a table shows
  a combination of flags without the case behind it.
