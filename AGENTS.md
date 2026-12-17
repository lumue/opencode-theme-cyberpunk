# AGENTS.md — opencode-theme-cyberpunk

## What this repo is
- Theme repo for opencode. Main content: `theme.json` (opencode V2 theme format), `bin/install-theme.mjs` (installer), `package.json`, `README.md`.
- Colorscheme reference: https://github.com/roboron3042/cyberpunk-neon (no code copied here, palette derived).

## Forgejo / origin
- Instance: `https://forgejo.local.lumue.net/`
- Repo URL: `https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk` (org `lumue-net`; `lumue` does not exist as an org/user there).
- Push requires `FORGEJO_TOKEN` auth (set in remote URL); don't assume anonymous push works.

## Verified state (current repo contents)
- `theme.json` is the theme, validated `VALID` by the authoritative parser; resolves only mode `dark`. Single source of truth — no committed copies under `.opencode/`.
- `bin/install-theme.mjs` copies `theme.json` to `$XDG_CONFIG_HOME/opencode/themes/cyberpunk-neon.json` (falls back to `~/.config/opencode/themes/`).
- `package.json` exposes bin `opencode-theme-cyberpunk` and script `npm run install-theme`. End-to-end verified: `npm install git+https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk.git` + `npx opencode-theme-cyberpunk`, and `npx -y git+https://…` (anonymous git read works).
- npm/git install instructions live in `README.md`.

## Commit identity
- When committing, use the agent's name as identity: `opencode@lumue.net` in opencode; `pi@lumue.net` in pi.

## Theme
- `theme.json` uses the cyberpunk-neon palette (`#ea00d9` magenta, `#0abdc6` cyan, `#000b1e` dark base).
- The `opencode-theme` skill owns the general knowledge: V2 `theme.json` shape, the validation harness (`scripts/validate.mjs`), picker discovery + `SIGUSR2` refresh, npm packaging rules. Reach for it on any theme-format question or visibility bug.

## What an agent would miss without this
- No build/lint toolchain in this repo; the only "build" is validating `theme.json` against `@opencode/theme`.

## Agent skills

### Issue tracker

Issues live in the Forgejo tracker for `lumue-net/opencode-theme-cyberpunk`, driven through its REST API with `FORGEJO_URL`/`FORGEJO_TOKEN`. See `docs/agents/issue-tracker.md`.

### Triage labels

Defaults: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
