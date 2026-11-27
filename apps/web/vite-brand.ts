import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { rebrand } from "@agenteschat/i18n/brand";
import type { Plugin } from "vite";

/** The colours behind the browser's bars: the brand's paper in a light window, its ink in a dark one. */
const LIGHT_BAR = "#f4f1ea";
const DARK_BAR = "#0a0b0a";
/** What the page shows before the app's styles load: the sidebar's colour in each theme (dhagents.css `--side`; a test keeps them equal). */
const LIGHT_SIDE = "#ece7db";

/**
 * A page of the app as DHAgents serves it: the brand's name, its colours behind the browser's bars and on the page
 * before the app's styles load (the boot screen too), and no share
 * image (upstream's lives on its own site). The source files stay as upstream wrote them.
 */
export function rebrandHtml(html: string): string {
  return rebrand(html)
    .replace(/^.*<meta (?:property|name)="(?:og|twitter):image[^>]*>\s*\n/gm, "")
    .replace(/(<meta name="theme-color" content=")[^"]*("[^>]*light)/, `$1${LIGHT_BAR}$2`)
    .replace(/(<meta name="theme-color" content=")[^"]*("[^>]*dark)/, `$1${DARK_BAR}$2`)
    .replace(/(html \{ background: )[^;]*/, `$1${LIGHT_SIDE}`)
    .replace(/(html\[data-theme="dark"\] \{ background: )[^;]*/, `$1${DARK_BAR}`)
    .replace(/(\.boot \{[^}]*background: )[^;]*/, `$1${DARK_BAR}`);
}

/** The installed web app's manifest: the brand's name, the light page's bar colour (as upstream keeps it) and its ink behind the splash. */
export function rebrandManifest(json: string): string {
  return `${JSON.stringify({ ...JSON.parse(rebrand(json)), theme_color: LIGHT_BAR, background_color: DARK_BAR }, null, 2)}\n`;
}

/**
 * DHAgents' pictures over upstream's in a finished build: brand/ mirrors public/ (scripts/dhagents/icons.mjs makes
 * it), so public/ itself stays as upstream drew it. The share image goes: no page of the brand's names one.
 */
export function overlayBrand(brandDir: string, outDir: string): void {
  cpSync(brandDir, outDir, { recursive: true });
  rmSync(resolve(outDir, "og.png"), { force: true });
}

/**
 * The files Vite copies from public/ as they are name the product too: every page at the build's root and the service
 * worker are branded in place, so a page upstream adds later is covered without a list to keep.
 */
export function rebrandCopies(outDir: string): void {
  for (const name of readdirSync(outDir))
    if (name.endsWith(".html") || name === "sw.js") {
      const file = resolve(outDir, name);
      writeFileSync(file, rebrand(readFileSync(file, "utf8")));
    }
}

export function dhagentsBrand(): Plugin {
  let outDir = "dist";
  let brandDir = "brand";
  const rewrite = (name: string, change: (text: string) => string) => {
    const file = resolve(outDir, name);
    if (existsSync(file)) writeFileSync(file, change(readFileSync(file, "utf8")));
  };
  return {
    name: "dhagents-brand",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
      brandDir = resolve(config.root, "brand");
    },
    transformIndexHtml: { order: "pre", handler: rebrandHtml },
    closeBundle() {
      rebrandCopies(outDir);
      rewrite("manifest.webmanifest", rebrandManifest);
      overlayBrand(brandDir, outDir);
    },
  };
}
