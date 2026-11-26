# Brand inventory

Every file that names the original product, and what DHAgents does about it. Written by
`bun scripts/dhagents/brand-scan.ts` from `scripts/dhagents/brand-allow.json`: change the rules and run it
again, never edit this file. `bun test scripts/dhagents` fails while a file that names the original has no rule.

A clone that merges from upstream needs `git config merge.ours.driver true` once, so the files
`.gitattributes` marks `merge=ours` (the README and the brand images) keep the DHAgents side.

## editado

Read by the client and changed in the fork, by the task named.

| Where | Task | Note |
| --- | --- | --- |
| `README.md:2` | 7 | Replaced by the DHAgents README |
| `README.md:5` | 7 | Replaced by the DHAgents README |
| `README.md:10` | 7 | Replaced by the DHAgents README |
| `README.md:11` | 7 | Replaced by the DHAgents README |
| `README.md:14` | 7 | Replaced by the DHAgents README |
| `README.md:19` | 7 | Replaced by the DHAgents README |
| `README.md:20` | 7 | Replaced by the DHAgents README |
| `README.md:21` | 7 | Replaced by the DHAgents README |
| `README.md:25` | 7 | Replaced by the DHAgents README |
| `README.md:31` | 7 | Replaced by the DHAgents README |
| `README.md:35` | 7 | Replaced by the DHAgents README |
| `README.md:51` | 7 | Replaced by the DHAgents README |
| `README.md:55` | 7 | Replaced by the DHAgents README |
| `README.md:58` | 7 | Replaced by the DHAgents README |
| `README.md:81` | 7 | Replaced by the DHAgents README |
| `README.md:86` | 7 | Replaced by the DHAgents README |
| `README.md:87` | 7 | Replaced by the DHAgents README |
| `README.md:88` | 7 | Replaced by the DHAgents README |
| `README.md:90` | 7 | Replaced by the DHAgents README |
| `README.md:91` | 7 | Replaced by the DHAgents README |
| `README.md:102` | 7 | Replaced by the DHAgents README |
| `README.md:104` | 7 | Replaced by the DHAgents README |
| `README.md:109` | 7 | Replaced by the DHAgents README |
| `README.md:113` | 7 | Replaced by the DHAgents README |
| `README.md:119` | 7 | Replaced by the DHAgents README |
| `README.md:120` | 7 | Replaced by the DHAgents README |
| `apps/server/src/auth.ts:190` | 4 | App name the sign-in library shows |
| `apps/server/src/auth.ts:1365` | 4 | App name the sign-in library shows |
| `apps/web/public/manifest.webmanifest:3` | 3 | Installed web app's name |
| `apps/web/public/manifest.webmanifest:4` | 3 | Installed web app's name |
| `apps/web/public/sw.js:67` | 3 | Title of a push with none |
| `apps/web/src/components/Standing.tsx:279` | 6 | Brand avatar |
| `apps/web/src/components/install/guide.tsx:55` | 8 | Desktop app's install guide, hidden with BRAND.apps |
| `apps/web/src/components/install/scenes.tsx:25` | 8 | Desktop app's install guide, hidden with BRAND.apps |
| `apps/web/src/i18n/index.ts:185` | 3 | The name in the tab title |
| `apps/web/src/pages/AuthPage.tsx:592` | 6 | Brand avatar |
| `apps/web/src/pages/ConnectingPage.tsx:17` | 6 | Brand avatar |
| `apps/web/src/pages/EmailUndoPage.tsx:52` | 6 | Brand avatar |
| `apps/web/src/pages/EmailUndoPage.tsx:116` | 6 | Brand avatar |
| `apps/web/src/pages/EmailUndoPage.tsx:179` | 6 | Brand avatar |
| `apps/web/src/pages/InvitePage.tsx:186` | 6 | Brand avatar |
| `apps/web/src/pages/OwnerPage.tsx:67` | 6 | Brand avatar |
| `apps/web/src/pages/ResetPasswordPage.tsx:48` | 6 | Brand avatar |
| `apps/web/src/pages/SurfacePage.tsx:36` | 6 | Brand avatar |
| `apps/web/src/pages/SurfacePage.tsx:87` | 6 | Brand avatar |
| `apps/web/src/pages/SurfacePage.tsx:138` | 6 | Brand avatar |
| `apps/web/src/pages/SurfacePage.tsx:191` | 6 | Brand avatar |
| `packages/client/src/lib/about.ts:10` | 7 | Source link in About |
| `packages/client/src/lib/app-clients.ts:119` | 8 | Name in the settings other AI apps copy |
| `packages/client/src/lib/app-clients.ts:125` | 8 | Name in the settings other AI apps copy |
| `packages/client/src/lib/errors.ts:715` | 8 | Contact address |
| `packages/client/src/lib/import/agenteschat.ts:25` | 3 | Prompt the person pastes into another AI app |
| `packages/client/src/lib/import/agenteschat.ts:52` | 3 | Prompt the person pastes into another AI app |
| `packages/client/src/lib/import/agenteschat.ts:56` | 3 | Prompt the person pastes into another AI app |
| `packages/client/src/lib/import/agenteschat.ts:122` | 3 | Prompt the person pastes into another AI app |
| `packages/client/src/lib/import/computer.ts:33` | 3 | Prompt the person pastes into another AI app |
| `packages/client/src/lib/import/computer.ts:66` | 3 | Prompt the person pastes into another AI app |
| `packages/client/src/lib/import/computer.ts:78` | 3 | Prompt the person pastes into another AI app |
| `packages/engine/src/email.ts:62` | 4 | Sender name |
| `packages/engine/src/email/layout.ts:143` | 4 | Logo's alt text |
| `packages/engine/src/email/layout.ts:296` | 4 | Logo's alt text |
| `packages/i18n/src/docs.ts:4` | 8 | Help and download links |
| `packages/ui/src/components/HostingScene.tsx:131` | 6 | Brand avatar |
| `packages/ui/src/components/Logo.tsx:83` | 6 | The logo and its label |

