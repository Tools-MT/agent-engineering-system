# Fast track for security patches

The full process (spec, implementation plan, regression checklist, reviewer) is meant for changes in behaviour.
Applied to a security patch that changes none, it can cost far more work than the patch needs. The fast track
applies **only when the planning prompt explicitly chooses it,** and only to a patch release or to a minor
release whose release notes name no change in behaviour. Without a strategy session, the user's task description
makes that choice.

The fast track is not a track of its own, in the sense of the parallel lines of work on a roadmap. Where the
project coordinates phases and shared resources, the fast track does so like any phase: it registers its start
and coordinates the dependency change first, as the project profile describes.

1. **A short analysis on the day of the start, not from the prompt.** Check the security advisories, the target
   version and the release notes afresh, for every release line up to the target version. A release line is a
   series of versions that a maintainer patches together, for example all versions that share a major and a minor
   number. Check as well whether the line will still receive fixes after the update, or whether a newer minor
   release has become the latest in the meantime: a maintainer may stop patching a line once the next one is out,
   and a prompt written earlier cannot know that. If a major jump shows up, or a change in the code that the
   update cannot do without, stop and ask the user: the full process, or leave it and enter it in the backlog.
2. **One work package, no spec of its own, no implementation plan.**
   - Update package by package, read the lockfile diff by origin (which requested package
     pulled each changed entry in), then audit, type check, linter, the mandatory gates, a build without effect on
     shared resources, and the most important pages locally.
   - **Comparing the built pages, old against new, is part of the analysis.** Build the old version in a
     throwaway worktree and compare its generated pages with the new ones. Ignore what differs in every build:
     build identifiers, package names and module numbers. This comparison replaces most of the visual check. The
     user's own look at the preview remains, at about five minutes.
   - Keep the build of the old version until every comparison has run. Removed too early, it has to be built a
     second time.
   - **If test suites share a lock and another session is testing at the same time, start them early.** An
     example is database tests against one shared test database. The run says clearly that the lock is held, but
     it still waits until the lock is free, and the wait counts against the target of one hour in step 5.
3. **Evidence:** one section in the build log (`templates/build-log.md`), and the pull request with a table
   package → old → new → advisory. The test guide is a short section in the build log, five minutes for the user.
4. **A reviewer only if code changes,** meaning that the change touches more than the package manifest and the
   lockfile, for example a configuration file. A change in the code that the update cannot do without is a
   different case: it is the stop in step 1.
5. **Target: under one hour to production.** The hour and the five minutes are budgets to plan against, not
   measured values. Merge on the user's explicit instruction, check the production build, and write a short
   retrospective.

There is no plan review in the fast track, because there is no implementation plan.
