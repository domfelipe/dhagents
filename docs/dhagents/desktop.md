# DHAgents' desktop app

Upstream's desktop app (`apps/desktop`, Tauri 2) built under the brand. Upstream's files stay as written; the brand
goes in at four places:

| Where | What |
| --- | --- |
| `apps/desktop/src-tauri/src/brand.rs` | The name the app itself writes (window title, tray tooltip, a report's details line), and its silence towards upstream's servers. On in every build, off in the crate's tests. |
| `apps/desktop/src/i18n/` | The name in every text, swapped where the texts load (`rebrandTree` in `index.ts`, `runtime.ts` and `strings.ts`), as the web app does. |
| `apps/desktop/src-tauri/tauri.dhagents.conf.json` | The bundle: name, identifier, no update channel, what macOS says when it asks for the microphone. |
| `scripts/dhagents/desktop.ts` | The build: the icon from the mark, the tray's icons with the brand's body, the programs the app carries (the runner, agent-browser, agent-desktop), then `tauri build` with the config above. |

```sh
bun scripts/dhagents/desktop.ts
# apps/desktop/src-tauri/target/release/bundle/macos/DHAgents.app
```

A tag `dh-v*` builds it on GitHub too: the run's artifact `DHAgents-mac`, kept for 30 days
(`gh run download <run> -n DHAgents-mac`). The nightly sync does not install it: the signature is ad hoc, so macOS asks
for every permission again after each new build.

## What the brand's build does not do

- **Ask upstream for anything.** No update check (`useUpdateCheck`), no self-update (`update_install`), no problem
  report sent to upstream (`problem_report::target`; an install that sets `PROBLEM_REPORT_URL` still sends there).
- **Offer upstream's Cloud or installer.** The first window offers "on this computer" and "I already have a server".
  The Updates page of Preferences is not listed.

## What is still upstream's

- The link scheme, `agenteschat://`: the server writes its links with it. With upstream's app installed on the same
  computer, both answer it.
- The icons a person may pick in Preferences: upstream's scenes, drawn with the brand's body.
- The runner's file name inside the bundle (`agentes-runner`) and the crate's name.
- A workspace on upstream's Cloud, reached only by typing its address under "I already have a server": its line reads
  "DHAgents Cloud", because the swap renames the product wherever a text names it. There is no such Cloud.

## Before it is handed to anyone

1. **Sign and notarize.** This build has an ad hoc signature: on another Mac, Gatekeeper refuses it. It needs an Apple
   Developer ID (`bundle.macOS.signingIdentity`) and notarization, as upstream's Desktop workflow does.
2. **An update channel of its own.** A key pair (`tauri signer generate`), its public half in
   `tauri.dhagents.conf.json` with the endpoint that serves the releases, `createUpdaterArtifacts` back on, and the
   three guards on `brand::ON` / `BRAND.on` removed (`update_install`, `useUpdateCheck`, the Updates page).
3. **Show it in the web app.** `BRAND.apps` (packages/i18n/src/brand.ts) hides Settings › Download and Devices while no
   app carries the brand: turn it on once there is a download to point at.
4. **A universal build and a .dmg** (`--target universal-apple-darwin`, both architectures of each sidecar), and
   Windows and Linux if wanted: the script builds the `.app` for Apple Silicon only.