## borda

Read by the client, left as upstream wrote it: the name is swapped at the edge named, on its way out.

| Rule | Files | Lines | Note |
| --- | --- | --- | --- |
| `apps/web/*.html` | 3 | 22 | edge: html |
| `apps/web/public/*.html` | 1 | 15 | edge: html |
| `packages/engine/src/context.ts` | 1 | 9 | edge: prompt |
| `packages/engine/src/email/words/**` | 14 | 879 | edge: email |
| `packages/i18n/src/en.ts` | 1 | 163 | edge: web-strings |
| `packages/i18n/src/help/**` | 14 | 729 | edge: help |
| `packages/i18n/src/locales/**` | 24 | 3925 | edge: web-strings |
| `packages/i18n/src/pt-BR.ts` | 1 | 163 | edge: web-strings |

## ambiente

Defaults a DHAgents install overrides in its environment file.

| Rule | Files | Lines | Note |
| --- | --- | --- | --- |
| `.env.example` | 1 | 41 |  |
| `deploy/backup/backup.sh` | 1 | 2 | A log line of the backup image |
| `docker-compose.yml` | 1 | 20 | AGENTES_IMAGE and AGENTES_BACKUP_IMAGE name the DHAgents images |
| `packages/config/src/index.ts` | 1 | 2 | EMAIL_FROM's default and upstream's own hosts |
| `packages/config/src/schema.ts` | 1 | 35 | SOURCE_URL's default changes in task 7 |

## atribuicao

Names the original on purpose (licence, notice, trademarks). Never changed.

| Rule | Files | Lines | Note |
| --- | --- | --- | --- |
| `COMMERCIAL.md` | 1 | 7 |  |
| `LICENSE` | 1 | 1 |  |
| `NOTICE` | 1 | 5 | Gains a DHAgents block in task 7; upstream's lines stay |
| `TRADEMARKS.md` | 1 | 11 |  |
| `deploy/speech/NOTICE` | 1 | 1 |  |
| `packages/setup/LICENSE` | 1 | 1 |  |

## interno

Not read by the client: identifiers, protocol names, key derivation, API reference, text for agents.

