# Project profile

The skills of this plugin describe a way of working. What only your project knows goes here: where things are,
which commands count, what is shared. Copy this file into your repository, for example as a section of `CLAUDE.md`
or as a file the `CLAUDE.md` points to, and fill it in. Where a skill and this profile disagree, the profile wins.
Delete what does not apply; an empty heading is worse than none.

## Documents

| Document | Where it is (`<docs>` is your documents folder, for example `docs`) |
| --- | --- |
| Project brief (goal and direction, in your words) | `<docs>/project-brief.md` |
| Roadmap | `<docs>/roadmap.md` |
| Decision log | `<docs>/decision-log.md` |
| Backlog | `<docs>/backlog.md` |
| Lessons log | `<docs>/lessons-log.md` |
| Build log | `<docs>/build-log.md` |
| Security queue | `<docs>/security-queue.md` |
| Planning prompts, specs, implementation plans, test guides, skill notes, handovers | `<docs>/plans/` |
| Facts about one part of the code | the `CLAUDE.md` of that directory, or a path-bound rule file that covers it |
| Memory (notes the agent keeps across sessions), if the project has one | |
| Evidence folder (raw output of checks and measurements, without secrets; one log per gate that ends with a line `EXIT=<code>`, plus an overview with name, command and exit code of each gate) | outside the repository, or `<docs>/evidence/` |

## Commands and gates

| What | Command | Notes |
| --- | --- | --- |
| Type check | | |
| Linter | | on touched files only, or on the whole repository? |
| Tests | | one line per suite; name the suites that must always run |
| Build without side effects | | if the normal build migrates a database or uploads something, name the variant that does not |
| Link check for changed documents | | required when a phase changes Markdown files; if the repository has no link checker, say so here |

Gates that must pass before every merge:

Where the output of a failing test run is kept so that it can be shown later (normally a log in the evidence
folder; the red commit is kept in addition):

## Test server

- Port for a session's own test server (never the port the user's own server runs on):
- What the test server needs to start (environment, seed data):
- After stopping it, check that the port is free; a child process can keep running.

## Shared resources

List what more than one session or environment uses, and how use is coordinated before anyone writes to it.

| Resource | Who else uses it | How to coordinate | How to see who holds it |
| --- | --- | --- | --- |
| Database | | | |
| Dependencies and lockfile | | | |

- Does a local server or a test write to a shared or production database? If so, say so here in one sentence.
- What costs money or uses up a quota, and who approves a run:

## Working in parallel

- Tracks and side tracks, if the project runs more than one phase at a time (a track is a line of phases on the
  roadmap that run one after another; a side track is smaller work next to the tracks):
- How a phase registers itself when it starts and when it ends:
- How sessions number their own findings so that two sessions never use the same number:
- Command that shows the current state (open phases, who holds what), if there is one:
- Other kinds of session besides the strategy session and the phase session:

## Merging and deployment

- How a pull request is merged (squash or merge commit, by hand or with which tool), and what has to be true
  afterwards before the next one:
- Who merges a pull request that contains only documents, such as the closing documentation of a phase (the
  strategy session; without one, the phase session on your explicit instruction):
- How to wait for a deployment: through its deploy status, never by fetching the site in a loop.
- Are there preview deployments, or is everything tested locally and after the merge?

## Radar

Sources the strategy session checks in a radar run, per topic (security advisories for the installed versions,
changes in the law that applies to you, changes to AI models and APIs, your market):

## Rules of this project

Anything that holds for every task here and is not in the working agreements:

## Common mistakes of this project

Mistakes that happened here more than once, each with what to do instead:
