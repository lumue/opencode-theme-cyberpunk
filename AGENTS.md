# AGENTS.md — opencode-theme-cyberpunk

## What this repo is
- Theme repo for opencode. Main content: `theme.json` (opencode V2 TUI theme format), `desktop-theme.json` (generated OpenCode Desktop theme), `src/gui.ts` (Desktop GUI plugin entry), `scripts/generate-desktop-theme.mjs` (generator), `bin/install-theme.mjs` (installer), `package.json`, `README.md`.
- Colorscheme reference: https://github.com/roboron3042/cyberpunk-neon (no code copied here, palette derived).

## Forgejo / origin
- Instance: `https://forgejo.local.lumue.net/`
- Repo URL: `https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk` (org `lumue-net`; `lumue` does not exist as an org/user there).
- Push requires `FORGEJO_TOKEN` auth (set in remote URL); don't assume anonymous push works.

## Verified state (current repo contents)
- `theme.json` is the TUI theme, validated `VALID` by the authoritative parser; resolves only mode `dark`. Single source of truth for the palette — no committed copies under `.opencode/`.
- `desktop-theme.json` is generated from `theme.json` by `scripts/generate-desktop-theme.mjs` and committed; `npm test` fails if it drifts. `desktop-theme.json` has both `light` and `dark` palettes. Both variants pin their tokens through explicit `overrides` / `v2Overrides` mapped from `theme.json` (`DARK_*` and `LIGHT_*` tables in the generator; light tokens use darker hues from the same ramps or pale tints), so editing `theme.json` hues propagates automatically but new Desktop tokens need mapping entries.
- `src/gui.ts` registers the theme via `@opencode/plugin/gui`'s `Theme` registry; `vite build` (`@opencode/plugin/gui/vite` preset) emits `dist/gui-experimental.cjs`, exported as `./gui-experimental` and built by `prepare` on git installs.
- `bin/install-theme.mjs` copies `theme.json` to `$XDG_CONFIG_HOME/opencode/themes/cyberpunk-neon.json` (falls back to `~/.config/opencode/themes/`).
- `package.json` exposes bin `opencode-theme-cyberpunk` and script `npm run install-theme`. End-to-end verified: `npm install git+https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk.git` + `npx opencode-theme-cyberpunk`, and `npx -y git+https://…` (anonymous git read works).
- npm/git install instructions live in `README.md`.

## Commit identity
- When committing, use the agent's name as identity: `opencode@lumue.net` in opencode; `pi@lumue.net` in pi.

## Theme
- `theme.json` uses the cyberpunk-neon palette (`#ea00d9` magenta, `#0abdc6` cyan, `#000b1e` dark base).
- The `opencode-theme` skill owns the general knowledge: V2 `theme.json` shape, the validation harness (`scripts/validate.mjs`), picker discovery + `SIGUSR2` refresh, npm packaging rules. Reach for it on any theme-format question or visibility bug.

## What an agent would miss without this
- `npm test` runs vitest (generator + bundle seams); `npm run typecheck` runs `tsc --noEmit`; `npm run build` regenerates `desktop-theme.json` then builds `dist/gui-experimental.cjs` (`prepare` runs this on install). TUI `theme.json` is still validated against `@opencode/theme` separately.

## Agent skills

### Issue tracker

Issues live in the Forgejo tracker for `lumue-net/opencode-theme-cyberpunk`, driven through its REST API with `FORGEJO_URL`/`FORGEJO_TOKEN`. See `docs/agents/issue-tracker.md`.

### Triage labels

Defaults: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
