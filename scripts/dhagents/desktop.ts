/**
 * Builds DHAgents' desktop app for this Mac (Apple Silicon, ad hoc signature): upstream's app (apps/desktop) under the
 * brand's name, identifier and icon, asking upstream's servers for nothing (apps/desktop/src-tauri/src/brand.rs).
 *
 *     bun scripts/dhagents/desktop.ts            # the generated files, then `tauri build`
 *     bun scripts/dhagents/desktop.ts --no-build # the generated files only
 *
 * The steps are the macOS job's of .github/workflows/desktop.yml, for one architecture. Everything written here is in
 * folders git ignores (apps/desktop/.gitignore). What this build is not: docs/dhagents/desktop.md.
 */
import { createHash } from "node:crypto";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { $ } from "bun";
import { AGENT_BROWSER_SHA256, agentBrowserUrl } from "../../packages/adapters/src/machine-protocol";
import { BRAND, rebrand } from "../../packages/i18n/src/brand";
import { MARK_PATH } from "../../packages/ui/src/brand/dhagents";

const ROOT = join(import.meta.dirname, "../..");
const APP = join(ROOT, "apps/desktop");
const TAURI = join(APP, "src-tauri");
const GEN = join(TAURI, "gen/dhagents");
const BIN = join(TAURI, "binaries");
const TRIPLE = "aarch64-apple-darwin";

mkdirSync(GEN, { recursive: true });
mkdirSync(BIN, { recursive: true });

// Upstream's script draws the tray's icons and the ones a person may pick, with the brand's body (shape.ts first).
await import("../../packages/ui/src/brand/shape.ts");
await import("../../apps/desktop/scripts/icons.ts");
// The app's own icon: the mark on the brand's ink, in macOS's shape (an 824 px box in 1024, as upstream's).
writeFileSync(
  join(GEN, "app-icon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect x="100" y="100" width="824" height="824" rx="185" fill="#0a0b0a"/><path transform="translate(256 256) scale(16)" d="${MARK_PATH}" fill="#c8ff3d"/></svg>`,
);
await $`bun run tauri icon ${join(GEN, "app-icon.svg")}`.cwd(APP);

// What macOS says when it asks for the microphone, under the brand's name. English's text is in Info.plist itself:
// an en.lproj of its own says it (tauri.dhagents.conf.json copies these into the bundle).
const english = readFileSync(join(TAURI, "Info.plist"), "utf8").match(
  /<key>NSMicrophoneUsageDescription<\/key>\s*<string>([^<]*)<\/string>/,
)?.[1];
if (!english) throw new Error("Info.plist no longer has the microphone's text");
const strings = new Map([["en.lproj", `"NSMicrophoneUsageDescription" = "${english}";\n`]]);
for (const dir of readdirSync(join(TAURI, "locales")))
  strings.set(dir, readFileSync(join(TAURI, "locales", dir, "InfoPlist.strings"), "utf8"));
for (const [dir, text] of strings) {
  mkdirSync(join(GEN, dir), { recursive: true });
  writeFileSync(join(GEN, dir, "InfoPlist.strings"), rebrand(text));
}

// The programs the app carries (ADR 0040, 0258): the runner, compiled here, and the pinned releases of agent-browser
// and of agent-desktop with its macOS helper, which upstream's own script fetches and checks.
await $`bun build --compile --target=bun-darwin-arm64 apps/server/runner/main.ts --outfile ${join(BIN, `agentes-runner-${TRIPLE}`)}`.cwd(
  ROOT,
);
const browser = join(BIN, `agent-browser-${TRIPLE}`);
const pinned = AGENT_BROWSER_SHA256["darwin-arm64"];
const sha = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
if (!existsSync(browser) || sha(readFileSync(browser)) !== pinned) {
  const res = await fetch(agentBrowserUrl("darwin-arm64"));
  if (!res.ok) throw new Error(`agent-browser: ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (sha(bytes) !== pinned) throw new Error("agent-browser: the download is not the pinned release (SHA-256 differs)");
  writeFileSync(browser, bytes);
}
chmodSync(browser, 0o755);
await $`bun apps/desktop/scripts/fetch-agent-desktop.ts ${BIN} ${TRIPLE}`.cwd(ROOT);

// The server's own files, for "run it on this computer" (tauri.native.conf.json).
const out = join(GEN, "native-out");
rmSync(out, { recursive: true, force: true });
await $`bun scripts/native-package.ts folders --out ${out}`.cwd(ROOT);
rmSync(join(TAURI, "native"), { recursive: true, force: true });
// native-package.ts writes <out>/agentes/<the server's version>/: that folder is the app's `native`.
const [version] = readdirSync(join(out, "agentes"));
if (!version) throw new Error("native-package.ts wrote no folder");
renameSync(join(out, "agentes", version), join(TAURI, "native"));

if (!process.argv.includes("--no-build")) {
  // ponytail: the .app only, for this Mac's own architecture; a .dmg and a universal build when it is distributed.
  await $`bun run tauri build --bundles app --config src-tauri/tauri.native.conf.json --config src-tauri/tauri.adhoc.conf.json --config src-tauri/tauri.dhagents.conf.json`.cwd(
    APP,
  );
  console.log(`${BRAND.name}.app: ${join(TAURI, "target/release/bundle/macos")}`);
}
