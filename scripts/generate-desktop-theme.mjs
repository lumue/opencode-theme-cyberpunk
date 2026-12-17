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
    dark: { palette: darkPalette(theme) },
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

function resolveToken(theme, path) {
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

function darkPalette(theme) {
  return {
    neutral: resolveToken(theme, "background.base"),
    ink: resolveToken(theme, "text.base"),
    primary: resolveToken(theme, "text.action.primary.base"),
    success: resolveToken(theme, "text.feedback.success.base"),
    warning: resolveToken(theme, "text.feedback.warning.base"),
    error: resolveToken(theme, "text.feedback.error.base"),
    info: resolveToken(theme, "text.feedback.info.base"),
  };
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
