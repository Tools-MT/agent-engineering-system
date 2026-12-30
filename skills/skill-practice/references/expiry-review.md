# Expiry review

Once a quarter, review all rules in skills and in `CLAUDE.md`.

## Contents

Why · Three questions per rule · Is the rule followed? · Plugins · Presenting the result · Candidates for
deletion · Sources

## Why

Rules grow with every phase and are never deleted. Some come from mistakes of a weaker model, some are covered by
a test by now, some no longer match the code. Very detailed instructions can also hold back a stronger model.
Question 3 measures that per rule.

## Three questions per rule

1. **Does it still match the code?** Read the file and the line. What no longer applies is corrected or deleted. A
   check that the files, identifiers and tests a rule names still exist does not check numbers: a limit quoted as
   a number can be out of date while every reference resolves. Quote a number that changes over time as the name
   of the constant that holds it.
2. **Does a test catch it today?** Then a pointer to the test is enough in the skill.
3. **Does today's model need it?** Run a typical task once with and once without exactly this rule and compare, as
   a comparison run ([testing.md](testing.md)). "Without" means a version in which only this rule is
   missing. For a rule in a skill, that is a copy of the plugin loaded with `--plugin-dir`, which replaces the
   plugin of the same name for one run. For a rule in `CLAUDE.md`, it is a worktree (a second working folder of
   the repository) in which the rule is deleted. Do not confuse this with two other switches of Claude Code:
   `--disable-slash-commands` disables skills and commands for the session and nothing else; `--safe-mode` starts
   with your customisations disabled and is good only as the counter-check "model without anything", not for a
   single rule.

Watch how much context the rules take. `/context` shows what each level costs in context: run it at the start of
a session, note the numbers at every review and treat growth as a finding. For rules by file pattern, count per
code file, not per rule: reading one file that matches several rules loads all of them together (the author's
observation). Look at the peaks once a quarter.

## Is the rule followed?

For rules that can be recognised by the tool call, count in the session transcripts how often they were broken,
before and since they were introduced. This is a count over files and needs no model call. For each rule, one of
these goes to the user as a proposal:

- **Rarely broken:** leave it.
- **Often broken, and the damage is on record:** a block (a hook) instead of text. A sentence can be skipped; a
  hook refuses every call that matches its pattern, and only those. An example is the rule that no check is
  followed by a pipe (working agreements, "Evidence"): a hook can refuse such a command.
- **Often broken, without damage:** narrow it or delete it.

Before you present a count, read a sample of the hits in the transcript. A pattern can match things that only look
like the subject of the rule, such as a file name that happens to contain the search word, and the wrong number is
then already in a question to the user. A new counting rule comes with one example of a violation and one of
compliance. What needs judgement cannot be measured this way.

## Plugins

The enabled plugins take up room in the budget of the skill list in every session (the budget is a limit on the
room the list takes in the context). Once a quarter: which are enabled, which have run since the last review, and
has a reviewed plugin updated itself since (its commit against the one recorded at the last review,
[third-party-skills.md](third-party-skills.md), step 6)? This package ships no tool that shows which skills have
run: keep a note when one is used, or the question cannot be answered at the review. Unused ones are switched off
once the user has agreed.

## Presenting the result

Not rule by rule, but in groups with a recommendation (keep, shorten, replace by a test, delete), as decision
questions: two to four options each, the recommended one first, as the working agreements describe them. The user
decides. A rule is deleted only when the user has agreed, and the date is noted in a table that is kept next to
the rules:

| Rule | Decision | Date |
| --- | --- | --- |
| the rule in a few words, with its place | kept, shortened, replaced by a test (which one) or deleted | when the user decided |

## Candidates for deletion

Rules that describe a single case instead of a mechanism. The author has turned such rules down more than once at
the moment they were proposed; the expiry review is the second chance to catch them.

## Sources

The statements about Claude Code on this page were checked against its documentation on 27 December 2026, together
with those in the skill itself; the pages are listed there under "Sources". Where a sentence says it is the
author's observation, it is not in the documentation.
