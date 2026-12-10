---
outline: deep
---

# Basic Discovery Tutorial

Install the CLI, run a dry run that needs no AI key, then run a real discovery and the same thing from code.

## 1. Install

```bash
pnpm add -g @nirholas/lyra-tool-discovery
lyra-discover --version
```

Node.js `^22.20.0` or `>=24.5.0` is required.

## 2. Set a key

The AI step needs one key. Export it in your shell, because `.env` files are not loaded:

```bash
export ANTHROPIC_API_KEY="sk-ant-..."   # or OPENAI_API_KEY
export GITHUB_TOKEN="ghp_..."           # optional, raises the GitHub rate limit
lyra-discover providers
```

`providers` lists which keys it found.

## 3. Dry run (no AI)

```bash
lyra-discover discover --dry-run --sources npm --limit 3
```

It searches npm, filters for crypto and MCP signals, and prints `[DRY RUN] Would analyze: ...` for each candidate. Nothing is sent to an AI provider.

## 4. Run a real discovery

```bash
lyra-discover discover --sources npm --limit 3
```

For each tool you get the template the AI chose, its reasoning, and, for MCP templates, a Quick Import JSON block. At the end the command prints the full plugin config of every tool. Add `--json` to get one JSON array on stdout and the progress logs on stderr.

## 5. The same thing from code

```typescript
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

const discovery = new ToolDiscovery();

const results = await discovery.discover({
  sources: ['npm'],
  limit: 3,
});

for (const { tool, decision } of results) {
  console.log(`${tool.name}: ${decision.template}`);
  console.log(decision.reasoning);
}
```

This is `examples/basic-discovery.ts`. `discover()` prints progress with `console.log` as it runs.

## 6. Analyze one repository or package

```bash
lyra-discover analyze-repo modelcontextprotocol servers
lyra-discover analyze-npm @modelcontextprotocol/server-memory
```

```typescript
const repo = await discovery.analyzeGitHubRepo('modelcontextprotocol', 'servers');
const pkg = await discovery.analyzeNpmPackage('@modelcontextprotocol/server-memory');
```

Both methods return `null` when the repository or package does not exist.

## Understanding the result

Each result is a `DiscoveryResult`:

| Field | Meaning |
|-------|---------|
| `tool` | The discovered tool: name, description, source, URL, license, README |
| `decision.template` | One of the eight [plugin templates](/guide/plugin-templates) |
| `decision.reasoning` | The AI's explanation |
| `decision.config` | The plugin config the AI wrote. It is not validated against the template, so review it |
| `generated.pluginConfig` | The same config, under the key the library returns |

## Troubleshooting

### `Missing or invalid API key for <provider>`

No key is set for the selected provider. Export `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`, or choose the provider that has a key with `--provider`.

### `GitHub API error: 403`

Unauthenticated GitHub search has a low rate limit. Export `GITHUB_TOKEN`, or use `--sources npm`.

### No tools found

The search is limited to crypto, DeFi and web3 MCP servers pushed to within the last 12 months. Raise the window with `--max-age 24` or the limit with `--limit 20`.

## Next steps

- [AI Providers](/guide/ai-providers)
- [Examples overview](./index) for the other scripts
- [CLI Commands](/cli/commands)
