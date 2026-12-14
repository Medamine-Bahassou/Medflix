# User model — how this dev works and what they expect without saying it

Predictions about the user, each one a hypothesis with evidence. Sources: flagged
follow-ups from mine_prompts.py, feedback.md, repo habits (scripts, CI, git log).
- candidate: seen once. Use it to write expects.md for corpus cases; never put it in instructions.
- confirmed: seen >= 2 times independently. May become an instruction edit, which must
  pass the keep rule like any other (SKILL.md §7).
- in-instructions: kept edit, cite session/iter. disproven: struck, with the evidence.

| Expectation (what they assume the agent knows) | Area | Evidence (quote + where) | Seen | Status |
|---|---|---|---|---|
| Pull/fetch the latest remote before starting work; never build on a stale checkout | workflow | "fix based on the new style we did not pulled" (this chat, after agent worked on a checkout 20 commits behind); human approved this list 2026-12-14 | 1+approval | in-instructions (session 2 iter 1) |
| Verify as a user: render it (screenshots at phone size, both languages) before calling it done, not just code inspection | workflow | "make sure the web app is following the ui rules and good to see as a user" (this chat); human approved 2026-12-14 | 1+approval | in-instructions (session 2 iter 1) |
| Fix ALL of the named area proactively in one pass, then keep sweeping when asked ("find more") — don't drip-feed one fix per round-trip | scope | "fix them all"; "find more style issues and fix them" (this chat, twice) | 2 | in-instructions (session 2 iter 1) |
| Respect stated boundaries strictly (platform, files) — "change web app only" means no Android edits in that pass | scope | "change web app only" (this chat) | 1 | candidate |
| Terse prompts, hates status-chasing: answer first, keep moving, finish and push without step-by-step questions | interaction | "did u finish ?", "continue from where you left", "push to main" (this chat) | 3 | confirmed |
| Smallest change that works; confirm direction once when scope is big, then execute end-to-end (commit per CLAUDE.md style, rebase, push) | workflow | chose "conservative fix" option; "push to main" handled rebase+commit (this chat); CLAUDE.md "Smallest change that works" | 2 | confirmed |
