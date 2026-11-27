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

test("Sua conta offers neither the phone app nor the app's icon", async () => {
  await open(`/org/${ORG_ID}/settings/account`);
  expect(document.getElementById("account-language") ?? document.querySelector(".settings-row")).toBeTruthy();
  for (const id of ["account-phone", "account-app-icon"]) expect([id, document.getElementById(id)]).toEqual([id, null]);
  expect(screen().queryByText("Abrir no celular")).toBeNull();
  expect(screen().queryByText("Ícone do app")).toBeNull();
});

test("the notifications name no phone app and no Mac app", async () => {
  await open(`/org/${ORG_ID}/settings/notifications`);
  expect(document.querySelector(".settings-row")).toBeTruthy();
  for (const id of ["notice-phone", "notice-mac"]) expect([id, document.getElementById(id)]).toEqual([id, null]);
  expect(screen().queryByText("App do Mac")).toBeNull();
});

test("no store of upstream's phone app is offered, on any server", () => {
  expect(phoneStores(false)).toEqual([]);
  expect(phoneStores(true)).toEqual([]);
});

test("signing in offers no other server: no way to upstream's cloud", async () => {
  await open("/login", seedState({ me: null }));
  expect(document.querySelector(".auth__place")).toBeTruthy();
  expect(screen().queryByRole("button", { name: "Trocar de servidor" })).toBeNull();
});
