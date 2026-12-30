# Build, verify, merge: details for steps 4, 5, 6, 8 and 9

Step numbers refer to the procedure in the skill. Commands, gates and tools of one project are in its project
profile (`templates/project-profile.md`).

Three statements here are about other software. On GitHub, the ref `refs/pull/<number>/head` of a squash-merged
pull request still existed after its branch was deleted, and `gh pr view --json state` reported `MERGED`; both
observed by the author on 27 December 2026. `ADD COLUMN IF NOT EXISTS`: PostgreSQL documentation, version 19, page
"ALTER TABLE", read on the same day.

## Contents

Plan review · Amendments · Commands · Tests · Larger changes · Verification run · Reviewer brief · Merge · Closing

## Plan review (step 4, after the user's approval)

The reviewer at the end of a round sees a fault in the plan only once it has been built, and by then the fix
costs a whole round. So the plan is read before the build.

- **When:** after the user's approval and before the first work package. The user's answers to the questions
  about the plan and the approval may arrive in one message. Not in the fast track, which has no implementation
  plan.
- **Who:** a fresh reviewer without the history of the session, read-only. The data rules hold for this reviewer
  as for the reviewer in step 6. The plugin's `aes:plan-reviewer` is meant for this; see "Reviewer brief".
- **What the reviewer checks:**
  - unverified assumptions about how tools and services behave;
  - whether every gate is a command with a pass-or-fail result that anyone can run, so that it depends neither
    on the user's opinion nor on the say-so of the agent that wrote the plan;
  - sibling places, meaning other places with the same mechanism;
  - contradictions to the working agreements, to decisions in the spec and to the project's `CLAUDE.md`;
  - shared resources: coordination, limits, budgets;
  - facts in the plan: paths, numbers, references.

  The plugin's agent also looks at the order of the work packages.
- **What happens with the findings:** a finding that changes one of the user's decisions, the scope of the work
  or a commitment (something already promised to the user or by the user, such as a date) goes to the user
  before the build, as a decision question with a recommendation. The agent works everything else into the plan
  as a dated amendment that cites the number of the finding.

## Amendments (step 5)

An amendment is a dated note in the spec or the plan that records a change and its reason. If the build deviates
from the spec, that is written as a dated amendment with its reason in the spec, never silently in the code.
Older sentences on the same rule are changed in the same step or point to the amendment. Otherwise the spec says
two things about one rule, and the build can follow the wrong reading.

## Commands (step 5)

Commands stay checkable:

- No `2>/dev/null` on check commands and Git commands. The error output is where a failed command says why.
- After every commit, read `git show --stat`.
- Before a loop over files, check the expected number of files.
- Write text that contains backslashes only with the file-writing or file-editing tool, never through a shell
  command such as a heredoc. A shell can change backslashes before the text reaches the file.

## Tests

- **Test first, and see it fail.** If that was missed, only a mutation proof counts (break the rule on purpose
  and see the test turn red), as an exception and noted in the pull request. The procedure is in
  `aes:verification-methods`.
- **The red state is a commit of its own** (`test(<area>): ...`), and the green state is the next commit. Any
  reviewer can then check out the red commit and watch the test fail, instead of taking it on trust. A check
  written against code that already satisfies it is green from the start and proves nothing, and without the
  red commit nobody can tell the difference afterwards.
  - That makes two commits for each work package. The gate and the sibling line are in the green one.
  - The red commit is not pushed alone but together with the green one. Where the build type-checks the tests as
    well, a red commit pushed alone breaks the build.
  - The pull request names the hash of the red commit as it is after the last rebase. Where pull requests are
    squash-merged, the red commit does not become part of the main branch; afterwards it can be found only
    through the ref of the pull request, on GitHub `refs/pull/<number>/head`.
  - A stored red run is the saved output of the failing test run, kept in the evidence folder. Where the project
    keeps one, the red commit is added to it and does not replace it. Not every test can be re-run from the
    commit alone; some need a running server or a shared resource that has to be coordinated first.
  - Not for pure text changes, not for a mutation proof, and not where the evidence is an image or a measurement.
