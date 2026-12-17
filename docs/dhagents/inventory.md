# Brand inventory

Every file that names the original product, and what DHAgents does about it. Written by
`bun scripts/dhagents/brand-scan.ts` from `scripts/dhagents/brand-allow.json`: change the rules and run it
again, never edit this file. `bun test scripts/dhagents` fails while a file that names the original has no rule.

A clone that merges from upstream needs `git config merge.ours.driver true` once, so the files
`.gitattributes` marks `merge=ours` (the README) keep the DHAgents side.

## borda

Read by the client, left as upstream wrote it: the name is swapped at the edge named, on its way out.

| Rule | Files | Lines | Note |
| --- | --- | --- | --- |
| `apps/desktop/**` | 94 | 2952 | edge: desktop-strings. The desktop app: the name is swapped where its texts load (apps/desktop/src/i18n/index.ts) and in its build (scripts/dhagents/desktop.ts) |
| `apps/web/*.html` | 5 | 24 | edge: html |
| `apps/web/public/manifest.webmanifest` | 1 | 2 | edge: build |
| `apps/web/public/sw.js` | 1 | 1 | edge: build |
| `apps/web/public/*.html` | 1 | 15 | edge: html |
| `apps/web/src/components/Standing.tsx` | 1 | 1 | edge: avatar. The product's own avatar: its name is read out through Avatar's label |
| `apps/web/src/components/install/**` | 2 | 2 | edge: apps. The desktop app's install guide: reached only from Settings' apps page and Devices, both hidden with BRAND.apps |
| `apps/web/src/pages/{Auth,Connecting,EmailUndo,Invite,Owner,ResetPassword,Surface}Page.tsx` | 6 | 8 | edge: avatar. The product's own avatar: its name is read out through Avatar's label |
| `apps/web/src/pages/{ConnectedTabPage,view/Said}.tsx` | 2 | 2 | edge: avatar. The product's own avatar, by its name |
| `packages/client/src/lib/about.ts` | 1 | 1 | edge: source. Upstream's repository as the fallback: brandSource swaps it for the brand's on its way out |
| `packages/engine/src/context.ts` | 1 | 11 | edge: prompt |
| `packages/engine/src/email/words/**` | 14 | 1038 | edge: email |
| `packages/i18n/src/docs.ts` | 1 | 1 | edge: help-link. docsUrl gives the brand's help page; DOCS_SITE stays for the attribution's link, DOWNLOAD_URL's entries are hidden |
| `packages/i18n/src/en.ts` | 1 | 210 | edge: web-strings |
| `packages/i18n/src/help/**` | 14 | 829 | edge: help |
| `packages/i18n/src/locales/**` | 24 | 5052 | edge: web-strings |
| `packages/i18n/src/pt-BR.ts` | 1 | 210 | edge: web-strings |
| `packages/ui/src/components/HostingScene.tsx` | 1 | 1 | edge: avatar. The product's own avatar: its name is read out through Avatar's label |

## ambiente

Defaults a DHAgents install overrides in its environment file.

| Rule | Files | Lines | Note |
| --- | --- | --- | --- |
| `.env.example` | 1 | 43 |  |
| `deploy/backup/backup.sh` | 1 | 2 | A log line of the backup image |
| `docker-compose.yml` | 1 | 20 | AGENTES_IMAGE and AGENTES_BACKUP_IMAGE name the DHAgents images |
| `packages/config/src/index.ts` | 1 | 2 | EMAIL_FROM's default and upstream's own hosts |
| `packages/config/src/schema.ts` | 1 | 37 | SOURCE_URL's default changes in task 7 |

## atribuicao

Names the original on purpose (licence, notice, trademarks). Never changed.

| Rule | Files | Lines | Note |
| --- | --- | --- | --- |
| `COMMERCIAL.md` | 1 | 7 |  |
| `LICENSE` | 1 | 1 |  |
| `NOTICE` | 1 | 7 | Gains a DHAgents block in task 7; upstream's lines stay |
| `README.md` | 1 | 5 | The fork's README: names the original to say what this is a fork of |
| `TRADEMARKS.md` | 1 | 11 |  |
| `apps/web/src/components/VoiceSettings.tsx` | 1 | 1 | The link to the speech helper's licence notice |
| `deploy/speech/NOTICE` | 1 | 1 |  |
| `packages/setup/LICENSE` | 1 | 1 |  |
| `tools/speech-helper/NOTICE` | 1 | 1 | The speech helper's licence notice |

## interno

Not read by the client: identifiers, protocol names, key derivation, API reference, text for agents.

