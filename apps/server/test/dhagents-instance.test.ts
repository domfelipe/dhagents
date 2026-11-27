import { afterAll, afterEach, beforeAll, expect, test } from "bun:test";
import { setBrandSwap } from "@agenteschat/i18n/brand";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { connectApp } from "./ai-apps";
import { browser, createTestServer, ORIGIN, seedOrg, signUp, type TestServer } from "./harness";

// Upstream's tests run with the brand off (scripts/dhagents/test-preload.ts): the fork's turn it on for themselves.
beforeAll(() => setBrandSwap(true));
afterAll(() => setBrandSwap(false));

let t: TestServer;
afterEach(async () => {
  const current = t;
  t = undefined as unknown as TestServer;
  await current?.close();
});

test("a server that sets no SOURCE_URL offers the brand's source, and one that sets it offers that (AGPL-3.0 section 13)", async () => {
  t = await createTestServer();
  expect(await (await t.app.request("/api/instance")).json()).toMatchObject({
    sourceUrl: "https://github.com/domfelipe/dhagents",
  });
  await t.close();
  t = undefined as unknown as TestServer;
  t = await createTestServer({ env: { SOURCE_URL: "https://github.com/domfelipe/dhagents/tree/dh-v0.1.0" } });
  expect(await (await t.app.request("/api/instance")).json()).toMatchObject({
    sourceUrl: "https://github.com/domfelipe/dhagents/tree/dh-v0.1.0",
  });
});

test("the page a broken link opens carries the brand's mark and name, not upstream's", async () => {
  const { errorPageHtml } = await import("../src/http/error-page");
  const { MARK_PATH } = await import("@agenteschat/ui/brand/dhagents");
  const html = errorPageHtml({ cause: "link", locale: "en", action: "/" });
  expect(html).toContain(`aria-label="DHAgents"`);
  expect(html).toContain(MARK_PATH);
  expect(html).not.toContain(">agentes<");
  expect(html).not.toContain(`aria-label="agentes"`);
});

test("an install reports nothing to upstream's services unless its environment asks for it", async () => {
  const { brandEnv } = await import("../src/brand-env");
  const { loadConfig } = await import("@agenteschat/config");
  const base = { DATABASE_URL: "postgres://u:p@localhost:5432/db", AGENTES_SECRET: "x".repeat(48) };
  const env: Record<string, string | undefined> = { ...base };
  brandEnv(env);
  expect(loadConfig(env)).toMatchObject({
    TELEMETRY: "off",
    PROBLEM_REPORT_URL: "off",
    FEEDBACK_RELAY: false,
    PUSH_SENDER: "off",
  });
  const asked: Record<string, string | undefined> = { ...base, TELEMETRY: "on", PUSH_SENDER: "direct" };
  brandEnv(asked);
  expect(loadConfig(asked)).toMatchObject({ TELEMETRY: "on", PUSH_SENDER: "direct", FEEDBACK_RELAY: false });
  setBrandSwap(false);
  const upstream: Record<string, string | undefined> = { ...base };
  brandEnv(upstream);
  setBrandSwap(true);
  expect(upstream).toEqual(base);
});

test("an AI app that connects reaches the brand: its name, its title and what its model is told", async () => {
  t = await createTestServer();
  expect(await (await t.app.request("/.well-known/oauth-protected-resource")).json()).toMatchObject({
    resource_name: "DHAgents",
  });
  const b = browser(t);
  await signUp(b, "owner@example.com");
  const { orgId } = await seedOrg(b);
  const app = await connectApp(t, b, orgId);
  const transport = new StreamableHTTPClientTransport(new URL(`${ORIGIN}/mcp`), {
    requestInit: { headers: { authorization: `Bearer ${app.access}` } },
    fetch: async (input, init) => t.app.request(String(input), init as RequestInit),
  });
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(transport);
  expect(client.getServerVersion()).toMatchObject({ name: "dhagents", title: "DHAgents" });
  expect(client.getInstructions()).toContain("DHAgents is a workspace");
  expect(client.getInstructions()).not.toContain("agentes.chat");
});
