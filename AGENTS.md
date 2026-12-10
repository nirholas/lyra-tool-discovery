# lyra-tool-discovery: agent guide

Lyra Tool Discovery (`lyra-discover`) is a TypeScript CLI and library that searches GitHub and npm for crypto, DeFi and web3 MCP servers, asks an OpenAI or Anthropic model to classify each one, and generates plugin.delivery plugin configs. It is not an MCP server. The README has the user-facing docs.

## Commands

Node.js 22.20+ or 24.5+ and pnpm are required.

```bash
pnpm install --frozen-lockfile   # install from the lockfile
pnpm test                        # vitest run (src/**/*.test.ts and src/__tests__)
pnpm typecheck                   # tsc --noEmit
pnpm build                       # tsup, writes dist/ (ESM plus .d.ts)
pnpm dev discover --dry-run      # run the CLI from source; no API key needed
```

There is no linter or formatter configured. Tests do not need network access or API keys.

## Layout

- `src/cli.ts`: commander CLI (`discover`, `analyze-repo`, `analyze-npm`, `providers`, `templates`). `--json` sends logs to stderr and prints one JSON document on stdout.
- `src/index.ts`: `ToolDiscovery` class and the crypto keyword filter. Re-exports the public API.
- `src/ai.ts`: `AIAnalyzer`. The OpenAI or Anthropic client is created on first use, so `--dry-run` works without a key.
- `src/sources/github.ts`, `src/sources/npm.ts`: the only implemented sources. Search queries are fixed in code.
- `src/types.ts`, `src/schemas.ts`, `src/errors.ts`, `src/utils/`: shared types, zod schemas, error classes, retry helpers.
- `docs/`: documentation site, deployed by hand to Cloudflare Pages (see `docs/DEPLOYMENT.md`).
- `plugins/lyra-tool-discovery/` and `.claude-plugin/`: Claude Code plugin manifests.

## Rules

- Lyra reads configuration only from environment variables (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `AI_PROVIDER`, `AI_MODEL`, `GITHUB_TOKEN`) and CLI flags. It does not load `.env` or a config file.
- The README, `docs/` and `llms.txt` must match the code. Change them in the same commit as the behavior.
- Write a failing test before fixing a bug, and put it in `src/__tests__/`.
- The `LICENSE` file is all rights reserved. Do not change license fields.
- Do not publish to npm or push tags from an agent session.
