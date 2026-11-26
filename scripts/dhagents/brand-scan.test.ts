import { expect, test } from "bun:test";
import { resolve } from "node:path";
import ALLOW from "./brand-allow.json";
import { scanBrand } from "./brand-scan";

const ROOT = resolve(import.meta.dir, "../..");
const matches = (glob: string, path: string) => new Bun.Glob(glob).match(path);

test("every file that names the original is classified", () => {
  const unclassified = scanBrand(ROOT).filter((hit) => !ALLOW.some((rule) => matches(rule.glob, hit.path)));
  expect(unclassified.map((hit) => hit.path)).toEqual([]);
});

test("no rule is left without a file", () => {
  const paths = scanBrand(ROOT).map((hit) => hit.path);
  expect(ALLOW.filter((rule) => !paths.some((path) => matches(rule.glob, path))).map((rule) => rule.glob)).toEqual([]);
});
