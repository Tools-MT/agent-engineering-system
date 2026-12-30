# Example: an empty result and its counter-check

This case is invented for illustration.

## The situation

A team wants to remove the code for a retired pricing plan, `starter-legacy`. Before that, someone should confirm
that no account is still on it. The agent queries the accounts table for that plan and gets zero rows.

## The obvious report

> No account uses `starter-legacy`. The code can go.

The query ran, the exit code was 0, and the result was empty. But an empty result has more than one cause: the
query ran against the wrong database, the connection could not see the rows, the plan is stored in another
spelling, or the query itself is wrong.

## The counter-check

The statement to prove is: "In the production database, no account has the plan `starter-legacy`."

1. The same query for the plan `pro`, which must have accounts. It returns zero rows as well. So this query cannot
   find anything where it runs, and the first result meant nothing.
2. The cause: the connection pointed at the empty local database, not at production.
3. Against the read-only replica of production, as a role that is not subject to tenant policies, the query for
   `pro` returns 1,930 accounts. The counter-check hits. Now the query for `starter-legacy` returns zero rows, and
   this time the zero means something.
4. One doubt remains: a different spelling would hide rows from an exact match. A list of the distinct plan values
   shows four: `free`, `pro`, `team`, `enterprise`. Nothing resembles the retired plan.

## The report that holds

| What | Result | Conditions |
| --- | --- | --- |
| No account has the plan `starter-legacy` | true: 0 rows | read-only replica of production, role not subject to tenant policies, 14 March; counter-check with `pro`: 1,930 rows; distinct plan values: `free`, `pro`, `team`, `enterprise`; limit: accounts changed after the query are not covered; raw output in the evidence folder |

Had the counter-check kept failing for a reason that could not be removed, the finding would have been
"inconclusive", not "not there".
