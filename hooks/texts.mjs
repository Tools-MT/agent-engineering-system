// The wording of the two hooks, in one place so that it can be read and changed without touching the logic.

export const BEFORE = [
  "Write the summary so that the work can continue from it without the conversation, in the language the user writes in.",
  "Keep the user's decisions and corrections in their own words, with the date; do not paraphrase them.",
  "Name: the task; the project, worktree and branch; open pull requests and what is waiting for the user's word;",
  "running agents and background jobs; commitments made to other sessions; what is demonstrably finished, with its",
  "evidence; what was tried and did not work; and the exact next step.",
].join(" ");

export const AFTER = [
  "The context was compacted. The summary is a hint, not evidence.",
  "Read the skills you are working from again, without repeating their one-time steps: after compaction their text",
  "may be present only in part.",
  "Below is the state of the folder this session started in, measured just now by a hook of the aes plugin.",
  "If you work in another worktree, it is named in the summary; measure there yourself.",
].join(" ");

export const NO_GIT = "No Git state available: Git is not installed, or the start folder is not a repository.";
export const NOT_MEASURED = "could not be measured (Git failed or took too long)";
export const NO_UPSTREAM = "Not pushed: unknown (no upstream branch, or Git failed)";
export const STOPPED = "Stopped measuring: the time budget of this hook is used up.";
export const WORKTREES = "Worktrees of this repository (folder, commit, branch), including those of other sessions:";
