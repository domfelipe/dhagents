import { afterAll, beforeAll, expect, test } from "bun:test";
import { setBrandSwap } from "@agenteschat/i18n/brand";
import { renderToStaticMarkup } from "react-dom/server";
import { BODY_CUT, BODY_RADIUS, bodyPath, setBodyShape } from "../src/agent/engine.js";
import { BODY_SHAPE, MARK_PATH, WORDMARK } from "../src/brand/dhagents";
import { Avatar } from "../src/components/Avatar";
import { Logo, LogoMark } from "../src/components/Logo";

// Upstream's tests run with the brand off (scripts/dhagents/test-preload.ts): the fork's turn it on for themselves.
const upstream = [BODY_RADIUS, BODY_CUT] as const;
beforeAll(() => setBrandSwap(true));
afterAll(() => {
  setBrandSwap(false);
  setBodyShape(...upstream);
});

test("the logo is the brand's name beside its mark, in both variants", () => {
  for (const variant of ["main", "expanded"] as const) {
    const html = renderToStaticMarkup(<Logo variant={variant} />);
    expect(html).toContain(`aria-label="${WORDMARK}"`);
    expect(html).toContain(`>${WORDMARK}</span>`);
    expect(html).not.toContain("agentes");
  }
});

test("the mark is one path, with none of upstream's symbol in it", () => {
  const html = renderToStaticMarkup(<LogoMark label="DHAgents" />);
  expect(html.match(/<path /g)?.length).toBe(1);
  expect(html).toContain(`d="${MARK_PATH}"`);
  expect(html).not.toContain("<image");
  expect(html).not.toContain("ac-logo__eyes");
});

test("the product's own avatar is read out under the brand's name", () => {
  expect(renderToStaticMarkup(<Avatar kind="agent" name="agentes.chat" labelled />)).toContain('aria-label="DHAgents"');
  expect(renderToStaticMarkup(<Avatar kind="agent" name="Lodi" labelled />)).toContain('aria-label="Lodi"');
});

test("under the brand an agent's body has the same small corner all round", async () => {
  expect(bodyPath(0, 0, 100)).toContain("A29 29"); // upstream's, until an entry point loads the brand's shape
  setBodyShape(BODY_SHAPE.radius, BODY_SHAPE.cut);
  const corners = [...bodyPath(0, 0, 100).matchAll(/A([\d.]+) /g)].map(([, r]) => Number(r));
  expect(corners).toEqual([8, 8, 8, 8]);
});
