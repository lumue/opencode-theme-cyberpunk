#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCHEMA = "https://opencode.ai/desktop-theme.json";

function buildDesktopTheme(theme) {
  return {
    $schema: SCHEMA,
    name: "Cyberpunk Neon",
    id: "cyberpunk-neon",
    light: { palette: lightPalette(theme) },
    dark: {
      palette: darkPalette(theme),
      overrides: darkOverrides(theme),
      v2Overrides: darkV2Overrides(theme),
    },
  };
}

function resolveHue(theme, ref) {
  const match = /^\$hue\.([a-z]+)\.(\d{3})$/.exec(ref);
  if (!match) throw new Error(`Unsupported hue reference: ${ref}`);
  const [, family, step] = match;
  const value = theme.dark?.hue?.[family]?.[step];
  if (typeof value !== "string" || !/^#[0-9a-fA-F]{6}$/.test(value)) {
    throw new Error(`theme.json has no hex value for ${ref}`);
  }
  return value;
}

export function resolveToken(theme, path) {
  let node = theme.base;
  for (const part of path.split(".")) {
    if (node === null || typeof node !== "object" || !(part in node)) {
      throw new Error(`theme.json is missing base token: ${path}`);
    }
    node = node[part];
  }
  if (typeof node !== "string") throw new Error(`base token ${path} is not a color reference`);
  return resolveHue(theme, node);
}

