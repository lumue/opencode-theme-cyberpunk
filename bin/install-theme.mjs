#!/usr/bin/env node
import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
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
console.log(`Installed TUI theme: ${target}`);

// Handle OpenCode Desktop plugin registration in opencode.json / opencode.jsonc
const opencodeDir = join(configHome, "opencode");
const jsonPath = join(opencodeDir, "opencode.json");
const jsoncPath = join(opencodeDir, "opencode.jsonc");

if (existsSync(jsoncPath)) {
  console.log(`OpenCode Desktop config found at ${jsoncPath}. Ensure "opencode-theme-cyberpunk" is in your plugins array.`);
} else {
  mkdirSync(opencodeDir, { recursive: true });
  let config = {};
  if (existsSync(jsonPath)) {
    try {
      config = JSON.parse(readFileSync(jsonPath, "utf8"));
    } catch {
      // Ignore parse errors on malformed existing config
    }
  }
  if (!Array.isArray(config.plugins)) {
    config.plugins = [];
  }
  if (!config.plugins.includes("opencode-theme-cyberpunk")) {
    config.plugins.push("opencode-theme-cyberpunk");
    writeFileSync(jsonPath, `${JSON.stringify(config, null, 2)}\n`);
    console.log(`Registered Desktop plugin "opencode-theme-cyberpunk" in ${jsonPath}`);
  } else {
    console.log(`Desktop plugin "opencode-theme-cyberpunk" already registered in ${jsonPath}`);
  }
}

console.log("Open the TUI, run /themes, and select cyberpunk-neon.");
console.log("In OpenCode Desktop, select Cyberpunk Neon in Settings › Appearance › Theme.");
