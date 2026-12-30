#!/usr/bin/env node
// PreCompact hook. Its stdout becomes instructions for the compaction summary. It reads nothing and stores nothing.
// Claude Code discards a systemMessage on this event, so a failure of this hook shows only through the missing
// effect; the hook after compaction repeats the essential rule.

import { finish } from "./lib.mjs";
import { BEFORE } from "./texts.mjs";

finish(`${BEFORE}\n`);
