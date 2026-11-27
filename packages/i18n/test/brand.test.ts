import { afterAll, beforeAll, expect, test } from "bun:test";
import { BRAND, KEEP_KEYS, rebrand, rebrandTree, setBrandSwap } from "../src/brand";
import { DOCS_SITE, docsUrl } from "../src/docs";
import { en } from "../src/en";
import { STRINGS } from "../src/index";
import { leaves } from "./leaves";

// Upstream's tests run with the brand off (scripts/dhagents/test-preload.ts): the fork's turn it on for themselves.
beforeAll(() => setBrandSwap(true));
afterAll(() => setBrandSwap(false));

// Written apart from rebrand()'s own pattern, so a hole in that one shows here: addresses and paths are taken out,
// and what is left must not name upstream.
const namesUpstream = (text: string) =>
  /agentes\s*\.\s*chat/i.test(text.replace(/(?:[\w.+-]*@|\/|[\w-]+\.)agentes\.chat|agentes\.chat\//g, ""));

test("with the brand off, every text and entry is as upstream wrote it", () => {
  setBrandSwap(false);
  expect(rebrand("O agentes.chat não abriu")).toBe("O agentes.chat não abriu");
  expect(BRAND.name).toBe("agentes.chat");
  expect(BRAND.apps).toBe(true);
  setBrandSwap(true);
  expect(BRAND.name).toBe("DHAgents");
  expect(BRAND.apps).toBe(false);
});

test("the product's name becomes the brand's", () => {
  expect(rebrand("A new version of agentes.chat is out.")).toBe("A new version of DHAgents is out.");
  expect(rebrand("O agentes.chat não abriu")).toBe("O DHAgents não abriu");
  expect(rebrand("agentes.chat's plan")).toBe("DHAgents's plan");
  expect(rebrand("die agentes.chat-App")).toBe("die DHAgents-App");
});

test("addresses and the Portuguese noun stay", () => {
  for (const same of [
    "https://agentes.chat/docs",
    "legal@agentes.chat",
    "app.agentes.chat",
    "Seus agentes trabalham aqui",
  ])
    expect(rebrand(same)).toBe(same);
});

test("no loaded string names the original as the product, in any language", () => {
  for (const [code, strings] of Object.entries(STRINGS)) {
    const named = leaves(rebrandTree(strings, KEEP_KEYS))
      .filter(([key, text]) => !KEEP_KEYS.includes(key) && typeof text === "string" && namesUpstream(text))
      .map(([key]) => key);
    expect([code, named]).toEqual([code, []]);
  }
});

test("the texts that say which entry to pick in an AI app name the one the app lists", () => {
  for (const [code, strings] of Object.entries(STRINGS)) {
    const out = rebrandTree(strings, KEEP_KEYS) as typeof en;
    const texts = [out.apps.dialog.claudeCode.step2, out.apps.consent.error.app_desconhecidoText];
    expect([code, texts.every((text) => text.includes(BRAND.entry) && !text.includes("agentes"))]).toEqual([
      code,
      true,
    ]);
  }
  expect(BRAND.entry).toBe("dhagents");
});

test("the attribution is left as written", () => {
  const out = rebrandTree(en, KEEP_KEYS);
  expect(out.settings.about.basedOn).toBe(en.settings.about.basedOn);
  expect(out.settings.about.copyright).toBe(en.settings.about.copyright);
  expect(out.settings.about.basedOn).toContain("agentes.chat");
});

test("the tree given is not changed", () => {
  const before = JSON.stringify(en);
  rebrandTree(en, KEEP_KEYS);
  expect(JSON.stringify(en)).toBe(before);
});

test("a part with nothing to swap is the same object", () => {
  const tree = { plain: { text: ["No name here"] }, named: { text: "Open agentes.chat" } };
  const out = rebrandTree(tree);
  expect(out.plain).toBe(tree.plain);
  expect(out.named).toEqual({ text: "Open DHAgents" });
});

test("help links lead to the brand's own page; the attribution's link stays upstream's site", () => {
  expect(docsUrl("pt-BR", "install-on-a-server", "backups")).toBe(BRAND.help);
  expect(docsUrl("en")).toBe(BRAND.help);
  expect(DOCS_SITE).toBe("https://agentes.chat");
});
