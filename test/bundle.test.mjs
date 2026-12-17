import { beforeAll, describe, expect, test } from "vitest";
import Module, { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const bundlePath = resolve(root, "dist/gui-experimental.cjs");

const THEME = Symbol("Theme");
const Plugin = { define: (definition) => definition };

let plugin;
let loadError;

beforeAll(() => {
  execFileSync(resolve(root, "node_modules/.bin/vite"), ["build", "--logLevel", "error"], {
    cwd: root,
    stdio: "pipe",
  });

  const original = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === "@opencode/plugin/gui") return { Plugin, Theme: THEME };
    return original.call(this, request, parent, isMain);
  };
  try {
    const require = createRequire(import.meta.url);
    delete require.cache[require.resolve(bundlePath)];
    plugin = require(bundlePath).default;
  } catch (error) {
    loadError = error;
  } finally {
    Module._load = original;
  }
});

describe("desktop GUI plugin bundle", () => {
  test("builds to dist/gui-experimental.cjs and exports a plugin GUI", () => {
    expect(loadError).toBeUndefined();
    expect(plugin).toBeTruthy();
    expect(plugin.setup).toBeTypeOf("function");
  });

  test("setup registers the Cyberpunk Neon theme with the same variants as desktop-theme.json", () => {
    const added = [];
    plugin.setup({
      add(registry, item) {
        added.push({ registry, item });
        return () => {};
      },
    });

    expect(added).toHaveLength(1);
    expect(added[0].registry).toBe(THEME);

    const theme = added[0].item;
    const desktop = JSON.parse(readFileSync(resolve(root, "desktop-theme.json"), "utf8"));
    expect(theme.name).toBe("Cyberpunk Neon");
    expect(theme.id).toBe("cyberpunk-neon");
    expect(theme.light).toEqual(desktop.light);
    expect(theme.dark).toEqual(desktop.dark);
  });
});
