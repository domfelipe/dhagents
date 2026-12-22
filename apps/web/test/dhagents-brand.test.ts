import { afterAll, beforeAll, expect, test } from "bun:test";
import { setupDom } from "@agenteschat/ui/testing/dom";

setupDom();

import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { setBrandSwap } from "@agenteschat/i18n/brand";
import { HELP_PAGES, type HelpSlug, helpDocument } from "@agenteschat/i18n/help";
import { LOCALE_CODES } from "@agenteschat/i18n/locale";
import { createI18n, loadI18n, loadLocale, translateTabTitle } from "@/i18n";
import { overlayBrand, rebrandCopies, rebrandHtml, rebrandManifest } from "../vite-brand";

// Upstream's tests run with the brand off (scripts/dhagents/test-preload.ts): the fork's turn it on for themselves.
beforeAll(() => setBrandSwap(true));
afterAll(() => setBrandSwap(false));

// Written apart from rebrand()'s own pattern, so a hole in that one shows here: addresses and paths are taken out,
// and what is left must not name upstream.
const namesUpstream = (text: string) =>
  /agentes\s*\.\s*chat/i.test(text.replace(/(?:[\w.+-]*@|\/|[\w-]+\.)agentes\.chat|agentes\.chat\//g, ""));

test("the installed web app carries the brand's name, and its bar is the light page's", async () => {
  const read = (file: string) => Bun.file(new URL(file, import.meta.url)).text();
  const manifest = JSON.parse(rebrandManifest(await read("../public/manifest.webmanifest")));
  expect([manifest.name, manifest.short_name]).toEqual(["DHAgents", "DHAgents"]);
  expect(rebrandHtml(await read("../index.html"))).toContain(
    `<meta name="theme-color" content="${manifest.theme_color}" media="(prefers-color-scheme: light)" />`,
  );
  expect(manifest.icons.length).toBeGreaterThan(0);
});

test("the app's own strings carry the brand, the attribution stays", async () => {
  const i18n = await loadI18n("pt-BR");
  expect(i18n.t("app.tabTitle").startsWith("DHAgents · ")).toBe(true);
  expect(i18n.t("settings.about.basedOn")).toContain("agentes.chat");
});

test("a language picked later carries the brand too", async () => {
  const i18n = await loadI18n("pt-BR");
  await loadLocale("de", i18n);
  const de = i18n.getFixedT("de");
  expect(de("app.tabTitle").startsWith("DHAgents · ")).toBe(true);
  expect(de("settings.about.basedOn")).toContain("agentes.chat");
});

test("a page's own tab title names the brand", async () => {
  translateTabTitle(createI18n());
  document.title = "Convite · agentes.chat";
  await new Promise((done) => setTimeout(done)); // the title's observer runs after the change
  expect(document.title).toBe("Convite · DHAgents");
});

test("no help text names the original, in any language", () => {
  for (const code of LOCALE_CODES)
    for (const slug of Object.keys(HELP_PAGES) as HelpSlug[])
      expect([code, slug, namesUpstream(JSON.stringify(helpDocument(slug, code)))]).toEqual([code, slug, false]);
});

test("the brand's pictures take the place of upstream's, name for name and size for size, and no share image is left", () => {
  const at = (dir: string, name = "") => fileURLToPath(new URL(`../${dir}/${name}`, import.meta.url));
  const names = readdirSync(at("brand"), { recursive: true }).map(String);
  const pictures = names.filter((name) => /\.(png|ico|svg)$/.test(name));
  expect(pictures).toContain("favicon.ico");
  // A PNG's width and height are the eight bytes after its header's sixteen.
  const size = (file: string) => readFileSync(file).subarray(16, 24).toString("hex");
  for (const name of pictures) {
    expect([name, existsSync(at("public", name))]).toEqual([name, true]);
    if (name.endsWith(".png")) expect([name, size(at("brand", name))]).toEqual([name, size(at("public", name))]);
  }
  // Upstream's pictures the brand does not replace: other products' marks, a photo, and email drawings with no
  // symbol of upstream's. Any other picture upstream adds needs the brand's own (scripts/dhagents/icons.mjs).
  const LEFT = /^(brands|connectors|onboarding)\/|^email\/(computer|phone|phone-off|shield)\.png$|^og\.png$/;
  const uncovered = readdirSync(at("public"), { recursive: true })
    .map(String)
    .filter((name) => /\.(png|ico|svg|jpg|webp|gif)$/.test(name) && !LEFT.test(name) && !pictures.includes(name));
  expect(uncovered).toEqual([]);
  const out = mkdtempSync(join(tmpdir(), "dhagents-brand-"));
  writeFileSync(join(out, "og.png"), "upstream's");
  writeFileSync(join(out, "favicon.ico"), "upstream's");
  overlayBrand(at("brand"), out);
  expect(existsSync(join(out, "og.png"))).toBe(false);
  expect(readFileSync(join(out, "favicon.ico"))).toEqual(readFileSync(at("brand", "favicon.ico")));
  rmSync(out, { recursive: true });
});

test("every page the build copies from public/ is branded, one upstream adds later too", () => {
  const out = mkdtempSync(join(tmpdir(), "dhagents-brand-"));
  writeFileSync(join(out, "new-page.html"), "<title>agentes.chat</title>");
  writeFileSync(join(out, "sw.js"), 'const title = "agentes.chat";');
  rebrandCopies(out);
  expect(readFileSync(join(out, "new-page.html"), "utf8")).toBe("<title>DHAgents</title>");
  expect(readFileSync(join(out, "sw.js"), "utf8")).toBe('const title = "DHAgents";');
  rmSync(out, { recursive: true });
});

test("a bundler keeps the import that gives the agents the brand's body", () => {
  // The import has no name to use, so a bundler drops it unless packages/ui says the module has an effect: the built
  // app would then draw upstream's body, with every test of the source passing. The desktop's cover is the smallest
  // page that has it. A process of its own: Bun.build finds no workspace package inside `bun test`.
  const cover = fileURLToPath(new URL("../../desktop/src/cover/main.ts", import.meta.url));
  const out = mkdtempSync(join(tmpdir(), "dhagents-bundle-"));
  const built = Bun.spawnSync([process.execPath, "build", cover, "--target=browser", "--outdir", out]);
  expect(built.stderr.toString()).not.toContain("error:");
  const script = readFileSync(join(out, "main.js"), "utf8");
  rmSync(out, { recursive: true });
  expect(script).toContain("setBodyShape(BODY_SHAPE.radius, BODY_SHAPE.cut)");
});

test("the page before the app loads names only the brand", async () => {
  const html = rebrandHtml(await Bun.file(new URL("../index.html", import.meta.url)).text());
  expect(html.match(/agentes\.chat/g)).toBeNull();
  expect(html).toContain("<title>DHAgents · ");
  expect(html).toContain('content="#f4f1ea"');
  expect(html).toContain('content="#0a0b0a"');
});
