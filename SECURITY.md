# Security

## What is covered

This repository ships text for an agent to follow (skills, agents, templates), two hooks and one script
(`hooks/`, `scripts/secret-scan.mjs`). A security problem here is, for example:

- a hook or the script that runs something it should not, or reads or writes outside the project it runs in;
- an instruction in a skill, agent or template that leads an agent to expose secrets, to weaken a check, or to
  follow text from an untrusted source;
- a gap in the secret scan that its header does not already name as a limit.

## How to report

Please report privately, not in a public issue:

- by e-mail to hallo@michel-trenkner.de, or
- through "Report a vulnerability" on the Security tab of this repository, where that is enabled.

Say what you observed, how to reproduce it, and which version you used (`version` in `.claude-plugin/plugin.json`).
Do not include real credentials or private data; a made-up value shows the problem just as well.

## What to expect

Only the latest release is maintained. There is no promised response time. A confirmed problem is fixed in the
author's working repository and arrives here with the next release; the report is credited unless you ask
otherwise. Nothing is written publicly about a problem before it is fixed.