function parseHex(value) {
  const hex = value.replace(/^#/, "");
  if (hex.length !== 6) throw new Error(`Expected #rrggbb color, got: ${value}`);
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function mix(from, to, weightOfTo) {
  const a = parseHex(from);
  const b = parseHex(to);
  const channels = a.map((channel, i) => Math.round(channel * (1 - weightOfTo) + b[i] * weightOfTo));
  return `#${channels.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

// Dark-mode mapping from the TUI theme's base token paths to Desktop token names.
// Every value is resolved from a $hue.* reference in theme.json, so hue edits and
// the generated Desktop theme stay in sync.
export const DARK_PALETTE_TOKENS = {
  neutral: "background.base",
  ink: "text.base",
  primary: "text.action.primary.base",
  accent: "text.action.primary.$hovered",
  interactive: "text.action.primary.base",
  success: "text.feedback.success.base",
  warning: "text.feedback.warning.base",
  error: "text.feedback.error.base",
  info: "text.feedback.info.base",
  diffAdd: "diff.text.added",
  diffDelete: "diff.text.removed",
};

export const DARK_OVERRIDES = {
  // Chrome: base background, raised surfaces and form fields.
  "background-base": "background.base",
  "background-weak": "background.base",
  "background-strong": "background.raised.base",
  "background-stronger": "background.raised.high",
  "surface-base": "background.base",
  "surface-base-hover": "background.raised.base",
  "surface-base-active": "background.raised.high",
  "surface-raised-base": "background.raised.base",
  "surface-raised-base-hover": "background.raised.high",
  "surface-raised-base-active": "background.raised.max",
  "surface-raised-strong": "background.raised.high",
  "surface-raised-strong-hover": "background.raised.max",
  "surface-raised-stronger": "background.raised.high",
  "surface-raised-stronger-hover": "background.raised.max",
  "surface-raised-stronger-non-alpha": "background.raised.high",
  "surface-inset-base": "background.base",
  "surface-float-base": "background.raised.high",
  "surface-weak": "background.raised.base",
  "surface-weaker": "background.base",
  "surface-strong": "background.raised.max",
  "surface-brand-base": "background.action.primary.base",
  "surface-interactive-base": "background.action.primary.base",
  "surface-interactive-weak": "background.action.primary.base",
  "input-base": "background.formfield.base",
  "input-hover": "background.formfield.$hovered",

  // Text.
  "text-base": "text.base",
  "text-strong": "text.base",
  "text-stronger": "text.base",
  "text-weak": "text.muted",
  "text-weaker": "text.faint",
  "text-interactive-base": "text.action.primary.base",

  // Borders: TUI only exposes border.base; neutral states use it, interactive
  // states use the primary action color.
  "border-base": "border.base",
  "border-hover": "border.base",
  "border-active": "border.base",
  "border-selected": "text.action.primary.base",
  "border-disabled": "border.base",
  "border-focus": "text.action.primary.base",
  "border-weak-base": "border.base",
  "border-weak-hover": "border.base",
  "border-weak-active": "border.base",
  "border-weak-selected": "text.action.primary.base",
  "border-weak-disabled": "border.base",
  "border-weak-focus": "text.action.primary.base",
  "border-strong-base": "border.base",
  "border-strong-hover": "border.base",
  "border-strong-active": "border.base",
  "border-strong-selected": "text.action.primary.base",
  "border-strong-disabled": "border.base",
  "border-strong-focus": "text.action.primary.base",
  "border-interactive-base": "text.action.primary.base",
  "border-interactive-hover": "text.action.primary.$hovered",
  "border-interactive-active": "text.action.primary.$hovered",
  "border-interactive-selected": "text.action.primary.base",

  // Icons follow the TUI text ramp; strong icons use the base text color.
  "icon-base": "text.muted",
  "icon-weak": "text.muted",
  "icon-weaker": "text.faint",
  "icon-hover": "text.base",
  "icon-active": "text.base",
  "icon-selected": "text.base",
  "icon-disabled": "text.faint",
  "icon-focus": "text.base",
  "icon-weak-base": "text.faint",
  "icon-weak-hover": "text.muted",
  "icon-weak-active": "text.muted",
  "icon-weak-selected": "text.muted",
  "icon-weak-disabled": "text.faint",
  "icon-weak-focus": "text.muted",
  "icon-strong-base": "text.base",
  "icon-strong-hover": "text.base",
  "icon-strong-active": "text.base",
  "icon-strong-selected": "text.base",
  "icon-strong-disabled": "text.faint",
  "icon-strong-focus": "text.base",

  // Feedback tones: TUI text and background feedback tokens.
  "surface-success-base": "background.feedback.success.base",
  "surface-success-weak": "background.feedback.success.base",
  "surface-success-strong": "text.feedback.success.base",
  "surface-warning-base": "background.feedback.warning.base",
  "surface-warning-weak": "background.feedback.warning.base",
  "surface-warning-strong": "text.feedback.warning.base",
  "surface-critical-base": "background.feedback.error.base",
  "surface-critical-weak": "background.feedback.error.base",
  "surface-critical-strong": "text.feedback.error.base",
  "surface-info-base": "background.feedback.info.base",
  "surface-info-weak": "background.feedback.info.base",
  "surface-info-strong": "text.feedback.info.base",
  "border-success-base": "text.feedback.success.muted",
  "border-warning-base": "text.feedback.warning.muted",
  "border-critical-base": "text.feedback.error.muted",
  "border-info-base": "text.feedback.info.muted",
  "icon-success-base": "text.feedback.success.base",
  "icon-warning-base": "text.feedback.warning.base",
  "icon-critical-base": "text.feedback.error.base",
  "icon-info-base": "text.feedback.info.base",

  // Syntax: parser scopes map onto Desktop tokens.
  "syntax-comment": "syntax.comment",
  "syntax-keyword": "syntax.keyword",
  "syntax-primitive": "syntax.function",
  "syntax-variable": "syntax.variable",
  "syntax-property": "syntax.variable",
  "syntax-object": "syntax.variable",
  "syntax-string": "syntax.string",
  "syntax-regexp": "syntax.string",
  "syntax-constant": "syntax.number",
  "syntax-type": "syntax.type",
  "syntax-operator": "syntax.operator",
  "syntax-punctuation": "syntax.punctuation",
  "syntax-success": "text.feedback.success.base",
  "syntax-warning": "text.feedback.warning.base",
  "syntax-critical": "text.feedback.error.base",
  "syntax-info": "text.feedback.info.base",

  // Diffs: theme tokens plus the page hooks the diff view reads.
  "syntax-diff-add": "diff.text.added",
  "syntax-diff-delete": "diff.text.removed",
  "syntax-diff-unknown": "diff.text.hunkHeader",
  "text-diff-add-base": "diff.text.added",
  "text-diff-delete-base": "diff.text.removed",
  "text-diff-add-strong": "diff.highlight.added",
  "text-diff-delete-strong": "diff.highlight.removed",
  "surface-diff-add-base": "diff.background.added",
  "surface-diff-add-weak": "diff.background.added",
  "surface-diff-add-weaker": "diff.background.added",
  "surface-diff-add-strong": "diff.highlight.added",
  "surface-diff-add-stronger": "diff.highlight.added",
  "surface-diff-delete-base": "diff.background.removed",
  "surface-diff-delete-weak": "diff.background.removed",
  "surface-diff-delete-weaker": "diff.background.removed",
  "surface-diff-delete-strong": "diff.highlight.removed",
  "surface-diff-delete-stronger": "diff.highlight.removed",
  "surface-diff-hidden-base": "diff.background.context",
  "surface-diff-hidden-weak": "diff.background.context",
  "surface-diff-hidden-weaker": "diff.background.context",
  "surface-diff-hidden-strong": "diff.background.context",
  "surface-diff-hidden-stronger": "diff.background.context",
  "surface-diff-skip-base": "diff.background.context",
  "icon-diff-add-base": "diff.text.added",
  "icon-diff-delete-base": "diff.text.removed",
  "icon-diff-modified-base": "diff.text.hunkHeader",
  "opencode-diffs-bg": "diff.background.context",
  "opencode-diffs-fg": "diff.text.context",
  "opencode-diffs-addition-bg": "diff.background.added",
  "opencode-diffs-addition-color": "diff.text.added",
  "opencode-diffs-addition-number-fg": "diff.lineNumber.text",

  // Markdown.
  "markdown-text": "markdown.text",
  "markdown-heading": "markdown.heading",
  "markdown-link": "markdown.link",
  "markdown-link-text": "markdown.linkText",
  "markdown-code": "markdown.code",
  "markdown-block-quote": "markdown.blockQuote",
  "markdown-emph": "markdown.emphasis",
  "markdown-strong": "markdown.strong",
  "markdown-horizontal-rule": "markdown.horizontalRule",
  "markdown-list-item": "markdown.listItem",
  "markdown-list-enumeration": "markdown.listEnumeration",
  "markdown-image": "markdown.image",
  "markdown-image-text": "markdown.imageText",
  "markdown-code-block": "markdown.codeBlock",

  // TUI tokens with no direct Desktop counterpart (text.formfield.*,
  // text.action.secondary/destructive, diff.lineNumber.background.*) are
  // intentionally left on the Desktop defaults.
};

// The app's newer token set. Overriding v2-background-bg-base deliberately makes
// the Desktop engine skip its automatic v1-to-v2 alias pass, so every v1 token
// that matters is mapped explicitly in DARK_OVERRIDES above.
// Desktop draws scrollbar thumbs with the v2 border tokens; theme.json keeps
// border.base and scrollbar.base equal (#141414).
export const DARK_V2_OVERRIDES = {
  "v2-background-bg-base": "background.base",
  "v2-background-bg-deep": "background.base",
  "v2-background-bg-layer-01": "background.raised.base",
  "v2-background-bg-layer-02": "background.raised.high",
  "v2-background-bg-layer-03": "background.raised.max",
  "v2-background-bg-layer-04": "background.raised.max",
  "v2-text-text-base": "text.base",
  "v2-text-text-muted": "text.muted",
  "v2-text-text-faint": "text.faint",
  "v2-text-text-accent": "text.action.primary.base",
  "v2-text-text-accent-hover": "text.action.primary.$hovered",
  "v2-border-border-base": "border.base",
  "v2-border-border-muted": "border.base",
  "v2-border-border-strong": "border.base",
  "v2-border-border-focus": "text.action.primary.base",
  "v2-icon-icon-base": "text.base",
  "v2-icon-icon-muted": "text.muted",
  "v2-icon-icon-faint": "text.faint",
  "v2-icon-icon-accent": "text.action.primary.base",
  "v2-icon-icon-accent-hover": "text.action.primary.$hovered",
  "v2-state-fg-success": "text.feedback.success.base",
  "v2-state-fg-warning": "text.feedback.warning.base",
  "v2-state-fg-danger": "text.feedback.error.base",
  "v2-state-fg-info": "text.feedback.info.base",
  "v2-state-bg-success": "background.feedback.success.base",
  "v2-state-bg-warning": "background.feedback.warning.base",
  "v2-state-bg-danger": "background.feedback.error.base",
  "v2-state-bg-info": "background.feedback.info.base",
  "v2-state-border-success": "text.feedback.success.muted",
  "v2-state-border-warning": "text.feedback.warning.muted",
  "v2-state-border-danger": "text.feedback.error.muted",
  "v2-state-border-info": "text.feedback.info.muted",
};

function mapTokens(theme, mapping) {
  return Object.fromEntries(
    Object.entries(mapping).map(([key, path]) => [key, resolveToken(theme, path)]),
  );
}

function darkPalette(theme) {
  return mapTokens(theme, DARK_PALETTE_TOKENS);
}

function darkOverrides(theme) {
  return mapTokens(theme, DARK_OVERRIDES);
}

function darkV2Overrides(theme) {
  return mapTokens(theme, DARK_V2_OVERRIDES);
}

function lightPalette(theme) {
  return {
    neutral: mix(resolveHue(theme, "$hue.cyan.400"), "#ffffff", 0.88),
    ink: resolveHue(theme, "$hue.cyan.900"),
    primary: resolveHue(theme, "$hue.magenta.500"),
    success: resolveHue(theme, "$hue.green.700"),
    warning: resolveHue(theme, "$hue.orange.700"),
    error: resolveHue(theme, "$hue.red.600"),
    info: resolveHue(theme, "$hue.cyan.700"),
  };
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--theme") args.theme = argv[++i];
    else if (arg === "--out") args.out = argv[++i];
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const args = parseArgs(process.argv.slice(2));
  const themePath = resolve(args.theme ?? join(root, "theme.json"));
  const outPath = resolve(args.out ?? join(root, "desktop-theme.json"));
  const theme = JSON.parse(readFileSync(themePath, "utf8"));
  writeFileSync(outPath, `${JSON.stringify(buildDesktopTheme(theme), null, 2)}\n`);
  console.log(`Wrote ${outPath}`);
}
