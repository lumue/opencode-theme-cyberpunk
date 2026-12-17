# opencode-theme-cyberpunk

A [Cyberpunk Neon](https://github.com/roboron3042/cyberpunk-neon) theme for
[opencode](https://opencode.ai). The TUI theme is dark-only; the OpenCode Desktop
variant adds a "daylight neon" light palette alongside dark:

| Color | Hex | Use |
|---|---|---|
| Magenta | `#ea00d9` | accent / primary action |
| Cyan | `#0abdc6` | base text |
| Dark navy | `#000b1e` | background |
| Purple | `#711c91` | syntax / supporting hue |
| Blue | `#005faf` | secondary action |

The theme file uses the opencode V2 theme format (`$hue.*` token references with
full 9-step hue scales). It validates against the same parser opencode uses
(`parseThemeDocument` from `@opencode/theme`).

## Install (npm)

Install from the forgejo git repo (verified working):

```sh
npm install git+https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk.git
npx opencode-theme-cyberpunk
```

or as a one-liner (verified working):

```sh
npx -y git+https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk.git
```

Installing from an npm registry (once published), works the same:

```sh
npm install -g opencode-theme-cyberpunk
opencode-theme-cyberpunk
```

The installer automatically copies the TUI theme into place and registers the package as a plugin in your OpenCode Desktop configuration (`~/.config/opencode/opencode.json`).

## Install (git clone / manual copy)

```sh
git clone https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk
mkdir -p ~/.config/opencode/themes
cp opencode-theme-cyberpunk/theme.json ~/.config/opencode/themes/cyberpunk-neon.json
```

Or run the installer straight from a clone:

```sh
git clone https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk
cd opencode-theme-cyberpunk
npm run install-theme
```

## Configuration & Reload Behavior

OpenCode uses two separate configuration surfaces for the terminal UI (TUI) and OpenCode Desktop:

### 1. Terminal UI (TUI)
- **Config file:** `~/.config/opencode/cli.json`
- **Theme file location:** `~/.config/opencode/themes/cyberpunk-neon.json`
- **Configuration:**
  ```json
  {
    "theme": {
      "name": "cyberpunk-neon",
      "mode": "dark"
    }
  }
  ```
- **Reload behavior:** Press `Ctrl+P` in the TUI, select **Open settings**, open **Theme** (or run `/themes`), and select **cyberpunk-neon** (or restart the TUI).

### 2. OpenCode Desktop
- **Config file:** `~/.config/opencode/opencode.json` (or `opencode.jsonc`)
- **Configuration:**
  ```json
  {
    "plugins": ["opencode-theme-cyberpunk"]
  }
  ```
- **Reload behavior:** In OpenCode Desktop, go to **Settings › Appearance › Theme** and select **Cyberpunk Neon** (or reload the app window / restart Desktop). It supports both dark and light variants and follows your OS appearance mode.

## References

Colorscheme from https://github.com/roboron3042/cyberpunk-neon (CC-BY-SA 4.0; no
code copied, palette derived).
