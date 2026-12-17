#!/usr/bin/env node
import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const configHome = process.env.XDG_CONFIG_HOME || join(process.env.HOME || "", ".config");
const targetDir = join(configHome, "opencode", "themes");
const target = join(targetDir, "cyberpunk-neon.json");

let source;
const candidates = [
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

const configTarget = existsSync(jsoncPath) ? jsoncPath : jsonPath;

if (existsSync(configTarget)) {
  const content = readFileSync(configTarget, "utf8");
  if (content.includes("opencode-theme-cyberpunk")) {
    console.log(`Desktop plugin "opencode-theme-cyberpunk" already registered in ${configTarget}`);
  } else if (content.includes('"plugins"')) {
    // Try to insert into existing plugins array using regex
    const updated = content.replace(/"plugins"\s*:\s*\[([^\]]*)\]/, (match, inner) => {
      const trimmed = inner.trim();
      const entries = trimmed ? `${trimmed}, "opencode-theme-cyberpunk"` : '"opencode-theme-cyberpunk"';
      return `"plugins": [${entries}]`;
    });
    if (updated !== content) {
      writeFileSync(configTarget, updated);
      console.log(`Registered Desktop plugin "opencode-theme-cyberpunk" in ${configTarget}`);
    } else {
      console.log(`OpenCode Desktop config found at ${configTarget}. Ensure "opencode-theme-cyberpunk" is in your plugins array.`);
    }
  } else {
    // Insert "plugins" array after the first opening brace '{'
    const updated = content.replace(/\{/, '{\n    "plugins": ["opencode-theme-cyberpunk"],');
    writeFileSync(configTarget, updated);
    console.log(`Registered Desktop plugin "opencode-theme-cyberpunk" in ${configTarget}`);
  }
} else {
  mkdirSync(opencodeDir, { recursive: true });
  const initial = {
    plugins: ["opencode-theme-cyberpunk"]
  };
  writeFileSync(jsonPath, `${JSON.stringify(initial, null, 2)}\n`);
  console.log(`Registered Desktop plugin "opencode-theme-cyberpunk" in ${jsonPath}`);
}

console.log("Open the TUI, run /themes, and select cyberpunk-neon.");
console.log("In OpenCode Desktop, select Cyberpunk Neon in Settings › Appearance › Theme.");
