import { expect, test } from "bun:test";
import { KEEP_KEYS, rebrand, rebrandTree } from "../src/brand";
import { en } from "../src/en";
import { STRINGS } from "../src/index";
import { leaves } from "./leaves";

test("the product's name becomes the brand's", () => {
  expect(rebrand("A new version of agentes.chat is out.")).toBe("A new version of DHAgents is out.");
  expect(rebrand("O agentes.chat não abriu")).toBe("O DHAgents não abriu");
  expect(rebrand("agentes.chat's plan")).toBe("DHAgents's plan");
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
  const NAME = /(?<![\w@./-])agentes\s*\.\s*chat(?![\w/-])/i;
  for (const [code, strings] of Object.entries(STRINGS)) {
    const named = leaves(rebrandTree(strings, KEEP_KEYS))
      .filter(([key, text]) => !KEEP_KEYS.includes(key) && typeof text === "string" && NAME.test(text))
      .map(([key]) => key);
    expect([code, named]).toEqual([code, []]);
  }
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
