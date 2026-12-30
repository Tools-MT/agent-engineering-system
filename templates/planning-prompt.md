# Planning prompt: phase <name>

Template for the file `<docs>/plans/<phase>-prompt.md`. How to fill in the block is described in the skill
`aes:planning-prompt`. Delete this paragraph in the finished file.

Written by the strategy session on <date>. It rests on: <decisions, backlog items, `main` at which commit>.
The session may start: <now | after which phase or decision>. Start a fresh session in: <folder>, with this AI
model: <model>. Copy the content of the block below the line into that session, without the two fence lines.

---

```
We are working on phase <name>. Follow the skill aes:phase-workflow.
Branch: <type>/<name>, from main, in a worktree of its own (../<repo>-<topic>)
Model: <AI model>. Security and data work only on the strongest available model.
Process: full process (default) | fast track (only for a security patch that is a patch release, or a minor
release whose release notes name no change in behaviour)
[only if the project runs tracks, shares resources between sessions or has numbering rules for parallel
sessions; the condition covers the two fields "Track and shared resources" and "Numbering":]
Track and shared resources: <track or side track>; the shared resources the phase will probably need.
Coordinate first, as the project profile describes.
Numbering: you number your own findings, as the project profile describes.
Manual work for the user: what the phase needs from the user, by when, and whether that result will still be
valid when it is used
Read first: CLAUDE.md (<sections>), project brief, build log (<section>), decision log, backlog (<items>),
lessons log (<items>), <code files>
Goal and why: ... (in the user's own words, where they exist)
Work from the raw material: ... (code, package source, counts, primary sources; not summaries)
Method: ... (only where a particular method is decisive)
Guard rails: ...
Already researched (<session>, <date>, `main` at <commit>; to be re-checked): ... source and date for each entry
Rounds: round 1 ..., round 2 ... (a suggestion; you plan them)
Out of scope: ...
Skills: which skills this phase uses, which ones it will probably improve, and whether a new one is needed.
Take the skill inventory at the start (which skills fit the phase, where one is missing) and write the user's
corrections into the skill notes at once.
To settle with the user at the start: ...
Already decided (do not reopen): ... Merging only on an explicit instruction for the specific pull request, such
as "merge" or "to main", one pull request at a time.
Definition of done (objective checks only: tests, counts, exit codes, outside standards): ... and build log,
backlog, lessons log (retrospective), CLAUDE.md, documents and memory are up to date.
```
