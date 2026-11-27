import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from "bun:test";
import { eq, schema } from "@agenteschat/db";
import { setBrandSwap } from "@agenteschat/i18n/brand";
import { LOCALE_CODES } from "@agenteschat/i18n/locale";
import {
  buildRunContext,
  defaultEmailFrom,
  type EmailTemplate,
  emailArtAt,
  postPersonMessage,
  renderEmail,
} from "../src";
import { EMAIL_SAMPLES } from "./email-samples";
import { type Fixture, setup } from "./fixtures";

// Upstream's tests run with the brand off (scripts/dhagents/test-preload.ts): the fork's turn it on for themselves.
beforeAll(() => setBrandSwap(true));
afterAll(() => setBrandSwap(false));

// Written apart from rebrand()'s own pattern, so a hole in that one shows here: addresses and paths are taken out,
// and what is left must not name upstream.
const namesUpstream = (text: string) =>
  /agentes\s*\.\s*chat/i.test(text.replace(/(?:[\w.+-]*@|\/|[\w-]+\.)agentes\.chat|agentes\.chat\//g, ""));

let f: Fixture;
beforeEach(async () => {
  f = await setup();
});
afterEach(() => f.close());

test("no email names the original, in any language", () => {
  for (const [id, sample] of Object.entries(EMAIL_SAMPLES))
    for (const locale of LOCALE_CODES) {
      const email = renderEmail({ ...sample, locale } as EmailTemplate, emailArtAt("https://chat.acme.com"));
      const named = [email.subject, email.preheader, email.text, email.html].map(namesUpstream);
      expect([id, locale, ...named]).toEqual([id, locale, false, false, false, false]);
    }
});

test("an email with no EMAIL_FROM comes from the brand", () => {
  expect(defaultEmailFrom("https://chat.acme.com")).toBe("DHAgents <ping@chat.acme.com>");
});

test("an agent is told it works on the brand, whichever brain reads its instructions", async () => {
  const trigger = await postPersonMessage({ db: f.db, pubsub: f.pubsub }, f.owner.id, f.org.id, f.general.id, {
    body: "@dev oi",
  });
  const [run] = await f.db.select().from(schema.agentRuns).where(eq(schema.agentRuns.triggerMessageId, trigger.id));
  if (!run) throw new Error("no run");
  const { system } = await buildRunContext(f.db, run, f.agent, { maxMessages: 10, toolsAvailable: true });
  const text = system.map((block) => block.text).join("\n");
  expect(text).toContain('You work in "Acme" on DHAgents');
  expect(text).not.toContain("agentes.chat");
});
