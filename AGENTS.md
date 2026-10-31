# AGENTS.md — opencode-theme-cyberpunk

## What this repo is
- Theme repo for opencode. Only tracked file is `README.md`; `AGENTS.md` is the only added instruction file.
- Colorscheme reference: https://github.com/roboron3042/cyberpunk-neon (no code copied here).

## Verified state (current repo contents)
- No commits; `.git/` exists but `git log` is empty. `README.md` and `AGENTS.md` are untracked (`git status`).
- No build, test, lint, formatter, typecheck, or codegen config present.
- No `opencode.json`, `.cursor/rules/`, `.cursorrules`, `.github/copilot-instructions.md`, or other instruction sources.

## What an agent would miss without this
- There is no executable toolchain — don't invent build/test commands.
- Theme assets are only referenced by URL; don't assume local source/theme files exist.
- This is not a multi-package or library repo; there are no entrypoints beyond `README.md`.
