# Hooks

The plugin installs two hooks. Both exist for one reason: when a long session is compacted, the summary replaces
the conversation, and whatever the summary leaves out is gone.

| Hook | When it runs | What it does | What it reads | What it writes |
| --- | --- | --- | --- | --- |
| `before-compaction.mjs` | before a compaction (`PreCompact`) | prints instructions for the summary: keep the user's decisions in their own words, name the task, branch, open pull requests, running agents, what is finished with its evidence, and the next step | nothing | nothing |
| `after-compaction.mjs` | when the session continues after a compaction (`SessionStart`, matcher `compact`) | adds a reminder and the freshly measured Git state of the start folder to the context: folder, branch, unpushed commits, last five commits, uncommitted files, worktrees | the hook input and Git commands that only read (the status is asked without taking locks) in the start folder | nothing |

Neither hook stores anything, and neither makes a network call. Their output becomes part of the conversation,
like any tool output: commit subjects, names of changed files and the paths of your worktrees are then context
for the model. Lines are cut at 200 characters, at most 15 changed files and 30 worktrees are listed. A Git
command that fails or takes too long is reported as "could not be measured", never as zero, and measuring stops
after eight seconds. The wording of both hooks is in `texts.mjs`; change it there.

## Requirements

- **Node.js on the `PATH` of the process that starts Claude Code.** The hooks are started without a shell. If
  `node` is not found, the session continues normally and the hook simply does not run; Claude Code records
  `Executable not found in $PATH: "node"` as a hook error. This can happen when Node is installed through a version
  manager and Claude Code is started from an editor. Measured with Claude Code 2.1.358 on Windows on 26 December
  2026.
- **Git** for the state after compaction. Without Git, or outside a repository, the hook says so and adds only the
  reminder.

## What has been measured, and what has not

- The scripts have unit tests (`node --test` in the repository root), and each rule in them was broken on purpose
  once to see its test fail.
- Both hooks were loaded by Claude Code 2.1.358 on Windows, and a hook of the same form ran at session start.
- **Not measured:** macOS and Linux inside Claude Code, the effect on a real compaction summary, and a start
  through a symbolic link (the code resolves both paths, but the test for it is skipped where links cannot be
  created, as on the machine it was written on).
- The hooks rely on two behaviours described in the Claude Code hooks reference, read on 27 December 2026: on
  `PreCompact`, "your stdout becomes instructions for the compaction summary"; on `SessionStart`, context is added
  through `hookSpecificOutput.additionalContext`, capped at 10,000 characters.

## Switching them off

Disable the plugin's hooks in your Claude Code settings, or remove the entry you do not want from `hooks.json` in
your copy.