- **Test names and comments say what the test reads,** not what it is meant to protect.
- **A rule that holds "for every path"** (for example: no page sends data to another host) is proven by tests
  only for the paths they name. Back the remaining paths with a measurement on the built application, such as
  one recorded run over all pages, and write the limit of that measurement next to it: what it covered, and
  under which conditions.
- **Source-text guards** (tests that read source files) are seen red first. Make them match code, such as a
  call, an import or a setting, not a word in a comment or in a text. A guard that matches a word stays green
  when the code behind the word changes.
- **Rules of the form "only if exactly ..."** get one counter-example for each feature, which differs only in
  that feature.
- **Test data with a role.** If the code picks one entry out of several (a primary domain, a main site, a
  default owner), the test data has several entries, one of which carries the role. A list with one element does
  not test a selection.
- **Rules built on word lists,** meaning rules that decide by matching words. When such a rule needs its second
  fix for an edge case, write its limit into the spec and give it a second way out, a maintained list or the
  explicit result "unclear", instead of patching further.
- **Every data rule** (tenant separation, visitor and customer data, secrets) gets, in every output, one test for
  each path on which data comes in. A negative claim ("we do not send", "only in case of an error") is a data
  rule. The name of a setting proves nothing.

## Larger changes

- **Cross-cutting changes** (database schema, roles and permissions, large upgrades) need a regression checklist over
  all affected areas before the merge.
- **Before a major upgrade,** pin today's behaviour in tests against the old version. Afterwards they stay green
  unchanged, and every difference is explained.
- **Migrations are additive and repeatable only,** for example `ADD COLUMN IF NOT EXISTS` in PostgreSQL.
  Read generated SQL before the commit.
- **What costs money on the user's accounts** needs the user's approval for each run.
- **A freeze covers the rule code, not reading in and output.** Sometimes the interpretation of a measurement is
  frozen, by a checksum or pinned versions, so that later results stay comparable. The freeze then covers
  extraction, mapping, matching and verdict. Reading the input and writing the report stay changeable, and a
  change there is checked by comparing results: the same table before and after the change. Otherwise a fault
  that shows only at the end cannot be fixed without freezing the interpretation anew.

## Verification run (step 6)

- Type check, linter on the touched files (never writing across the whole repository), the affected suites and
  the mandatory gates of the project. Reproduce a failure in isolation before you report it as a finding.
- **Find the suites by file, not by area.** Before the commit, search the test and script folders for the name
  of each changed file (for example `grep -rl <file name> tests/ scripts/`) and run every suite that mentions it.
  Tests that read source code can live in a different area than the file and name it only as text; neither an
  area nor a rule leads to them, and such a test can stay red on the main branch until someone else trips over it.
- **Shared seam, whole list.** If a work package touches a schema, a service or a function that others use too,
  the whole gate list of the round runs, not only the package's own gate. A new required field in a shared schema
  can turn a gate red that belongs to another work package, and nobody notices as long as only the package's own
  gate is run.
- **Gate at the pushed state.** The type check runs on exactly the state that is pushed, also after
  `git commit --amend`. If the platform builds every push, follow the preview build after every push until it
  reports that it is ready, not only before the merge. A test runner that runs the tests without checking their
  types does not replace the type check: a type error in a test file can pass every local run and stop only the
  build on the platform.
- Build only in your own worktree, and in a way that changes nothing in shared resources. The project profile
  names the build without side effects.
- **Every exit code is in the evidence folder.** Each gate has a log of its own with the full output and a last
  line `EXIT=<code>`, written by the same call that ran the gate. One overview lists every gate: name, command,
  exit code. This plugin ships no script for it; any wrapper that produces this layout will do.

  ```text
  <evidence folder>/<phase>/round-1/
    overview.md        one line per gate: name, command, exit code
    typecheck.log      full output, last line EXIT=0
    suite-search.log   full output, last line EXIT=0
  ```

- **Link check.** If the phase changes Markdown files and the repository has a link checker, it runs with the
  gates and has a log like any gate. If the repository has none, ask the user; do not fetch a tool of your own
  choice.

