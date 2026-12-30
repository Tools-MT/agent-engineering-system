# Test guide for the user: details for step 7

The test guide is the checklist the agent hands the user at the end of a round. Starting point:
`templates/test-guide.md`. A complete invented guide:
[../examples/search-spec-and-test-guide.md](../examples/search-spec-and-test-guide.md).

## Five questions before writing it

- **When is the result needed, and will it still be valid then?** Some manual work goes stale before it is used,
  for example a token that expires or a screenshot of live data. If the result will not be valid any more, do
  only as much now as shows that the work can be done (one case), and the rest shortly before it is used.
- **Can a browser test check the mechanics?** Buttons, messages on incomplete input, saving and counting are
  checked by the agent in a browser test against invented data, not by the user.
- **Has the agent checked first?** Before any check by hand, the agent goes through the same images and texts and
  proposes for each item: approve, reject with a comment that is ready to use, or look at it yourself. The user
  decides. The agent never writes down a decision.
- **Can an independent rater do the first pass?** Before a counter-check or a read-through goes to the user,
  another AI model or tool rates first, with the same fixed definitions as the rule under test. With other
  definitions the comparison measures the definitions, not the instrument. The user decides only the cases where
  the two disagree; a first pass by hand spends the user's time on cases a machine can settle. For example: a rule
  sorts incoming messages into "complaint" and "question". A second AI model rates the same sample with the same
  written definitions of the two classes, and the user sees only the messages on which rule and rater differ.
- **Has one real piece gone through the whole chain?** Before manual work in quantity, one case (one query, one
  file) runs through saving, reading in and the report, while the code can still be changed. The guide then opens
  with "one row first, then report back". A fault in a late link of the chain otherwise shows only when all the
  manual work is done, and the work may have to be repeated.

## Structure

- **It begins with "What this is about"** in plain language: how things were before (with the measured value),
  what is different now, what the user checks, and how long it takes.
- **If a task takes the user longer than about 15 minutes,** the big picture comes first: where the phase stands,
  what the result is needed for, what has been prepared and why, and one example for each decision. Take the
  example from a case that really occurs; where the real case contains visitor, customer or conversation data,
  keep the case and replace the values with invented ones.
- **Only what needs the user's judgement, eyes or accounts.** What the agent can measure, it measures: the
  deployment, the repository host, the database, logs, a fresh session of the agent started from the command line
  (`aes:verification-methods` shows how), the mechanics of a user interface through a browser test. It writes the
  result under "Already verified", **with the conditions of the evidence,** for example "local production build,
  signed in with a throwaway account". This also holds when the plan assigns a block to the user: ask for each
  block who can measure it.
- **For each item, the criterion to judge it by.** The guide names the criterion, what each choice leads to,
  which evidence the item is checked against, and what a comment is used for.
- **Finished work does not look like open work.** Finished sections carry "done on <date>, do not run again". The
  message names the current section with its full title. A step with deliberately wrong input names its purpose
  and warns against running it on production.
- **Concrete:** the visible label and its place on the screen, and terms that occur twice resolved. If a step
  leads through an area outside the subject, half a sentence says why. Regression sections name the change they
  secure.
- **Every control of a toolbar or panel that was changed, not one as a sample:** each one once with a visible
  result, including incomplete input. Look at each state with the pointer moved away from the element, because a
  hover effect can cover what the control shows at rest. The agent's browser test checks these mechanics. The
  guide carries what needs a judgement: appearance, wording, clarity.
- **If a test step makes an AI model respond, the step says which behaviour is expected,** for example "answer
  directly in the chat, without creating a document". Otherwise the user may judge a different behaviour from
  the one under test.
- **Check what the recipient actually sees, not only the file you produced.** A preview image for links, for
  example, is checked as the small square tile a messenger shows, in a real messenger.
- **Every promise names the line that checks it.** A sentence that tells the user what the software will do for
  them, such as "you will not have to enter that again" or "the tool counts these", is written only after you
  have read the line that does it (`file:line` in your own working copy). Otherwise the sentence says "will be
  built".
- **What the user checks shows exactly the thing checked.** If you ask the user to check a value, show the value
  itself, visibly marked, not an excerpt in which it has to be found.
- **No Git commands for the user, no placeholders in commands meant for copying.** "Paste your text here" is a
  placeholder too: what the user is to type is written out word for word as one block to copy, even when it is
  the user's own text.
- **"Open with you" holds decisions and manual work only the user can do.** The question whether to merge is not
  among them; it comes after the user's answers (step 8 in the skill).

## Test server

- A port of its own for each worktree, never the one the user's main checkout uses. Before "Round done", check
  which process is listening on the port. If the test server stops or comes back on another port, tell the user
  at once and give the new address.
- If what a round checks appears in the terminal output of the server and not in the user interface, for example
  a warning or a log line, start the server detached from the session and from a fresh start, with the
  development cache cleared, and send its output to a log file. The log decides, not the user interface.
- **For each step that needs a real service** (a model, mail, storage), check before the handover that the access
  for it is set up in the worktree: compare only the names of the variables with those in the main checkout, and
  never print a value. Tests that intercept requests prove the user interface, not the environment, and a copied
  environment file goes stale without a sign.

## "Round done"

"Round done" is the message that hands a finished round to the user. It names the full local path to the test
guide and the section of the round, the address of the test server, and for each gate the command and the exit
code. What the guide checks is ready before the merge, locally or as a preview.
