# Testing a skill: trigger test and comparison run

The trigger test asks whether the skill loads where it should. The comparison run asks whether the work is better
with the skill than without it. Both are model calls on the user's account or quota: name their number and kind
beforehand and get the approval the working agreements require.

## Contents

Trigger test · Comparison run · Sources

## Trigger test

Claude decides from the name and the description of a skill whether to load it. The test sends twenty real
requests in fresh sessions, each three times, and records whether the skill is called.

- **You count by hand.** This package ships no tool for these runs: you send the requests and count yourself, or
  with a script of your own. To see whether the skill was called, check in the session transcript whether the
  skill was loaded.
- **The requests.** Word them the way the user really writes, without secrets and without other people's data.
  Some should trigger the skill; the others are near misses, with the same words but another skill responsible or
  no skill needed. A far-off request tests nothing.
- **When a result holds.** Only when every request that should trigger was called in at least 2 of 3 runs and
  every near miss in at most 1 of 3. Once in three shows that the skill can trigger, three in three that it does
  so reliably. Where requests fail, improve the description and measure again.
- **Before the run,** check that the skill is in the skill list **with** its description and that no second
  version of it is listed. In Claude Code, the skill list has a budget, a limit on the room it takes in the
  context. When the list exceeds it, every name stays but descriptions are dropped, starting with the skills used
  least; `/context` shows the list. If this is not met, the result is inconclusive.
- **No answer is not "did not trigger".** A run that returned no answer or ran into the time limit is
  inconclusive.
- **Parallel runs must not see each other's files.** A run that finds what another one wrote no longer measures
  its request alone.
- **The same partial rate everywhere is suspicious.** If every request that should trigger shows the same rate, 1
  of 3 each for instance, check the way you measure before you change the description.
- **The conditions of the run belong in the result.** A run in an empty folder does not show whether a project
  skill with a similar description wins in the project.
- **Sharpened by hand means new requests.** A description sharpened against failed requests is no longer tested by
  those requests. Measure again with requests nobody knew while sharpening; the new near misses are variants of
  the kind that failed.

## Comparison run

A real task, once with the skill and once without.

- **The run without the skill must read nothing that already contains the skill's content:** the spec, the
  decision log, earlier versions, examples in the repository. Or it runs in a project that has none of this.
  Otherwise the comparison measures those documents, not the skill.
- **An empty folder is not enough.** The user's settings can grant access to other folders, and a skill that is
  installed for the user is available there as well.
- **Check the run without the skill afterwards:** in its session transcript, no read outside the test folder may
  have succeeded. A list of attempted tool calls does not show that.
- **Two checks decide whether a run measured anything.** Beforehand, that what should be loaded is loaded.
  Afterwards, that the requested model really answered, because an error message such as a usage limit can come
  back in place of a successful answer. If one of them fails, the result is inconclusive.

## Sources

The statements about Claude Code on this page were checked against its documentation on 27 December 2026, together
with those in the skill itself; the pages are listed there under "Sources".
