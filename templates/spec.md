# Spec: phase <name>

**Status:** draft | approved by the user on <date> | built | closed

Delete the sections that do not apply; an empty heading is worse than none.

## Decisions

| No. | Question | Decision | Who, when |
| --- | --- | --- | --- |
| | | the user's wording where it matters | |

## Target state

Where the phase touches accounts, roles or tenants: what the product is meant to allow, before any look at what
the code allows today. Which organisation works on which domain with which sign-in methods, and where that is
written.

## Goal

What changes for whom, in two or three sentences. Where the phase builds a page for visitors: a sketch of the
layout, and the two or three comparable live sites it was held against.

## Reference projects

Existing projects and open source that were read in the analysis. They are read, not run.

| Project | Link | Licence | Maturity | Decision |
| --- | --- | --- | --- | --- |

If an existing project serves as a reference project for the build: a table feature → adopted | adapted | left
out, approved by the user. Copied code names project, commit and licence in the file header.

| Feature of the reference project | Here | Reason |
| --- | --- | --- |

## Starting values

Measured before the build, so that before and after can be compared.

| What | Value | Conditions of the measurement |
| --- | --- | --- |
| | | version, place, path, date |

## Terms

Every term that becomes a rule or a metric, each with three boundary cases taken from real data; where the real
records contain visitor, customer or conversation data, keep the case and replace the values with invented ones.

| Term | Meaning | Boundary cases |
| --- | --- | --- |

Where the product runs in more than one operating mode (for example hosted for many tenants, or installed for
one), role names are stated for each mode.

## How it behaves

User stories first, for decisions a person has to judge. A state table afterwards, for the test.

Where several settings together decide what happens: the effective state and its source, and one counter-example
for each place that shows it.

## Appearance

Surfaces whose look the user decides at the running page, each in light and in dark mode. The spec does not fix
their look beforehand; the decision is made in the test guide of the round and recorded here afterwards.

| Surface | Decided in round | Decision |
| --- | --- | --- |

## Preconditions per finding

For each result the build can report: which preconditions must be met, and that the result is "inconclusive" when
one is missing. One test per precondition in which only that precondition is missing.

## How services behave

What was proven with a throwaway call before the build, with version and date. What rests on documentation only is
marked "not verified, probe follows".

## Out of scope

## Skills used, and gaps

From the skill inventory at the start of the phase.

## Amendments

Dated, with the reason. Where the build departs from the spec, it is written here, never only in the code. Older
sentences on the same rule are changed in the same step or point here.

| Date | Amendment | Reason |
| --- | --- | --- |
