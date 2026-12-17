import { BRAND, rebrand } from "@agenteschat/i18n/brand";
import type { Plugin } from "vite";

/**
 * The desktop app's pages as DHAgents builds them (apps/web/vite-brand.ts does the same for the web app). The cover
 * (cover.html) writes the name in two pieces, "agentes" and a dimmer ".chat", which the word swap can't see: it becomes
 * the brand's name whole. The source files stay as upstream wrote them.
 */
export const rebrandPage = (html: string): string =>
  BRAND.on ? rebrand(html.replace("agentes<span>.chat</span>", BRAND.name)) : html;

export const dhagentsBrand = (): Plugin => ({
  name: "dhagents-brand",
  transformIndexHtml: { order: "pre", handler: rebrandPage },
});
