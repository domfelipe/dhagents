/**
 * The name this fork ships under. Upstream's strings name the original product thousands of times, in
 * every language: rather than edit them, the name is swapped where text leaves the app (the web's strings,
 * the help, the emails, the agents' instructions), so a merge from upstream stays clean.
 */
export const BRAND = {
  name: "DHAgents",
  maker: "DomHubs",
  site: "https://domhubs.com.br",
  source: "https://github.com/domfelipe/dhagents",
  help: "https://domhubs.com.br",
  /** No phone or desktop app carries this brand: the entry points to them stay hidden. */
  apps: false,
} as const;

/** The attribution AGPL-3.0 section 7(b) asks for (NOTICE): never rewritten. */
export const KEEP_KEYS: readonly string[] = ["settings.about.basedOn", "settings.about.copyright"];

/** The product's name on its own: not inside an address, an email, a host or a path. */
const NAME = /(?<![\w@./-])agentes\.chat(?![\w/-])/g;

export const rebrand = (text: string): string => text.replace(NAME, BRAND.name);

/** A copy of a tree of strings with the name swapped in every text, but for the dotted keys in `keep`. */
export function rebrandTree<T>(tree: T, keep: readonly string[] = []): T {
  const walk = (node: unknown, path: string): unknown => {
    if (keep.includes(path)) return node;
    if (typeof node === "string") return rebrand(node);
    if (node === null || typeof node !== "object") return node;
    const under = (key: string | number) => (path ? `${path}.${key}` : `${key}`);
    if (Array.isArray(node)) return node.map((item, i) => walk(item, under(i)));
    return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, walk(value, under(key))]));
  };
  return walk(tree, "") as T;
}