## Reviewer brief (steps 4 and 6)

This plugin ships two review agents. `aes:plan-reviewer` reads an approved plan before the build, and
`aes:change-reviewer` reads the result of a round. Both are new and not yet proven in use.

- **What the brief names:** everything the agent lists under "What you need", the report file and the AI model.
  For the plan reviewer that is the plan, the spec, where the project's rules live and the data rules. For the
  change reviewer it is the spec, the scope of the round, the diff or commit range, the evidence folder with the
  hashes of the red commits, where the project's rules live and the data rules.
- **Data rules for the reviewer's own probes:** only test organisations and throwaway accounts, never real
  visitor or customer data. They are a fixed paragraph of every brief.
- **Report file.** Name a file in the evidence folder. The agent creates it as its first action and adds each
  finding as soon as it has it, so that a review that stops early does not lose its findings. Apart from that
  file, the reviewers change nothing.
- **Model.** Both agents inherit the AI model of the calling session. For security and data work, name the
  strongest AI model available when you start the agent.
- **Second call.** After the fixes, call the change reviewer again and hand it its first report. A reviewer
  without history is not "the same" on its own; the earlier report makes it so.
- **A second, subject-specific look.** Where a round touches the database, security or the user interface, brief
  the reviewer for that subject explicitly, or run a second review for it.
- If an agent is missing or its report does not fit, write the brief yourself with the same content.
- **Before fixing a finding, search the plan and the decisions for the place it names.** A fresh reviewer does
  not know the decisions. That is its strength, and here it is the trap. If the place was decided that way, the
  finding is a question for the user or a backlog item, not a defect.

## Merge (step 8)

- **Which pull request:** the pull request of the phase, opened as a draft with the first push and marked ready
  before the question about merging. It is merged once, after the last round. A round that the plan sends live
  on its own has a pull request of its own.
- **Who merges:** the phase session merges pull requests with code itself; pull requests that change only
  documentation are merged by the strategy session. Always only after an explicit instruction for the specific
  pull request, such as "merge" or "to main".
- **Content of the pull request** (`templates/pull-request.md`): for each work package the gate and the sibling
  line, the evidence, linter findings that existed before the change, and the measured build time.
- **Before:** the link check, where one is due, ends with exit 0, and the log of the test server is read in full
  with every message classified. Rebase onto the newest main branch and run the suites again. Conflicts are
  resolved by the session that owns the branch. Merge one pull request at a time.
- **Several pull requests of your own at once,** stacked or side by side: before they go to the user, merge all
  of them once into a throwaway state, run every check, and keep the conflict resolution for the real merges.
  Each one green on its own does not mean green together. Two pull requests can each add to the same file, and a
  resolution that keeps both sides can leave a file that no longer runs.
- **After:** the merge counts only with evidence that the host reports the pull request as merged (on GitHub the
  state `MERGED`). Wait for production through the deploy status of the merge commit, never by fetching the site
  in a loop. Read the warnings of the build; new ones go into the backlog.
- **Starting values before the merge.** If the spec promises a before-and-after comparison, record the "before"
  value before the change goes live. A source may collect data only from the day it is set up, and a live preview
  never shows the past. Whether a source measures retroactively is checked on evidence, not assumed.
- The merge tool and the deployment are in the project profile.

## Closing (step 9)

- **Where:** in the worktree of the phase, after the code is merged, on a new branch cut from the main branch as
  it is after the merge. The handover can then name each item with its merge commit.
- **What:** a pull request that contains only documents: the status in spec and plan, build log, backlog,
  lessons log, handover, and facts about the changed code in the `CLAUDE.md` of its directory.
- **Who merges it:** the strategy session. Without one, the phase session merges it on the user's explicit
  instruction for that pull request.
- **Then:** remove the branches and the worktree, and run `git pull --ff-only` in the main checkout.
- **Who changes what:** the phase session writes facts about code it changed. Rules, the project profile and
  project skills are changed by the strategy session, or by the user where there is none; the phase session
  proposes such changes in the lessons log.
