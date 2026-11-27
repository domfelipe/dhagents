import { afterAll, afterEach, beforeAll, expect, test } from "bun:test";
import { setupDom } from "@agenteschat/ui/testing/dom";

setupDom();

import { PUBLIC_SOURCE_URL } from "@agenteschat/client/lib/about";
import { BRAND, brandSource, setBrandSwap } from "@agenteschat/i18n/brand";
import { cleanup } from "@testing-library/react";
import { createFakeApi, ORG_ID, seedState } from "./fake-api";
import { renderApp, screen, settle } from "./render";

// Upstream's tests run with the brand off (scripts/dhagents/test-preload.ts): the fork's turn it on for themselves.
beforeAll(() => setBrandSwap(true));
afterAll(() => setBrandSwap(false));
afterEach(() => cleanup());

const about = async (instance: { version: string; sourceUrl: string }) => {
  const state = seedState();
  state.instance = instance;
  await renderApp(`/org/${ORG_ID}/settings/about`, { api: createFakeApi(state) });
  await settle(6);
};

test("Sobre keeps the license's notices under the brand: who it is based on, the version, this server's source", async () => {
  const sourceUrl = "https://github.com/domfelipe/dhagents/tree/dh-v0.1.0";
  await about({ version: "dh-v0.1.0", sourceUrl });
  const site = screen().getByRole("link", { name: "agentes.chat" });
  expect(site.closest("h2")?.textContent).toBe("Baseado no agentes.chat da AGENTESCHAT, LLC");
  expect(site.getAttribute("href")).toBe("https://agentes.chat");
  expect(screen().getByText("dh-v0.1.0")).toBeTruthy();
  expect(document.querySelector(`a[href="${sourceUrl}"]`)).toBeTruthy();
  expect(screen().getByRole("link", { name: "GNU Affero General Public License v3" })).toBeTruthy();
});

test("the source nobody set is the brand's own repository, never upstream's", async () => {
  expect(brandSource(PUBLIC_SOURCE_URL)).toBe("https://github.com/domfelipe/dhagents");
  expect(brandSource("https://git.example.com/fork")).toBe("https://git.example.com/fork");
  // A server that sends upstream's default (one built before this edge): the page still links the brand's.
  await about({ version: "dh-v0.1.0", sourceUrl: PUBLIC_SOURCE_URL });
  expect(document.querySelector(`a[href="${BRAND.source}"]`)).toBeTruthy();
  expect(document.querySelector(`a[href="${PUBLIC_SOURCE_URL}"]`)).toBeNull();
});
