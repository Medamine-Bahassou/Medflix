# RSI lessons — read before every session, update at the end (SKILL.md §1, §9)

Only measured results go here. Every entry cites session id, iteration, cases and
score delta. No evidence → no entry. If a later session contradicts a lesson,
strike it (~~like this~~) with the new evidence; don't silently delete.

## Works (kept, human did not veto)
- [2026-12-14 session 1, iter 1] UI rules in one auto-loaded file (.claude/rules/ui.md): reuse builders/tokens, show only the addition, 7-point finish gate — INSTRUCTION_BLOAT/GAP on ui-toggle-row + ui-poster-card, readability 3.50→4.00, adherence 4.25→4.75, composite 4.12→4.32 (+0.20, old weights). Human then extended the work (push, redesign rebase) without vetoing.
- [2026-12-14 session 1, post-loop] Exact-value tokenisation verified reversible, and rendering screenshots at phone width, caught real defects code audit missed (drawer/dock rects, slider centring, contrast) — used in the conformance/mobile/deep-audit passes the human asked for.

- [20261214-115019 session 2, iter 1] "How this user works" (pull-first, verify-as-user via renders, fix whole area, literal scope, answer-first) at top of CLAUDE.md + Management & content logic in ui.md (snapshot+undo, confirm-with-count bulk, seen≠opened + derived carry-on, honest select-all scope, batched/guarded downloads) — UNSTATED_EXPECTATION + INSTRUCTION_GAP/BLOAT on mgmt/content cases, composite 4.33→4.54 (+0.21), holdout 3.85→4.20, readability 3.50→4.00. Human approved targets/predictions up front; no veto.

## Doesn't work (reverted — don't retry unless the cause changed)
<!-- - [session iter] <hypothesis> — <delta>, why it failed -->

## This human's taste (from vetoes and corrections in feedback.md)
<!-- - <preference> — seen in <n> feedback entries -->
