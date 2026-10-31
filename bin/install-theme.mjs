#!/usr/bin/env node
import { copyFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const configHome = process.env.XDG_CONFIG_HOME || join(process.env.HOME || "", ".config");
const targetDir = join(configHome, "opencode", "themes");
const target = join(targetDir, "cyberpunk-neon.json");

let source;
const candidates = [
  // package root when run from node_modules/<pkg>/bin/ (npm install)
  join(import.meta.dirname, "..", "theme.json"),
  join(import.meta.dirname, "theme.json"),
  join(process.cwd(), "theme.json"),
];
for (const candidate of candidates) {
  if (existsSync(candidate)) { source = candidate; break; }
}
if (!source) {
  console.error("theme.json not found next to the installer or in cwd; nothing installed");
  process.exit(1);
}

mkdirSync(targetDir, { recursive: true });
copyFileSync(source, target);
console.log(`Installed theme: ${target}`);
console.log("Open the TUI, run /themes, and select cyberpunk-neon.");
