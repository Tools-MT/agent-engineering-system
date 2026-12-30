# Contributing

Issues and pull requests are welcome. There is no promise of a response time.

## How this repository is made

It is assembled from the author's private working repository. Nothing is edited in this repository directly, and the next
assembly would overwrite a merge made here. So a pull request is read as a proposal:

1. If it is accepted, the change is made in the working repository.
2. It arrives here with the next release, and you are credited in the changelog.
3. The pull request itself is closed with a link to that release.

An issue works just as well and is often quicker: describe the situation, and say which rule or file it concerns.

## What helps most

- **A rule that failed you.** Which skill, which step, what the agent did, and what you expected. The skills are
  made of rules, and many of them came from a mistake; a rule that leads to a new mistake is the most useful
  report.
- **An instruction that can be read two ways,** with the two readings.
- **A statement about other software that is out of date,** with the source and the date you checked.

Please leave out anything private: no real project names, customers, credentials or incidents. That holds for a
pull request an agent opens for you as well; the skills ask for the date, the project and what went wrong in the
commit, and here the project stays out. Describe the
mechanism instead, the way the examples in `skills/*/examples/` do. They are all invented.

## Before you send a pull request

- `node --test` passes (run it in the root of the repository; it needs Node.js and Git).
- The skills, agents and templates are in English. `README.de.md` is the German edition of the README.
- One change per pull request, with the reason in the description.

## Security problems

Not in a public issue. See `SECURITY.md`.

Questions about the method itself: https://michel-trenkner.de
