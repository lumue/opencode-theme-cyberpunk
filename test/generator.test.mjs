import { describe, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";

const root = fileURLToPath(new URL("..", import.meta.url));
const generator = resolve(root, "scripts/generate-desktop-theme.mjs");
const themePath = resolve(root, "theme.json");
const theme = JSON.parse(readFileSync(themePath, "utf8"));

const schema = JSON.parse(readFileSync(resolve(root, "test/fixtures/desktop-theme.schema.json"), "utf8"));
const validate = new Ajv({ strict: false }).compile(schema);

function generate(source = themePath) {
  const out = join(mkdtempSync(join(tmpdir(), "cyberpunk-theme-")), "desktop-theme.json");
  execFileSync(process.execPath, [generator, "--theme", source, "--out", out]);
  return JSON.parse(readFileSync(out, "utf8"));
}

function rgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function relativeLuminance(hex) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("desktop theme generator", () => {
  test("writes a desktop theme that validates against the desktop-theme schema", () => {
    const desktop = generate();
    expect(validate(desktop), JSON.stringify(validate.errors)).toBe(true);
    expect(desktop.name).toBe("Cyberpunk Neon");
    expect(desktop.id).toBe("cyberpunk-neon");
  });

  test("dark palette follows the TUI semantic tokens", () => {
    const desktop = generate();
    expect(desktop.dark.palette).toMatchObject({
      neutral: "#000b1e",
      ink: "#1affff",
      primary: "#ea00d9",
      success: "#1aff1a",
      warning: "#ffa01a",
      error: "#ff1a1a",
      info: "#1affff",
    });
  });

  test("light palette is a daylight neon: pale cyan surface, dark ink, magenta accent", () => {
    const { light } = generate();

    expect(light.palette).toBeTruthy();
    // magenta accent: red and blue dominate green
    const [mr, mg, mb] = rgb(light.palette.primary);
    expect(mr).toBeGreaterThan(mg);
    expect(mb).toBeGreaterThan(mg);
    // pale cyan surface: light, slightly blue-green
    const neutral = light.palette.neutral;
    const [r, g, b] = rgb(neutral);
    expect(Math.min(r, g, b)).toBeGreaterThan(0xd0);
    expect(b).toBeGreaterThanOrEqual(r);
    // dark ink: dark, cyan-tinted, and readable on the surface
    const ink = light.palette.ink;
    const [ir, ig, ib] = rgb(ink);
    expect(Math.max(ir, ig, ib)).toBeLessThan(0x60);
    expect(contrast(ink, neutral)).toBeGreaterThanOrEqual(7);
  });

  test("editing a hue in theme.json and re-running the generator changes the desktop palette", () => {
    const dir = mkdtempSync(join(tmpdir(), "cyberpunk-theme-"));
    const edited = structuredClone(theme);
    edited.dark.hue.magenta["400"] = "#123456";
    const editedPath = join(dir, "theme.json");
    writeFileSync(editedPath, JSON.stringify(edited));

    expect(generate(editedPath).dark.palette.primary).toBe("#123456");
  });

  test("the committed desktop-theme.json is in sync with theme.json", () => {
    const committed = JSON.parse(readFileSync(resolve(root, "desktop-theme.json"), "utf8"));
    expect(validate(committed), JSON.stringify(validate.errors)).toBe(true);
    expect(committed).toEqual(generate());
  });
});
