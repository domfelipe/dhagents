import { afterAll, afterEach, beforeAll, expect, test } from "bun:test";
import { setBrandSwap } from "@agenteschat/i18n/brand";
import { createTestServer, type TestServer } from "./harness";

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
