/**
 * The name this fork ships under. Upstream's strings name the original product thousands of times, in
 * every language: rather than edit them, the name is swapped where text leaves the app (the web's strings,
 * the help, the emails, the agents' instructions), so a merge from upstream stays clean.
 */
const UPSTREAM_NAME = "agentes.chat";
let swap = true;

/**
 * Upstream's own tests read every text as upstream wrote it: they run with the brand off (the test preload,
 * scripts/dhagents/test-preload.ts) and stay as written. The fork's tests turn it on for themselves.
 */
export const setBrandSwap = (on: boolean) => {
  swap = on;
};

export const BRAND = {
  /** Read it when the text is made, never into a constant of a module, so the tests' switch reaches it. */
  get name(): string {
    return swap ? "DHAgents" : UPSTREAM_NAME;
  },
  maker: "DomHubs",
  site: "https://domhubs.com.br",
  source: "https://github.com/domfelipe/dhagents",
  help: "https://domhubs.com.br",
  /** Whether the brand is in place: its mark, its name. Off only in upstream's tests. */
  get on(): boolean {
    return swap;
  },
  /** The name an AI app lists this server under, which a person picks there (packages/client app-clients.ts). */
  get entry(): string {
    return swap ? "dhagents" : "agentes";
  },
  /** No phone or desktop app carries this brand: the entry points to them stay hidden. */
  get apps(): boolean {
    return !swap;
  },
};

/** Upstream's own repository: what `SOURCE_URL` defaults to (packages/config/src/schema.ts) and the apps fall back on. */
const UPSTREAM_SOURCE = "https://github.com/agentes-chat/agentes-chat";

/**
 * Where this server's source code is (AGPL-3.0 section 13): upstream's default becomes the brand's own repository,
 * since what runs here is the modified version; an address the install set stays as set.
 */
export const brandSource = (url: string): string => (swap && url === UPSTREAM_SOURCE ? BRAND.source : url);

/** The attribution AGPL-3.0 section 7(b) asks for (NOTICE): never rewritten. */
export const KEEP_KEYS: readonly string[] = ["settings.about.basedOn", "settings.about.copyright"];

/**
 * The product's name on its own: not inside an address, an email, a host or a path. A hyphen after it is a compound
 * of the name ("die agentes.chat-App" in German and Dutch), so the name is swapped there too.
 */
const NAME = /(?<![\w@./-])agentes\.chat(?![\w/])/g;

export const rebrand = (text: string): string => text.replace(NAME, BRAND.name);

/**
 * The texts that say which entry to pick in an AI app: the bare word in them is that entry's name, in every language.
 * A pattern, not a list of keys: the desktop's build takes a quoted key for a text the app shows
 * (apps/desktop/vite-shared-strings.ts) and stops, since it carries no text of that group.
 */
const ENTRY_KEYS = /^apps\.(dialog\.claudeCode\.step2|consent\.error\.app_desconhecidoHow)$/;

/** A copy of a tree of strings with the name swapped in every text, but for the dotted keys in `keep`. */
export function rebrandTree<T>(tree: T, keep: readonly string[] = []): T {
  const walk = (node: unknown, path: string): unknown => {
    if (keep.includes(path)) return node;
    if (typeof node === "string")
      return ENTRY_KEYS.test(path) ? rebrand(node).replace(/agentes/g, BRAND.entry) : rebrand(node);
    if (node === null || typeof node !== "object") return node;
    const under = (key: string | number) => (path ? `${path}.${key}` : `${key}`);
    // A part with nothing to swap comes back as it is, the same object: callers compare documents by identity.
    if (Array.isArray(node)) {
      const items = node.map((item, i) => walk(item, under(i)));
      return items.some((item, i) => item !== node[i]) ? items : node;
    }
    const entries = Object.entries(node).map(([key, value]) => [key, walk(value, under(key))] as const);
    return entries.some(([key, value]) => value !== (node as Record<string, unknown>)[key])
      ? Object.fromEntries(entries)
      : node;
  };
  return walk(tree, "") as T;
}
