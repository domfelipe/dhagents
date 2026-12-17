import { afterAll, afterEach, beforeAll, expect, test } from "bun:test";
import { setupDom } from "@agenteschat/ui/testing/dom";

setupDom();

import type { AuthConfig } from "@agenteschat/client";
import { setBrandSwap } from "@agenteschat/i18n/brand";
import { cleanup } from "@testing-library/react";
import { phoneStores } from "@/lib/phone-apps";
import { SETTINGS_SECTIONS } from "@/pages/settings-sections";
import { createFakeApi, ORG_ID, seedState } from "./fake-api";
import { renderApp, screen, settle } from "./render";

// Upstream's tests run with the brand off (scripts/dhagents/test-preload.ts): the fork's turn it on for themselves.
// DHAgents has no phone or desktop app and no cloud of its own: nothing on the page leads to upstream's.
beforeAll(() => setBrandSwap(true));
afterAll(() => setBrandSwap(false));
afterEach(() => cleanup());

const open = async (path: string, state = seedState({ authConfig: { cloud: false } })) => {
  await renderApp(path, { api: createFakeApi(state) });
  await settle(6);
};

test("the settings have no page for upstream's apps and none for devices, by link or by address", () => {
  const org = seedState().me?.organizations[0];
  const allowed = (id: string) =>
    SETTINGS_SECTIONS.find((s) => s.id === id)?.allowed(org as never, { cloud: false } as AuthConfig);
  expect([allowed("download"), allowed("devices")]).toEqual([false, false]);
  expect(allowed("about")).toBe(true);
});

/** Which of `titles` the settings rows at `path` show, upstream's way (the brand off) and then the brand's. */
const rows = async (path: string, titles: string[]) => {
  const seen: boolean[][] = [];
  for (const on of [false, true]) {
    setBrandSwap(on);
    await open(path);
    const shown = [...document.querySelectorAll(".ac-setrow__title")].map((row) => row.textContent);
    seen.push(titles.map((title) => shown.includes(title)));
    cleanup();
  }
  setBrandSwap(true);
  return seen;
};

test("Sua conta offers no other device to open on (upstream's phone and desktop apps)", async () => {
  expect(await rows(`/org/${ORG_ID}/settings/account`, ["Abrir em outro dispositivo"])).toEqual([[true], [false]]);
  expect(screen().queryByText("Ícone do app")).toBeNull();
});

test("the notifications name no phone app and no Mac app", async () => {
  expect(await rows(`/org/${ORG_ID}/settings/notifications`, ["Celular", "App do Mac"])).toEqual([
    [true, true],
    [false, false],
  ]);
});

test("no store of upstream's phone app is offered, on any server", () => {
  expect(phoneStores(false)).toEqual([]);
  expect(phoneStores(true)).toEqual([]);
});

test("signing in offers no other server: no way to upstream's cloud", async () => {
  // A server of one's own, as every DHAgents install is (the fake one is upstream's Cloud unless told).
  const own = () => ({ ...seedState({ me: null }), instance: { cloud: false } });
  const change = () => screen().queryByRole("button", { name: "Trocar de servidor" }) !== null;
  setBrandSwap(false);
  await open("/login", own());
  expect(change()).toBe(true);
  cleanup();
  setBrandSwap(true);
  await open("/login", own());
  expect(document.querySelector(".auth__place")).toBeTruthy();
  expect(change()).toBe(false);
});