| Rule | Files | Lines | Note |
| --- | --- | --- | --- |
| `scripts/**` | 4 | 4 | Build and check scripts, this scan included |
| `Dockerfile` | 1 | 2 | Comments |
| `apps/server/scripts/**` | 2 | 3 |  |
| `apps/server/src/app.ts` | 1 | 2 | API reference title |
| `apps/server/src/native.ts` | 1 | 8 | The server without Docker, which DHAgents does not ship |
| `apps/server/src/operator/**` | 3 | 5 | Operator API reference |
| `apps/server/src/owner-claim.ts` | 1 | 1 | Advisory lock name |
| `apps/server/src/routes/**` | 21 | 48 | API reference text, protocol names, user agents |
| `apps/server/src/start.ts` | 1 | 2 | Server log lines |
| `apps/server/src/surface/app.ts` | 1 | 1 | API reference title |
| `apps/web/src/components/Import*.tsx` | 2 | 3 | The bundle source id |
| `apps/web/src/components/*.css` | 2 | 2 | Style comments |
| `apps/web/src/lib/desktop.ts` | 1 | 2 | The desktop app's link scheme |
| `apps/web/src/lib/import-flow.ts` | 1 | 1 | The bundle source id |
| `apps/web/src/lib/workspace-export.ts` | 1 | 1 | Export file name |
| `apps/web/src/lib/workspaces.ts` | 1 | 1 | Label of upstream's cloud server, which no DHAgents install lists |
| `bun.lock` | 1 | 1 |  |
| `package.json` | 1 | 1 | The workspace's package name |
| `packages/adapters/src/**` | 7 | 8 | Connection names, key derivation, user agents, text for agents |
| `packages/client/src/api/types.ts` | 1 | 1 | Generated from the API |
| `packages/client/src/lib/import/**` | 3 | 13 | The bundle format name and the names of files other apps export |
| `packages/client/src/lib/secret-box.ts` | 1 | 1 | Key derivation |
| `packages/client/src/lib/server.ts` | 1 | 5 | Upstream's cloud address and the phone app's link scheme |
| `packages/db/**` | 5 | 8 | Database function and lock names |
| `packages/engine/scripts/**` | 1 | 1 |  |
| `packages/engine/src/**` | 73 | 111 | Tool descriptions and answers agents read, key derivation, user agents, deep links. What an agent calls the product comes from its instructions (edge: prompt) |
| `packages/i18n/glossary.json` | 1 | 2 | Translators' glossary |
| `packages/providers/src/**` | 2 | 2 | User agents sent to model providers |
| `packages/ui/src/sky/workspace.ts` | 1 | 1 | Upstream's own hosts |
| `packages/ui/src/styles/components.css` | 1 | 1 | Style comment |

## fora-da-v1

Not part of what DHAgents ships in its first version.

| Rule | Files | Lines | Note |
| --- | --- | --- | --- |
| `docs/**` | 83 | 251 | Upstream's decision records and design notes |
| `.claude/**` | 1 | 3 | Upstream's agent skills |
| `.github/**` | 10 | 26 | Upstream's workflows and templates; DHAgents has its own workflow |
| `.impeccable/**` | 1 | 6 | Upstream's design tooling |
| `CLA.md` | 1 | 14 | Upstream's contributor agreement |
| `CLAUDE.md` | 1 | 5 | Rules for working in the repository |
| `CODE_OF_CONDUCT.md` | 1 | 1 |  |
| `CONTRIBUTING.md` | 1 | 5 |  |
| `SECURITY.md` | 1 | 4 |  |
| `SELF_HOSTING.md` | 1 | 95 | Upstream's install guide |
| `SUPPORT.md` | 1 | 1 |  |
| `apps/desktop/**` | 88 | 2406 | No desktop app carries this brand |
| `apps/mobile/**` | 93 | 683 | No phone app carries this brand |
| `apps/server/runner/**` | 25 | 73 | The runner of connected computers: text for agents and for whoever connects a computer, which no client does in v1 |
| `**/test/**` | 248 | 1246 | Tests and their fixtures |
| `apps/web/src/pages/Desktop*.tsx` | 4 | 4 | Pages the desktop app opens |
| `apps/web/src/pages/GalleryPage.tsx` | 1 | 1 | Component gallery, development only |
| `apps/web/src/pages/LegalPage.tsx` | 1 | 1 | Page of the legal texts above |
| `deploy/coolify/**` | 2 | 11 | Upstream's Coolify template |
| `deploy/deploy.sh` | 1 | 2 | Upstream's deploy script |
| `install.sh` | 1 | 22 | Upstream's installer |
| `**/*.test.ts` | 1 | 13 | Tests |
| `packages/engine/eval/**` | 5 | 11 | Model evaluations |
| `packages/i18n/src/legal/**` | 16 | 340 | Terms and privacy of upstream's cloud, linked only with TERMS_URL and PRIVACY_URL |
| `packages/setup/**` | 8 | 98 | Upstream's one-command installer; DHAgents installs from its own scripts |