| Rule | Files | Lines | Note |
| --- | --- | --- | --- |
| `.gitignore` | 1 | 1 | A build output's path |
| `AGENTS.md` | 1 | 1 | Upstream's notes for coding agents working in the repository |
| `Dockerfile` | 1 | 2 | Comments |
| `apps/server/scripts/**` | 2 | 3 |  |
| `apps/server/src/app.ts` | 1 | 2 | API reference title |
| `apps/server/src/auth.ts` | 1 | 1 | The phone app link scheme |
| `apps/server/src/native.ts` | 1 | 8 | The server without Docker, which DHAgents does not ship |
| `apps/server/src/operator/**` | 4 | 6 | Operator API reference |
| `apps/server/src/owner-claim.ts` | 1 | 1 | Advisory lock name |
| `apps/server/src/routes/**` | 25 | 59 | API reference text, protocol names, user agents |
| `apps/server/src/start.ts` | 1 | 2 | Server log lines |
| `apps/server/src/surface/app.ts` | 1 | 2 | API reference title |
| `apps/server/src/voice-bridge/app.ts` | 1 | 1 | The voice bridge's API reference, read by the voice service |
| `apps/web/src/components/Connectors.tsx` | 1 | 1 | The bot picture's file name when saved; the picture is the brand's |
| `apps/web/src/components/Import*.tsx` | 2 | 3 | The bundle source id |
| `apps/web/src/components/*.css` | 2 | 2 | Style comments |
| `apps/web/src/i18n/index.ts` | 1 | 1 | The name the tab titles are searched for, swapped for the brand there |
| `apps/web/src/lib/desktop.ts` | 1 | 2 | The desktop app's link scheme |
| `apps/web/src/lib/import-marks.ts` | 1 | 1 | The bundle source id |
| `apps/web/src/lib/report-contexts.ts` | 1 | 1 | The desktop app's name in a problem report's context, read by whoever gets the report |
| `apps/web/src/lib/workspace-export.ts` | 1 | 1 | Export file name |
| `apps/web/src/lib/workspaces.ts` | 1 | 1 | Label of upstream's cloud server, which no DHAgents install lists |
| `bun.lock` | 1 | 1 |  |
| `package.json` | 1 | 1 | The workspace's package name |
| `packages/adapters/src/**` | 9 | 12 | Connection names, key derivation, user agents, text for agents |
| `packages/client/src/api/types.ts` | 1 | 1 | Generated from the API |
| `packages/client/src/lib/errors.ts` | 1 | 1 | LEGAL_EMAIL: where a restriction on upstream's Cloud is contested, never shown on a self-hosted server |
| `packages/client/src/lib/import/**` | 5 | 17 | The bundle format name and the names of files other apps export |
| `packages/client/src/lib/secret-box.ts` | 1 | 1 | Key derivation |
| `packages/client/src/lib/server.ts` | 1 | 5 | Upstream's cloud address and the phone app's link scheme |
| `packages/db/**` | 7 | 10 | Database function and lock names |
| `packages/engine/scripts/**` | 1 | 1 |  |
| `packages/engine/src/**` | 105 | 192 | Tool descriptions and answers agents read, key derivation, user agents, deep links. What an agent calls the product comes from its instructions (edge: prompt) |
| `packages/i18n/glossary.json` | 1 | 2 | Translators' glossary |
| `packages/i18n/src/brand.ts` | 1 | 2 | The name being swapped |
| `packages/providers/src/**` | 2 | 2 | User agents sent to model providers |
| `packages/ui/src/components/Logo.tsx` | 1 | 1 | Upstream's logo, drawn only with the brand off (BRAND.on draws DHAgents' mark and name) |
| `packages/ui/src/sky/workspace.ts` | 1 | 1 | Upstream's own hosts |
| `packages/ui/src/styles/components.css` | 1 | 2 | Style comment |
| `scripts/**` | 6 | 7 | Build and check scripts, this scan included |
| `tools/**` | 2 | 3 | Upstream's tooling (pictures catalog, the speech helper's crate) |

## fora-da-v1

Not part of what DHAgents ships in its first version.

| Rule | Files | Lines | Note |
| --- | --- | --- | --- |
| `.claude/**` | 1 | 3 | Upstream's agent skills |
| `.github/**` | 14 | 42 | Upstream's workflows and templates; DHAgents has its own workflow |
| `.impeccable/**` | 1 | 6 | Upstream's design tooling |
| `CLA.md` | 1 | 14 | Upstream's contributor agreement |
| `CLAUDE.md` | 1 | 6 | Rules for working in the repository |
| `CODE_OF_CONDUCT.md` | 1 | 1 |  |
| `CONTRIBUTING.md` | 1 | 5 |  |
| `SECURITY.md` | 1 | 4 |  |
| `SELF_HOSTING.md` | 1 | 99 | Upstream's install guide |
| `SUPPORT.md` | 1 | 1 |  |
| `apps/browser-extension/**` | 11 | 35 | The Chromium extension: offered only from Devices and its connect dialog, hidden with BRAND.apps |
| `**/stories/**` | 7 | 10 | Storybook stories |
| `apps/mobile/**` | 122 | 824 | No phone app carries this brand |
| `apps/server/runner/**` | 28 | 81 | The runner of connected computers: text for agents and for whoever connects a computer, which no client does in v1 |
| `**/test/**` | 292 | 1482 | Tests and their fixtures |
| `apps/web/src/pages/Desktop*.tsx` | 4 | 4 | Pages the desktop app opens |
| `apps/web/src/pages/GalleryPage.tsx` | 1 | 1 | Component gallery, development only |
| `apps/web/src/pages/LegalPage.tsx` | 1 | 1 | Page of the legal texts above |
| `deploy/coolify/**` | 2 | 11 | Upstream's Coolify template |
| `deploy/deploy.sh` | 1 | 2 | Upstream's deploy script |
| `docs/**` | 99 | 306 | Upstream's decision records and design notes |
| `install.sh` | 1 | 22 | Upstream's installer |
| `packages/client/src/lib/browser-extension.ts` | 1 | 1 | The Chromium extension's download name (see apps/browser-extension) |
| `**/*.test.ts` | 1 | 13 | Tests |
| `packages/engine/eval/**` | 5 | 11 | Model evaluations |
| `packages/i18n/src/legal/**` | 16 | 438 | Terms and privacy of upstream's cloud, linked only with TERMS_URL and PRIVACY_URL |
| `packages/setup/**` | 8 | 98 | Upstream's one-command installer; DHAgents installs from its own scripts |
