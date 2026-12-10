# Configuration

Lyra Tool Discovery is configured with environment variables and CLI flags (or, in code, the options passed to `ToolDiscovery`). It does not read a configuration file.

## Configuration Precedence

Values are resolved in this order (highest priority first):

1. **CLI flags or constructor options**: `--provider`, `--model`, or `new ToolDiscovery({ provider, model, apiKey })`
2. **Environment variables**: `AI_PROVIDER`, `AI_MODEL`
3. **Defaults**: the provider follows whichever API key is set (OpenAI when both are set); the model is `gpt-4o` for OpenAI and `claude-sonnet-4-20250514` for Anthropic

## Environment Variables

| Variable | Description | Values |
|----------|-------------|--------|
| `OPENAI_API_KEY` | OpenAI API key | `sk-...` |
| `ANTHROPIC_API_KEY` | Anthropic API key | `sk-ant-...` |
| `AI_PROVIDER` | Force a provider | `openai`, `anthropic` |
| `AI_MODEL` | Override the default model | `gpt-4o`, `claude-sonnet-4-20250514`, and so on |
| `GITHUB_TOKEN` | GitHub API token (optional, raises the search rate limit) | `ghp_...` |

The CLI does not load `.env` files. Export the variables in your shell, or load a file with Node: `node --env-file=.env "$(which lyra-discover)" discover`.

## Discovery options

| Option | CLI flag | `discover()` option | Default |
|--------|----------|---------------------|---------|
| Sources | `--sources github,npm` | `sources` | `github`, `npm` |
| Result limit | `--limit 10` | `limit` | `5` on the CLI, `10` in code |
| Maximum repository age | `--max-age 12` | `maxAgeMonths` | `12` months (GitHub only) |
| Dry run | `--dry-run` | `dryRun` | off |

Discovery always filters to crypto, DeFi, blockchain and web3 tools (a fixed keyword list) that show MCP support. The keyword list and the GitHub search queries are in `src/index.ts` and `src/sources/github.ts`; to change them, edit the source.

## Programmatic configuration

```typescript
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

const discovery = new ToolDiscovery({
  provider: 'anthropic',
  model: 'claude-sonnet-4-20250514',
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const results = await discovery.discover({ sources: ['github'], limit: 10, maxAgeMonths: 6 });
```

## Next Steps

- [AI Providers](/guide/ai-providers)
- [Discovery Sources](/guide/sources)
