# Example: a recurring task becomes a skill

This case is invented for illustration.

## The situation

A team builds a scheduling app for dental practices and publishes release notes with every release. The agent
drafted the notes for the last release, and the user rewrote parts of them. Now the next release is due. The task
has come up for the second time, so the agent says at the start of the session that a skill will come out of it,
and opens the skill notes.

## Corrections, written down as they happen

| Correction from the user | What prompted it | Where it belongs |
| --- | --- | --- |
| "Start with what changes for the practice, not with what we built." | The draft listed merged pull requests by title. | skill |
| "Mitigated is not fixed." | A workaround was listed under the heading "Fixed". | skill |
| "Anything the reader has to do goes to the top." | A changed login step was the last line of the draft. | skill |
| "Notes go into `CHANGELOG.md`, newest first." | The draft was a new file. | fact about the project: the root `CLAUDE.md` |
| "Do not ask me what you can look up." | The agent asked which branch holds the release. | applies in every message, so not a skill; the working agreements already say it |

## Search, then harvest

- **Search.** The agent searched for "release notes" and "changelog" among the team's own skills and in a public
  skill directory. The directory returned nothing, and it returned nothing for a term that must have hits either.
  So the finding was "inconclusive", not "no such skill". On a second attempt the control term hit, and the search
  showed two candidates. One had no licence in its repository and was dropped. The other was read file by file: it
  formats a list of commits and covers none of the corrections. Nothing was adopted. Search, review and result
  went into the skill notes.
- **Harvest.** The agent read the transcript of the session for the previous release. It found two corrections
  nobody remembered, and an access token that a deployment tool had printed; the user was told and revoked it. The extract stayed in a temporary
  folder and was deleted afterwards. Nothing from the transcript was committed.

## From notes to skill

The corrections marked "skill" became the section "What not to do" of a new project skill `release-notes`, each
with what prompted it. The notes of the previous release, as the user had rewritten them, went into `examples/`
with their origin and with the names of two practices removed.

## The rule that was turned down

The retrospective proposed one more rule:

> When a fix concerns the CSV export, name the separator character that was affected.

The user turned it down as too specific. It describes the one export bug of this release and would not match
again. What went into the skill is the mechanism behind it:

> For every fix, name the condition under which a reader was affected, so that they can tell whether it was them.

This rule covers the export bug (files with a semicolon as separator) and the next fix, which nobody has seen yet.

## The finished file

The project skill is one file, `SKILL.md`, in a folder `release-notes` under `.claude/skills/`, next to its
folder `examples/`. Here it is, shortened to its head and its outline. The description is the one that came out
of the trigger test below.

```markdown
---
name: release-notes
description: Writes the release notes for the scheduling app from the changes merged since the last release. Use when the user asks for release notes, a changelog entry or "the notes for v2.4", or when a release is being prepared. Starts with what changes for the practice and puts whatever the reader has to do at the top. Not for summarising a single pull request.
---

# Release notes

Who reads the notes (the staff of a practice, not developers) and what they need from them.

## Steps

1. Collect what was merged since the last release.
2. Sort it: steps the reader has to take, changes for the practice, fixes.
3. For every fix, name the condition under which a reader was affected.
4. Draft the notes. Where they go is a project fact; the root CLAUDE.md says it.

## What not to do

- Do not list pull requests by title. Start with what changes for the practice.
  Prompted by: the first draft was a list of merged pull requests.
- Do not put a workaround under "Fixed". Mitigated is not fixed.
  Prompted by: a workaround was listed as a fix.

## Example

- examples/notes-previous-release.md: the notes as the user rewrote them, with their origin.
```

## Checks before the pull request

- **Credentials.** The secret scan ended with exit 0 for the skill folder. A clean run is not proof, so the agent
  also read the example once for names and keys.
- **Trigger test.** Before the run, the skill list showed `release-notes` without its description, so any result
  would have been inconclusive. Two plugins that had not run were switched off once the user had agreed; then the
  description was listed. The agent announced 60 runs (20 requests, each three times) and the user approved them.
  It counted by hand: after each run it checked in the session transcript whether the skill had been loaded.
  Three of the twenty requests, as an excerpt:

  | Request | Should trigger | Triggered |
  | --- | --- | --- |
  | "write the notes for v2.4" | yes | 3 of 3 |
  | "changelog for thursdays release pls" | yes | 3 of 3 |
  | "summarise what changed in this pull request" | no, a near miss | 2 of 3 |

  The near miss failed: a near miss may trigger in at most 1 of 3 runs. The description got the clause "Not for
  summarising a single pull request". Because the failed request was now known, the agent measured again with new
  near misses of the same kind.
- **Comparison run.** The notes for the previous release were drafted once with the skill and once without. The
  run without the skill worked in a copy of the repository without the skill folder, the skill notes and the
  rewritten notes; otherwise it would have read the answer. Afterwards the agent checked in the transcript of
  that run that no read outside the copy had succeeded. Without the skill the draft listed pull request titles
  and put the workaround under "Fixed". With the skill it did neither.

The agent opened a pull request from its worktree. The skill took effect when the user wrote "merge" for that pull
request.
