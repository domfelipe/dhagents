# Bringing in upstream's updates

DHAgents follows [agentes.chat](https://github.com/agentes-chat/agentes-chat). Its updates come in by merge, every
night by a script on DomHubs' Mac (ops `instalar/atualizacao/noturno.sh`), which does the routine below and stops, with
a notification, where it needs a person: a conflict, a file the brand guard does not know, a picture that changed, a new
workflow, a new link to upstream or its apps, a test that fails. Then the routine is done by hand from there. The fork is built so that a merge is clean: upstream's files stay as upstream wrote them and the brand is
swapped where words and pictures leave the app (see the README's "How the fork is kept").

## Once per clone

```bash
git remote add upstream https://github.com/agentes-chat/agentes-chat.git
git config merge.ours.driver true
```

The second line makes `.gitattributes`' `merge=ours` work: the fork's README and the start page's script are kept.

## The routine

1. **Fetch and merge.**

   ```bash
   git fetch upstream
   git switch main
   git merge --no-ff upstream/main
   ```

2. **Conflicts.** Expected: none, or only in a file this fork edits. Those are few and each edit is one or two
   lines; `git diff <merge-base> main --stat -- . ':!apps/web/brand' ':!docs/dhagents'` lists them. Keep upstream's
   change and put the fork's line back. A conflict in any other file means a fork change took the wrong shape: fix the
   shape (move it to an edge), not only the conflict.

3. **Install.** `bun install --frozen-lockfile`.

4. **Brand guard.** `bun scripts/dhagents/brand-scan.ts` regenerates `docs/dhagents/inventory.md`, and
   `bun test scripts/dhagents` fails if a file that names the original is not classified in
   `scripts/dhagents/brand-allow.json`. For each new file: is it read by a client? If not, classify it (`interno`,
   `fora-da-v1`). If it is, make sure an existing edge covers it (strings, help, emails, agent instructions, the
   build's pages, avatars) and classify it `borda` with that edge; only then consider a new edge.

   The guard classifies files, not lines, and some rules are wide globs. So read `git diff docs/dhagents/inventory.md`
   too: a rule whose Files or Lines went up has a new mention in a place already classified, and it needs the same
   question. The scan looks for `agentes.chat`, `agentes-chat` and `agenteschat`; it cannot tell the bare wordmark
   "agentes" from the Portuguese noun, so a new screen that writes the wordmark alone is found by looking at it.

5. **Pictures.** `bun run sync:start-page` writes the start page's script of the agents' browser again (it carries the
   agent engine, with the brand's body): commit it if it changed. Then `bun scripts/dhagents/icons.mjs` and
   `git status apps/web/brand`. No change is the usual result. A
   change means upstream changed how an agent is drawn or an email picture's size: look at the new files, commit them.
   `bun test apps/web/test/dhagents-brand.test.ts` fails if upstream resized a picture the brand replaces, or added
   one outside the folders the test lists as left alone (other products' marks, a photo, four email drawings).

6. **Checks.** Typecheck, lint, boundaries, and the fork's own tests (`dhagents-*.test.ts(x)`,
   `packages/i18n/test/brand.test.ts`). The whole suite runs in CI (`.github/workflows/dhagents.yml`) on the push.
   Upstream's tests run with the brand off (`scripts/dhagents/test-preload.ts`), so they pass as upstream wrote them;
   a failure there is upstream's own or a fork edit that changed behavior with the brand off.

7. **Entries.** Read upstream's changelog for new entry points to its phone or desktop apps, its Cloud, or its own
   services (a new env var with an `agentes.chat` default). Hide the entry with `BRAND.apps`, or turn the service off
   in the install's environment (ops `instalar/cliente-zero/env.exemplo`).

8. **Workflows.** Upstream's own workflows stay in `.github/workflows` untouched and disabled in the repository's
   settings (Actions): they publish upstream's images, packages and apps. A merge can bring a new one, and it arrives
   enabled. Before pushing, compare `ls .github/workflows` with the list in Actions and disable every workflow that is
   not `dhagents.yml`.

9. **Release.** Tag `dh-vX.Y.Z` on `main`; the workflow publishes the images (`dh-vX.Y.Z`, and `dh-vX.Y.Z-arm64` for a
   Mac) and builds the desktop app (the run's artifact `DHAgents-mac`). On each install: set the tag in `.env`
   (`AGENTES_IMAGE`, `SOURCE_URL`, `APP_VERSION`), `docker compose pull && docker compose up -d`, check
   `/api/health` and Settings › About. Go through the screens that changed.

## Rehearsal, 2026-11-26

Merged upstream `be5217cc11` (17 commits, 261 files) into the phase 1 branch in a scratch worktree:

- no conflict; none of upstream's 261 files is among the 96 the fork added or edited;
- the brand guard passed with no new file to classify (only counts in the inventory moved);
- `icons.mjs` regenerated the same bytes;
- typecheck (i18n, ui, client, server, web), lint and boundaries passed;
- the fork's tests and the upstream tests beside them (About, instance, manifest, settings, sign-in, emails) passed.

The merge itself was not kept: the first real one happens on `main` once the repository is published.
