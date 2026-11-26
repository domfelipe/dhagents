/**
 * Which files name the original product. DHAgents swaps that name where text leaves the app instead of
 * editing every string, so each such file is classified in brand-allow.json: a merge from upstream that
 * brings a new one fails brand-scan.test.ts until someone reads it and says what it is.
 *
 * Run it (`bun scripts/dhagents/brand-scan.ts`) to write docs/dhagents/inventory.md again.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Hit = { path: string; lines: number[] };

export type Rule = {
  glob: string;
  class: "interno" | "fora-da-v1" | "atribuicao" | "borda" | "editado" | "ambiente";
  /** For `borda`: the place where the name is swapped on its way out. */
  edge?: string;
  /** For `editado`: the task of the phase 1 plan that changes the file. */
  task?: number;
  note?: string;
};

/** The product, its domain, its repository and its company. Not the `@agenteschat/` package scope, which stays. */
const NAMES = /agentes[.-]chat|(?<!@)agenteschat/i;
const SCRIPT = /\.[cm]?[jt]sx?$/;
// ponytail: a comment is a line that starts like one, so a template-literal line starting with `*` is
// missed. Parse the file if that ever hides a string someone reads.
const COMMENT = /^\s*(\/\/|\/\*|\*|\{\/\*)/;

/** The files of the working tree (tracked or new, never ignored) with the lines that name the original, comments aside. */
export function scanBrand(root: string): Hit[] {
  const listed = Bun.spawnSync(["git", "ls-files", "-co", "--exclude-standard"], { cwd: root });
  const hits: Hit[] = [];
  for (const path of listed.stdout.toString().split("\n").filter(Boolean)) {
    let text: string;
    try {
      text = readFileSync(join(root, path), "utf8");
    } catch {
      continue; // deleted in the working tree, or a directory git lists as one entry
    }
    if (!NAMES.test(text)) continue;
    const script = SCRIPT.test(path);
    const lines = text
      .split("\n")
      .flatMap((line, i) => (NAMES.test(line) && !(script && COMMENT.test(line)) ? [i + 1] : []));
    if (lines.length) hits.push({ path, lines });
  }
  return hits;
}

const MEANING: Record<Rule["class"], string> = {
  editado: "Read by the client and changed in the fork, by the task named.",
  borda: "Read by the client, left as upstream wrote it: the name is swapped at the edge named, on its way out.",
  ambiente: "Defaults a DHAgents install overrides in its environment file.",
  atribuicao: "Names the original on purpose (licence, notice, trademarks). Never changed.",
  interno: "Not read by the client: identifiers, protocol names, key derivation, API reference, text for agents.",
  "fora-da-v1": "Not part of what DHAgents ships in its first version.",
};

if (import.meta.main) {
  const root = join(import.meta.dir, "../..");
  const rules: Rule[] = await Bun.file(join(import.meta.dir, "brand-allow.json")).json();
  // Rules go from the widest to the narrowest: the last one that matches says what the file is.
  const ruleOf = (path: string) => rules.findLast((rule) => new Bun.Glob(rule.glob).match(path));
  const byRule = new Map<Rule, Hit[]>();
  for (const hit of scanBrand(root)) {
    const rule = ruleOf(hit.path);
    if (!rule) throw new Error(`${hit.path} names the original and no rule in brand-allow.json classifies it`);
    byRule.set(rule, [...(byRule.get(rule) ?? []), hit]);
  }
  const out = [
    "# Brand inventory",
    "",
    "Every file that names the original product, and what DHAgents does about it. Written by",
    "`bun scripts/dhagents/brand-scan.ts` from `scripts/dhagents/brand-allow.json`: change the rules and run it",
    "again, never edit this file. `bun test scripts/dhagents` fails while a file that names the original has no rule.",
    "",
    "A clone that merges from upstream needs `git config merge.ours.driver true` once, so the files",
    "`.gitattributes` marks `merge=ours` (the README and the brand images) keep the DHAgents side.",
  ];
  for (const name of Object.keys(MEANING) as Rule["class"][]) {
    const mine = [...byRule].filter(([rule]) => rule.class === name);
    if (!mine.length) continue;
    out.push("", `## ${name}`, "", MEANING[name], "");
    if (name === "editado") {
      out.push("| Where | Task | Note |", "| --- | --- | --- |");
      for (const [rule, hits] of mine)
        for (const hit of hits)
          for (const line of hit.lines)
            out.push(`| \`${hit.path}:${line}\` | ${rule.task ?? ""} | ${rule.note ?? ""} |`);
    } else {
      out.push("| Rule | Files | Lines | Note |", "| --- | --- | --- | --- |");
      for (const [rule, hits] of mine) {
        const lines = hits.reduce((sum, hit) => sum + hit.lines.length, 0);
        out.push(
          `| \`${rule.glob}\` | ${hits.length} | ${lines} | ${[rule.edge && `edge: ${rule.edge}`, rule.note].filter(Boolean).join(". ")} |`,
        );
      }
    }
  }
  await Bun.write(join(root, "docs/dhagents/inventory.md"), `${out.join("\n")}\n`);
}
