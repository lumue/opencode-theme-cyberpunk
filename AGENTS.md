# AGENTS.md — opencode-theme-cyberpunk

## What this repo is
- Theme repo for opencode. Main content: `theme.json` (opencode V2 theme format), `bin/install-theme.mjs` (installer), `package.json`, `README.md`.
- Colorscheme reference: https://github.com/roboron3042/cyberpunk-neon (no code copied here, palette derived).

## Forgejo / origin
- Instance: `https://forgejo.local.lumue.net/`
- Repo URL: `https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk` (org `lumue-net`; `lumue` does not exist as an org/user there).
- Push requires `FORGEJO_TOKEN` auth (set in remote URL); don't assume anonymous push works.

## Verified state (current repo contents)
- `theme.json` is the theme, validated `VALID` by the authoritative parser (`parseThemeDocument` from `@opencode/theme@2.2.5`); resolves only mode `dark`.
- `bin/install-theme.mjs` copies `theme.json` to `$XDG_CONFIG_HOME/opencode/themes/cyberpunk-neon.json` (falls back to `~/.config/opencode/themes/`).
- `package.json` exposes it as bin `opencode-theme-cyberpunk` and script `npm run install-theme`; verified working locally.
- npm/git install instructions live in `README.md`.

## Commit identity
- When committing, use the agent's name as identity: `opencode@lumue.net` in opencode; `pi@lumue.net` in pi.

## Theme
- `theme.json` uses the cyberpunk-neon palette (`#ea00d9` magenta, `#0abdc6` cyan, `#000b1e` dark base).
- V2 format: `$hue.*` references, required `formfield` (not `form`), full 9-step hue scales + `accent`/`interactive` hue aliases, nested `diff` tokens, required `feedback` groups. Validate changes with `parseThemeDocument` from `@opencode/theme` (harness exists in `/tmp/opencode/test`).

## What an agent would miss without this
- No build/lint toolchain in this repo; the only "build" is validating `theme.json` against `@opencode/theme`.
