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
import { createI18n, loadI18n, translateTabTitle } from "@/i18n";
import { overlayBrand, rebrandHtml, rebrandManifest } from "../vite-brand";

// Upstream's tests run with the brand off (scripts/dhagents/test-preload.ts): the fork's turn it on for themselves.
beforeAll(() => setBrandSwap(true));
afterAll(() => setBrandSwap(false));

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

test("a page's own tab title names the brand", async () => {
  translateTabTitle(createI18n());
  document.title = "Convite · agentes.chat";
  await new Promise((done) => setTimeout(done)); // the title's observer runs after the change
  expect(document.title).toBe("Convite · DHAgents");
});

test("no help text names the original, in any language", () => {
  for (const code of LOCALE_CODES)
    for (const slug of Object.keys(HELP_PAGES) as HelpSlug[])
      expect([
        code,
        slug,
        JSON.stringify(helpDocument(slug, code)).match(/(?<![\w@./-])agentes\.chat(?![\w/-])/),
      ]).toEqual([code, slug, null]);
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
  const out = mkdtempSync(join(tmpdir(), "dhagents-brand-"));
  writeFileSync(join(out, "og.png"), "upstream's");
  writeFileSync(join(out, "favicon.ico"), "upstream's");
  overlayBrand(at("brand"), out);
  expect(existsSync(join(out, "og.png"))).toBe(false);
  expect(readFileSync(join(out, "favicon.ico"))).toEqual(readFileSync(at("brand", "favicon.ico")));
  rmSync(out, { recursive: true });
});

test("the page before the app loads names only the brand", async () => {
  const html = rebrandHtml(await Bun.file(new URL("../index.html", import.meta.url)).text());
  expect(html.match(/agentes\.chat/g)).toBeNull();
  expect(html).toContain("<title>DHAgents · ");
  expect(html).toContain('content="#f4f1ea"');
  expect(html).toContain('content="#0a0b0a"');
});
