import { afterAll, beforeAll, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { resources as shared } from "@agenteschat/i18n";
import { rebrand, setBrandSwap } from "@agenteschat/i18n/brand";
import { LOCALE_CODES } from "@agenteschat/i18n/locale";
import { desktopStrings, withDesktopKeys } from "../src/i18n";
import { loadDesktopLocale, loadDesktopStrings } from "../src/i18n/strings";
import { reportText } from "../src/report/report";
import { rebrandPage } from "../vite-brand";

// Upstream's tests run with the brand off (scripts/dhagents/test-preload.ts): the fork's turn it on for themselves.
beforeAll(() => setBrandSwap(true));
afterAll(() => setBrandSwap(false));

const TAURI = join(import.meta.dirname, "../src-tauri");
const config = JSON.parse(readFileSync(join(TAURI, "tauri.dhagents.conf.json"), "utf8"));
const upstream = JSON.parse(readFileSync(join(TAURI, "tauri.conf.json"), "utf8"));

test("the app's own texts say the brand's name, in every language", () => {
  // The desktop's own strings (the shared ones keep upstream's name where they credit it: KEEP_KEYS).
  const all = JSON.stringify(Object.values(withDesktopKeys(shared)).map((locale) => locale.translation?.desktop));
  expect(all).toContain("DHAgents");
  // Nothing left for the swap to change: the name on its own is gone, addresses stay.
  expect(rebrand(all)).toBe(all);
  expect(reportText({} as never, "", "")).toStartWith("DHAgents problem report");
});

test("the cover, the first thing the app shows, says the brand's name: its page and its words", async () => {
  const page = rebrandPage(readFileSync(join(import.meta.dirname, "../cover.html"), "utf8"));
  expect(page).not.toContain("agentes.chat");
  expect(page).not.toContain("agentes<span>");
  expect(page).toContain('aria-label="DHAgents">DHAgents<');
  // As the cover reads them (src/cover/main.ts), and as the stories do.
  for (const words of [(await loadDesktopStrings("pt-BR")).cover, desktopStrings("pt-BR").cover].map((w) =>
    JSON.stringify(w),
  )) {
    expect(words).toContain("DHAgents");
    expect(words).not.toContain("agentes.chat");
  }
});

test("every desktop text the app loads at runtime says the brand's name, in every language", async () => {
  for (const lng of LOCALE_CODES) {
    const all = JSON.stringify(await loadDesktopLocale(lng));
    expect([lng, rebrand(all) === all]).toEqual([lng, true]);
  }
});

test("the brand's build is its own app, and asks upstream for no update", () => {
  expect(config.productName).toBe("DHAgents");
  expect(config.identifier).not.toBe(upstream.identifier);
  expect(config.plugins.updater).toEqual({ pubkey: "", endpoints: [] });
  expect(config.bundle.createUpdaterArtifacts).toBe(false);
});

test("macOS asks for the microphone under the brand's name in every language upstream ships, English included", () => {
  const made = Object.keys(config.bundle.macOS.files).sort();
  const wanted = ["en.lproj", ...readdirSync(join(TAURI, "locales"))].map(
    (dir) => `Resources/${dir}/InfoPlist.strings`,
  );
  expect(made).toEqual(wanted.sort());
});
