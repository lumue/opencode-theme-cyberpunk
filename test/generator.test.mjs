import { describe, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";
import {
  DARK_OVERRIDES,
  DARK_PALETTE_TOKENS,
  DARK_V2_OVERRIDES,
  resolveToken,
} from "../scripts/generate-desktop-theme.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const generator = resolve(root, "scripts/generate-desktop-theme.mjs");
const themePath = resolve(root, "theme.json");
const theme = JSON.parse(readFileSync(themePath, "utf8"));

const schema = JSON.parse(readFileSync(resolve(root, "test/fixtures/desktop-theme.schema.json"), "utf8"));
const validate = new Ajv({ strict: false }).compile(schema);

function generate(source = themePath) {
  const out = join(mkdtempSync(join(tmpdir(), "cyberpunk-theme-")), "desktop-theme.json");
  execFileSync(process.execPath, [generator, "--theme", source, "--out", out], { stdio: "pipe" });
  return JSON.parse(readFileSync(out, "utf8"));
}

function generateWithEdits(edit) {
  const edited = structuredClone(theme);
  edit(edited);
  const editedPath = join(mkdtempSync(join(tmpdir(), "cyberpunk-theme-")), "theme.json");
  writeFileSync(editedPath, JSON.stringify(edited));
  return generate(editedPath);
}

function leafPaths(node, prefix = "") {
  return Object.entries(node).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return value && typeof value === "object" && !Array.isArray(value)
      ? leafPaths(value, path)
      : [path];
  });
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

  test("dark palette includes the optional seeds derived from theme.json", () => {
    const { dark } = generate();
    expect(dark.palette).toMatchObject({
      accent: "#ff1ad9",
      interactive: "#ea00d9",
      diffAdd: "#1aff1a",
      diffDelete: "#ff1a1a",
    });
  });

  test("every declared dark mapping resolves from theme.json and is emitted", () => {
    const { dark } = generate();

    expect(Object.keys(dark.palette)).toEqual(Object.keys(DARK_PALETTE_TOKENS));
    for (const [key, path] of Object.entries(DARK_PALETTE_TOKENS)) {
      expect(dark.palette[key], key).toBe(resolveToken(theme, path));
    }

    expect(Object.keys(dark.overrides)).toEqual(Object.keys(DARK_OVERRIDES));
    for (const [key, path] of Object.entries(DARK_OVERRIDES)) {
      expect(dark.overrides[key], key).toBe(resolveToken(theme, path));
    }

    expect(Object.keys(dark.v2Overrides)).toEqual(Object.keys(DARK_V2_OVERRIDES));
    for (const [key, path] of Object.entries(DARK_V2_OVERRIDES)) {
      expect(dark.v2Overrides[key], key).toBe(resolveToken(theme, path));
    }
  });

  test("dark chrome, borders, scrollbars and icons follow the TUI tokens", () => {
    const { dark } = generate();

    expect(dark.overrides).toMatchObject({
      "background-base": "#000b1e",
      "background-weak": "#000b1e",
      "background-strong": "#060c18",
      "background-stronger": "#141414",
      "surface-base": "#000b1e",
      "surface-base-hover": "#060c18",
      "surface-base-active": "#141414",
      "surface-raised-base": "#060c18",
      "surface-raised-base-hover": "#141414",
      "surface-raised-base-active": "#262626",
      "surface-raised-strong": "#141414",
      "surface-raised-strong-hover": "#262626",
      "surface-raised-stronger": "#141414",
      "surface-raised-stronger-hover": "#262626",
      "surface-raised-stronger-non-alpha": "#141414",
      "surface-strong": "#262626",
      "surface-brand-base": "#330033",
      "surface-interactive-base": "#330033",
      "text-base": "#1affff",
      "text-strong": "#1affff",
      "text-weak": "#055b60",
      "text-weaker": "#033d41",
      "text-interactive-base": "#ea00d9",
      "border-base": "#141414",
      "border-weak-base": "#141414",
      "border-strong-base": "#141414",
      "border-focus": "#ea00d9",
      "icon-base": "#055b60",
      "icon-weak": "#055b60",
      "icon-weaker": "#033d41",
      "icon-weak-base": "#033d41",
      "icon-strong-base": "#1affff",
      "input-base": "#060c18",
      "input-hover": "#141414",
    });

    expect(dark.v2Overrides).toMatchObject({
      "v2-background-bg-base": "#000b1e",
      "v2-background-bg-deep": "#000b1e",
      "v2-background-bg-layer-01": "#060c18",
      "v2-background-bg-layer-02": "#141414",
      "v2-background-bg-layer-03": "#262626",
      "v2-background-bg-layer-04": "#262626",
      "v2-text-text-base": "#1affff",
      "v2-text-text-muted": "#055b60",
      "v2-text-text-faint": "#033d41",
      "v2-text-text-accent": "#ea00d9",
      "v2-text-text-accent-hover": "#ff1ad9",
      "v2-border-border-base": "#141414",
      "v2-border-border-muted": "#141414",
      "v2-border-border-strong": "#141414",
      "v2-border-border-focus": "#ea00d9",
      "v2-icon-icon-base": "#1affff",
      "v2-icon-icon-muted": "#055b60",
      "v2-icon-icon-faint": "#033d41",
      "v2-icon-icon-accent": "#ea00d9",
      "v2-icon-icon-accent-hover": "#ff1ad9",
    });

    // Desktop draws scrollbar thumbs with the v2 border tokens, so these TUI
    // tokens must stay in sync; if they diverge, this fails and forces a
    // deliberate scrollbar mapping.
    expect(resolveToken(theme, "scrollbar.base")).toBe(resolveToken(theme, "border.base"));
    expect(dark.v2Overrides["v2-border-border-base"]).toBe(resolveToken(theme, "border.base"));
    expect(dark.v2Overrides["v2-border-border-muted"]).toBe(resolveToken(theme, "scrollbar.base"));
    expect(dark.v2Overrides["v2-border-border-strong"]).toBe(resolveToken(theme, "scrollbar.base"));
  });

  test("dark syntax overrides map every TUI syntax token to its Desktop token", () => {
    const { dark } = generate();

    expect(dark.overrides).toMatchObject({
      "syntax-comment": "#711c91",
      "syntax-keyword": "#ff1ad9",
      "syntax-primitive": "#ff4de0",
      "syntax-variable": "#4dffff",
      "syntax-property": "#4dffff",
      "syntax-string": "#ffb34d",
      "syntax-regexp": "#ffb34d",
      "syntax-constant": "#ffa01a",
      "syntax-type": "#ffff1a",
      "syntax-operator": "#80ffff",
      "syntax-punctuation": "#999999",
      "syntax-object": "#4dffff",
      "syntax-success": "#1aff1a",
      "syntax-warning": "#ffa01a",
      "syntax-critical": "#ff1a1a",
      "syntax-info": "#1affff",
    });

    const mappedSources = new Set(Object.values(DARK_OVERRIDES));
    for (const name of Object.keys(theme.base.syntax)) {
      expect(mappedSources.has(`syntax.${name}`), `syntax.${name}`).toBe(true);
    }
    expect(dark.overrides["syntax-property"]).toBe(resolveToken(theme, "syntax.variable"));
    expect(dark.overrides["syntax-object"]).toBe(resolveToken(theme, "syntax.variable"));
    expect(dark.overrides["syntax-regexp"]).toBe(resolveToken(theme, "syntax.string"));
  });

  test("dark diff and markdown overrides follow the TUI tokens", () => {
    const { dark } = generate();

    expect(dark.overrides).toMatchObject({
      "syntax-diff-add": "#1aff1a",
      "syntax-diff-delete": "#ff1a1a",
      "syntax-diff-unknown": "#ffff1a",
      "text-diff-add-base": "#1aff1a",
      "text-diff-delete-base": "#ff1a1a",
      "text-diff-add-strong": "#4dff4d",
      "text-diff-delete-strong": "#ff4d4d",
      "surface-diff-add-base": "#001a00",
      "surface-diff-add-weak": "#001a00",
      "surface-diff-add-weaker": "#001a00",
      "surface-diff-add-strong": "#4dff4d",
      "surface-diff-add-stronger": "#4dff4d",
      "surface-diff-delete-base": "#1a0000",
      "surface-diff-delete-weak": "#1a0000",
      "surface-diff-delete-weaker": "#1a0000",
      "surface-diff-delete-strong": "#ff4d4d",
      "surface-diff-delete-stronger": "#ff4d4d",
      "surface-diff-hidden-base": "#060c18",
      "surface-diff-hidden-weak": "#060c18",
      "surface-diff-hidden-weaker": "#060c18",
      "surface-diff-hidden-strong": "#060c18",
      "surface-diff-hidden-stronger": "#060c18",
      "surface-diff-skip-base": "#060c18",
      "icon-diff-add-base": "#1aff1a",
      "icon-diff-delete-base": "#ff1a1a",
      "icon-diff-modified-base": "#ffff1a",
      "opencode-diffs-bg": "#060c18",
      "opencode-diffs-fg": "#737373",
      "opencode-diffs-addition-bg": "#001a00",
      "opencode-diffs-addition-color": "#1aff1a",
      "opencode-diffs-addition-number-fg": "#4d4d4d",
      "markdown-text": "#4dffff",
      "markdown-heading": "#ff4de0",
      "markdown-link": "#1affff",
      "markdown-link-text": "#80ffff",
      "markdown-code": "#1aff1a",
      "markdown-block-quote": "#8a1aff",
      "markdown-emph": "#ffff1a",
      "markdown-strong": "#ffff4d",
      "markdown-horizontal-rule": "#262626",
      "markdown-list-item": "#4dffff",
      "markdown-list-enumeration": "#ff4de0",
      "markdown-image": "#4dff4d",
      "markdown-image-text": "#1aff1a",
      "markdown-code-block": "#1aff1a",
    });

    const mappedSources = new Set(Object.values(DARK_OVERRIDES));

    // Diff line-number backgrounds duplicate the diff add/remove background
    // tokens and have no separate Desktop variable.
    const unmappedDiffTokens = new Set([
      "diff.lineNumber.background.added",
      "diff.lineNumber.background.removed",
    ]);
    const expectedDiffSources = leafPaths(theme.base.diff)
      .map((path) => `diff.${path}`)
      .filter((path) => !unmappedDiffTokens.has(path));
    const mappedDiffSources = [...mappedSources].filter((path) => path.startsWith("diff."));
    expect(mappedDiffSources.sort()).toEqual(expectedDiffSources.sort());

    const markdownSuffixes = {
      text: "text",
      heading: "heading",
      link: "link",
      linkText: "link-text",
      code: "code",
      blockQuote: "block-quote",
      emphasis: "emph",
      strong: "strong",
      horizontalRule: "horizontal-rule",
      listItem: "list-item",
      listEnumeration: "list-enumeration",
      image: "image",
      imageText: "image-text",
      codeBlock: "code-block",
    };
    expect(Object.keys(theme.base.markdown).sort()).toEqual(Object.keys(markdownSuffixes).sort());
    for (const [name, suffix] of Object.entries(markdownSuffixes)) {
      expect(dark.overrides[`markdown-${suffix}`], `markdown.${name}`).toBe(
        resolveToken(theme, `markdown.${name}`),
      );
    }
  });

  test("dark feedback tones map TUI text and background feedback tokens", () => {
    const { dark } = generate();

    expect(dark.overrides).toMatchObject({
      "surface-success-base": "#001a00",
      "surface-success-weak": "#001a00",
      "surface-success-strong": "#1aff1a",
      "surface-warning-base": "#332000",
      "surface-warning-weak": "#332000",
      "surface-warning-strong": "#ffa01a",
      "surface-critical-base": "#1a0000",
      "surface-critical-weak": "#1a0000",
      "surface-critical-strong": "#ff1a1a",
      "surface-info-base": "#001f21",
      "surface-info-weak": "#001f21",
      "surface-info-strong": "#1affff",
      "icon-success-base": "#1aff1a",
      "icon-warning-base": "#ffa01a",
      "icon-critical-base": "#ff1a1a",
      "icon-info-base": "#1affff",
      "border-success-base": "#006600",
      "border-warning-base": "#8c4e00",
      "border-critical-base": "#660000",
      "border-info-base": "#055b60",
    });

    expect(dark.v2Overrides).toMatchObject({
      "v2-state-fg-success": "#1aff1a",
      "v2-state-fg-warning": "#ffa01a",
      "v2-state-fg-danger": "#ff1a1a",
      "v2-state-fg-info": "#1affff",
      "v2-state-bg-success": "#001a00",
      "v2-state-bg-warning": "#332000",
      "v2-state-bg-danger": "#1a0000",
      "v2-state-bg-info": "#001f21",
      "v2-state-border-success": "#006600",
      "v2-state-border-warning": "#8c4e00",
      "v2-state-border-danger": "#660000",
      "v2-state-border-info": "#055b60",
    });

    const mappedSources = new Set(Object.values(DARK_OVERRIDES));
    for (const [category, desktop] of Object.entries({
      error: "critical",
      warning: "warning",
      success: "success",
      info: "info",
    })) {
      expect(mappedSources.has(`text.feedback.${category}.base`), category).toBe(true);
      expect(mappedSources.has(`text.feedback.${category}.muted`), category).toBe(true);
      expect(mappedSources.has(`background.feedback.${category}.base`), category).toBe(true);
      expect(dark.overrides[`icon-${desktop}-base`]).toBe(resolveToken(theme, `text.feedback.${category}.base`));
    }
  });

  test("editing hues in theme.json and re-running the generator changes the dark overrides", () => {
    const { dark } = generateWithEdits((edited) => {
      edited.dark.hue.magenta["300"] = "#123456";
      edited.dark.hue.green["900"] = "#654321";
      edited.dark.hue.cyan["800"] = "#abcdef";
      edited.dark.hue.yellow["300"] = "#fedcba";
    });

    expect(dark.overrides["syntax-keyword"]).toBe("#123456");
    expect(dark.overrides["markdown-emph"]).toBe("#fedcba");
    expect(dark.overrides["syntax-diff-unknown"]).toBe("#fedcba");
    expect(dark.overrides["text-weaker"]).toBe("#abcdef");
    expect(dark.overrides["icon-weak-base"]).toBe("#abcdef");
    expect(dark.v2Overrides["v2-text-text-faint"]).toBe("#abcdef");
    expect(dark.overrides["surface-success-base"]).toBe("#654321");
    expect(dark.v2Overrides["v2-state-bg-success"]).toBe("#654321");
  });

  test("generator fails loudly when a theme token points at a missing hue step", () => {
    expect(() =>
      generateWithEdits((edited) => {
        edited.base.syntax.comment = "$hue.purple.999";
      }),
    ).toThrow(/no hex value/);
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
    const { dark } = generateWithEdits((edited) => {
      edited.dark.hue.magenta["400"] = "#123456";
    });
    expect(dark.palette.primary).toBe("#123456");
  });

  test("the committed desktop-theme.json is in sync with theme.json", () => {
    const committed = JSON.parse(readFileSync(resolve(root, "desktop-theme.json"), "utf8"));
    expect(validate(committed), JSON.stringify(validate.errors)).toBe(true);
    expect(committed).toEqual(generate());
  });
});
