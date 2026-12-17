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

## Install (git clone / manual copy)

```sh
git clone https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk
mkdir -p ~/.config/opencode/themes
cp opencode-theme-cyberpunk/theme.json ~/.config/opencode/themes/cyberpunk-neon.json
```

For a project-local theme, copy it to `.opencode/themes/cyberpunk-neon.json` inside
the project instead.

Or run the installer straight from a clone:

```sh
git clone https://forgejo.local.lumue.net/lumue-net/opencode-theme-cyberpunk
cd opencode-theme-cyberpunk
npm run install-theme
```

## Select the theme

Open the opencode TUI, press `Ctrl+P`, select **Open settings**, open **Theme**
(or run `/themes`), and pick **cyberpunk-neon**. You can also set it in
`~/.config/opencode/cli.json`:

```json
{
  "theme": {
    "name": "cyberpunk-neon",
    "mode": "dark"
  }
}
```

## OpenCode Desktop

The package also ships a Desktop GUI plugin (`./gui-experimental`) that registers
**Cyberpunk Neon** in OpenCode Desktop. Add the package to `plugins` in your
global `~/.config/opencode/opencode.json(c)`:

```json
{
  "plugins": ["opencode-theme-cyberpunk"]
}
```

Then pick **Cyberpunk Neon** in **Settings › Appearance › Theme**. The theme has
both dark and light variants and follows the app's light/dark mode.

## References

Colorscheme from https://github.com/roboron3042/cyberpunk-neon (CC-BY-SA 4.0; no
code copied, palette derived).
