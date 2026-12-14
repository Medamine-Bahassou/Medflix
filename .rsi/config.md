# RSI config — edit between sessions, not mid-loop
max_iterations: 5
keep_threshold: 0.15        # composite gain needed to keep an edit
correctness_crash: 1.0      # drop > this on any case blocks a keep
targets:
  - CLAUDE.md
  - AGENTS.md
  - .claude/rules/ui.md
  - style.css
  - android/app/src/main/java/com/medanime/app/ui/NativeActivity.kt
rubric: .claude/skills/rsi/references/rubric.md
