import { describe, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const installer = resolve(root, "bin/install-theme.mjs");

function runInstaller(xdgConfigHome) {
  return execFileSync(process.execPath, [installer], {
    env: { ...process.env, XDG_CONFIG_HOME: xdgConfigHome },
    encoding: "utf8",
  });
}

describe("theme installer", () => {
  test("installs TUI theme and registers Desktop plugin on clean config", () => {
    const tmp = mkdtempSync(join(tmpdir(), "opencode-installer-"));
    const output = runInstaller(tmp);

    expect(output).toContain("Installed TUI theme");
    expect(output).toContain("Registered Desktop plugin");

    const themeFile = join(tmp, "opencode", "themes", "cyberpunk-neon.json");
    expect(existsSync(themeFile)).toBe(true);
    const themeDoc = JSON.parse(readFileSync(themeFile, "utf8"));
    expect(themeDoc.base).toBeTruthy();

    const configPath = join(tmp, "opencode", "opencode.json");
    expect(existsSync(configPath)).toBe(true);
    const configDoc = JSON.parse(readFileSync(configPath, "utf8"));
    expect(configDoc.plugins).toEqual(["opencode-theme-cyberpunk"]);
  });

  test("appends Desktop plugin to existing opencode.json", () => {
    const tmp = mkdtempSync(join(tmpdir(), "opencode-installer-"));
    const opencodeDir = join(tmp, "opencode");
    mkdirSync(opencodeDir, { recursive: true });
    const configPath = join(opencodeDir, "opencode.json");
    writeFileSync(configPath, JSON.stringify({ plugins: ["some-other-plugin"] }, null, 2));

    const output = runInstaller(tmp);
    expect(output).toContain("Registered Desktop plugin");

    const configDoc = JSON.parse(readFileSync(configPath, "utf8"));
    expect(configDoc.plugins).toEqual(["some-other-plugin", "opencode-theme-cyberpunk"]);
  });

  test("handles existing registration idempotently", () => {
    const tmp = mkdtempSync(join(tmpdir(), "opencode-installer-"));
    runInstaller(tmp);
    const output = runInstaller(tmp);
    expect(output).toContain("already registered");
  });

  test("reports when opencode.jsonc is present", () => {
    const tmp = mkdtempSync(join(tmpdir(), "opencode-installer-"));
    const opencodeDir = join(tmp, "opencode");
    mkdirSync(opencodeDir, { recursive: true });
    writeFileSync(join(opencodeDir, "opencode.jsonc"), "{}");

    const output = runInstaller(tmp);
    expect(output).toContain("OpenCode Desktop config found at");
  });
});
