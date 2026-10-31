# AGENTS.md — opencode-theme-cyberpunk

## What this repo is
- Theme repo for opencode. Only tracked file is `README.md`; `AGENTS.md` is the only added instruction file.
- Colorscheme reference: https://github.com/roboron3042/cyberpunk-neon (no code copied here).

## Forgejo / origin
- Instance: `https://forgejo.local.lumue.net/`
- Repo URL: `https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk` (org `lumue-net`; `lumue` does not exist as an org/user there).
- Push requires `FORGEJO_TOKEN` auth (set in remote URL); don't assume anonymous push works.

## Verified state (current repo contents)
- One commit exists (`5208d14`: AGENTS.md + README.md); pushed to `origin/main` on `lumue-net/opencode-theme-cyberpunk`.
- No build, test, lint, formatter, typecheck, or codegen config present.
- No `opencode.json`, `.cursor/rules/`, `.cursorrules`, `.github/copilot-instructions.md`, or other instruction sources.

## Commit identity
- When committing, use the agent's name as identity: `opencode@lumue.net` in opencode; `pi@lumue.net` in pi.

## Theme
- `theme.json` uses the cyberpunk-neon palette (`#ea00d9` magenta, `#0abdc6` cyan, `#000b1e` dark base). Install from git: clone repo, copy `theme.json` to `~/.config/opencode/themes/` (or `.opencode/themes/` for project-local), then select via `/themes`.

## What an agent would miss without this
- There is no executable toolchain — don't invent build/test commands.
- Theme assets are only referenced by URL; don't assume local source/theme files exist.
- This is not a multi-package or library repo; there are no entrypoints beyond `README.md`.
