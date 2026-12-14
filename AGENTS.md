# AGENTS.md

For any agent that is not Claude Code (Claude loads `.claude/rules/ui.md` itself):

1. Read `CLAUDE.md` in full — architecture, data, workflow.
2. Before any visual/UI change, read `.claude/rules/ui.md` — it is the single
   source of truth for style (tokens, RTL/Arabic, phone rules, states, Android
   parity, finish gate). `CLAUDE.md`'s Style section only summarises it.
3. Follow the same rules as Claude sessions: smallest change that works, no new
   dependencies, ask before committing or pushing.
4. When the user corrects or rejects an answer, append the prompt and what was
   wrong (their words) to `.rsi/feedback.md`.
