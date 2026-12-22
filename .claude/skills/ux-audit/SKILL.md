---
name: ux-audit
description: UX and design audit of the portfolio site before a release. Use only when the user types /ux-audit or asks for the UX audit.
---

1. Run `python3 tools/qa/run.py`. On `FAIL`, stop: show the failures and offer to fix them first. The audit costs tokens, the script does not.
2. Launch the `ux-auditor` agent: "Audit the current branch. <one line on what changed>". If that type is missing in this session, launch `general-purpose` with model `sonnet`: "Read `.claude/agents/ux-auditor.md` and follow it."
3. Measure every blocker and major yourself once. Drop what does not reproduce.
4. Answer in Russian: what blocks the push, what goes to `docs/Roadmap.md`, what is taste. Fix after the user's OK.
