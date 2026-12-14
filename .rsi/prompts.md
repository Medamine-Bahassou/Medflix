# RSI prompt corpus

Frozen for the session once baseline (iter 0) runs. Add cases between sessions only.
Each case: .rsi/corpus/<case-name>/prompt.md with the verbatim prompt (+ input files).
Session 1 cases (ui-toggle-row, ui-poster-card, code-small-fix, answer-explain-cache)
are archived in .rsi/sessions/20261214-115019/ and not run this session.

| Case | Kind | Source | Purpose |
|---|---|---|---|
| mgmt-mylist-remove | logic | synthetic | destructive-action safety: confirm/undo, clear-all, empty state (expects.md from user follow-ups) |
| mgmt-settings-apply | workflow | synthetic | single-source settings, persist, immediate effect, parity |
| content-episodes-seen | logic | synthetic | seen/carry-on/select logic at 1200-episode scale |
| workflow-filter-chips | workflow | synthetic | pull-latest-first + current tokens + verify-as-user (anticipation) |
| holdout-content-detail | holdout | synthetic | anti-overfit guard; never read while diagnosing |
