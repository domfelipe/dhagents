# DHAgents

DHAgents is the workspace where a small company's people and its AI agents work together: conversations, tasks,
files and agents with a job each, on a server of the company's own. [DomHubs](https://domhubs.com.br) installs and
runs one for each client.

**DHAgents is a fork of [agentes.chat](https://agentes.chat) by AGENTESCHAT, LLC**
([source](https://github.com/agentes-chat/agentes-chat)). It is a modified version: the name, logo, icons, colors
and typefaces are DomHubs'; the server behaves as upstream's does. It is not agentes.chat and is not endorsed by its
makers. "agentes", "agentes.chat" and their logo are trademarks of AGENTESCHAT, LLC
([TRADEMARKS.md](TRADEMARKS.md)).

## License

[GNU Affero General Public License v3.0](LICENSE), as upstream's, with the attribution term in [NOTICE](NOTICE):
the About screen of every install says "Based on agentes.chat by AGENTESCHAT, LLC", shows the license and links to
this source. [NOTICE](NOTICE) also lists what this fork changed.

Running a modified DHAgents for other people? Point `SOURCE_URL` at your own source (AGPL-3.0 section 13).

## Running it

One server, Docker Compose, the same way as upstream ([SELF_HOSTING.md](SELF_HOSTING.md)), with this fork's image:

```bash
AGENTES_IMAGE=ghcr.io/domfelipe/dhagents:<version> docker compose up -d
```

Environment variables are upstream's ([.env.example](.env.example)); the names keep the `AGENTES_` prefix on purpose.

## How the fork is kept

Upstream's files stay as upstream wrote them wherever possible, so its updates merge cleanly. The brand is swapped
where words and pictures leave the app:

- `packages/i18n/src/brand.ts`: the name, and the one switch that turns the brand on (upstream's tests run with it off).
- `apps/web/theme/dhagents.css`: colors, typefaces and corners, over the design system's variables.
- `packages/ui/src/brand/`: the mark and the agents' body shape.
- `apps/web/brand/`: icons and email pictures, made by `bun scripts/dhagents/icons.mjs` and copied over the build.
- `apps/web/vite-brand.ts`: the pages and files a build copies as they are.

[docs/dhagents/inventory.md](docs/dhagents/inventory.md) lists every place that still names the original and why;
`bun test scripts/dhagents` fails when a new one appears. [docs/dhagents/sync.md](docs/dhagents/sync.md) says how to
bring in upstream's updates.

## Development

As upstream: [CONTRIBUTING.md](CONTRIBUTING.md) and [CLAUDE.md](CLAUDE.md). Changes that are not about the brand
belong upstream.
