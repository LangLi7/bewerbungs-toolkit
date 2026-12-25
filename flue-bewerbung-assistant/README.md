# flue-bewerbung-assistant

A [Flue](https://flueframework.com) agent project.

## Setup

```sh
pnpm install
```

Then add a model provider API key to `.env` (any [provider Pi supports](https://pi.dev/docs/latest/providers#api-keys)).

## Talk to your agent

```sh
pnpm exec flue run src/agents/bewerbung-assistant.ts --message "Hilf mir, ein IT-Praktikum im Aargau zu finden."
```

Conversations are durable — pass `--id <id>` to continue one.

## Learn more

- [Flue docs](https://flueframework.com/docs/) — or `pnpm exec flue docs` from the terminal.
