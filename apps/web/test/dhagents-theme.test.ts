import { expect, test } from "bun:test";
import { rebrandHtml } from "../vite-brand";

const read = (file: string) => Bun.file(new URL(file, import.meta.url)).text();

/** The variables a theme's rule sets in dhagents.css, by name. */
async function theme(name: "light" | "dark"): Promise<Record<string, string>> {
  const vars: Record<string, string> = {};
  for (const [, selector, body] of (await read("../theme/dhagents.css")).matchAll(/([^{}]+)\{([^{}]*)\}/g))
    if (selector?.includes(`[data-theme="${name}"]`))
      for (const [, key, value] of (body ?? "").matchAll(/(--[\w-]+):\s*([^;]+);/g))
        if (key && value) vars[key] = value;
  return vars;
}

/** WCAG 2 relative luminance of a #rrggbb colour. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (light + 0.05) / (dark + 0.05);
};

const TEXT = ["--ink", "--ink2", "--muted", "--faint", "--agent", "--info"];
const GROUNDS = ["--bg", "--raised", "--sunken"];
const PAIRS = [
  ...TEXT.flatMap((text) => GROUNDS.map((ground) => [text, ground] as const)),
  ["--on-agent", "--agent"],
  ["--on-action", "--action"],
  ["--on-warn", "--warn"],
] as const;

for (const name of ["light", "dark"] as const)
  test(`${name}: every text colour reads on every ground it sits on (WCAG AA, 4.5:1)`, async () => {
    const vars = await theme(name);
    expect(Object.keys(vars).length).toBeGreaterThan(15);
    const low = PAIRS.filter(([text, ground]) => vars[text] && vars[ground])
      .map(([text, ground]) => [text, ground, contrast(vars[text] as string, vars[ground] as string)] as const)
      .filter(([, , ratio]) => ratio < 4.5);
    expect(low).toEqual([]);
  });

test("the dark theme is the brand's own ink, paper and acid", async () => {
  const dark = await theme("dark");
  expect([dark["--bg"], dark["--ink"], dark["--agent"]]).toEqual(["#0a0b0a", "#f4f1ea", "#c8ff3d"]);
});

test("the page is the theme's colour before the app's styles load", async () => {
  const [light, dark] = [await theme("light"), await theme("dark")];
  const html = rebrandHtml(await read("../index.html"));
  expect(html).toContain(`html { background: ${light["--side"]}; }`);
  expect(html).toContain(`html[data-theme="dark"] { background: ${dark["--side"]}; }`);
  expect(html).toContain(`place-items: center; background: ${dark["--bg"]};`);
});

test("the fonts the theme names are files of the app, each with its license", async () => {
  const css = await read("../theme/dhagents.css");
  const files = [...css.matchAll(/url\("\.\/(fonts\/dhagents\/[^"]+)"\)/g)].map(([, file]) => file as string);
  expect(files.length).toBe(4);
  for (const file of [...files, "fonts/dhagents/OFL-spacegrotesk.txt", "fonts/dhagents/OFL-instrumentserif.txt"])
    expect([file, await Bun.file(new URL(`../theme/${file}`, import.meta.url)).exists()]).toEqual([file, true]);
  expect(css).not.toMatch(/https?:\/\//);
});
