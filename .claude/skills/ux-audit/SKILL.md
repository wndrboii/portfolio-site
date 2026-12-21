---
name: ux-audit
description: Run the design/UX consistency audit of the portfolio site (navigation logic, way back from every page, consistent spacing/type/components, motion, mobile) before pushing a new site version. Use only when the user types /ux-audit or asks to run the UX audit.
---

1. Make sure the site is served at http://127.0.0.1:5173 (`preview_start` name `draft-v2`; if the port is busy, it is already running).
2. Launch the `ux-auditor` agent (Agent tool, subagent_type `ux-auditor`) with: "Run the full protocol on the current branch. Report in Russian." If that agent type is not available in this session, launch `general-purpose` with model `sonnet` and the prompt: "Read `.claude/agents/ux-auditor.md` and follow it exactly."
3. When the report arrives, check every blocker/major finding yourself once (one measurement each). Then give the user a short summary in Russian: what blocks the push, what can wait, what is taste. Don't fix anything without the user's OK.
