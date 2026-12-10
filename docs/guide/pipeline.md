# Pipeline Integration

Lyra Tool Discovery prints its results as JSON, so you can feed them to other tools. This page shows what the output looks like and how to hand a discovered repository to [github-to-mcp](https://www.npmjs.com/package/@nirholas/github-to-mcp), which turns a GitHub repository into an MCP server.

Lyra itself only discovers and classifies. It does not install, publish or register anything.

## What Lyra Produces

`lyra-discover discover --json` writes one JSON array to stdout. Progress logs go to stderr, so a pipe or redirect receives clean JSON. Each element is a `DiscoveryResult`:

| Field | Description |
|-------|-------------|
| `tool` | The discovered tool: `name`, `description`, `source` (`github` or `npm`), `sourceUrl`, and optional `repository`, `homepage`, `license` |
| `decision.template` | The plugin.delivery template the AI chose, such as `mcp-stdio` or `mcp-http` |
| `decision.reasoning` | Why the model chose that template |
| `decision.config` | The generated plugin config |
| `generated.pluginConfig` | The same config, under the key used by the library |

`--dry-run` skips the AI step, so it produces no results and `--json --dry-run` prints `[]`.

## Save and Filter Results

```bash
# Discover and save (needs an AI key and, ideally, GITHUB_TOKEN)
lyra-discover discover --json --sources github,npm --limit 10 > discovered.json

# Names and source URLs of the tools classified as MCP servers
jq -r '.[] | select(.decision.template | startswith("mcp-")) | "\(.tool.name)\t\(.tool.sourceUrl)"' discovered.json
```

## Hand a Repository to github-to-mcp

github-to-mcp takes a GitHub URL:

```bash
npx -y @nirholas/github-to-mcp https://github.com/OWNER/REPO
```

To run it for every GitHub result in `discovered.json`:

```bash
jq -r '.[] | select(.tool.source == "github") | .tool.sourceUrl' discovered.json \
  | while read -r url; do npx -y @nirholas/github-to-mcp "$url"; done
```

See `npx -y @nirholas/github-to-mcp --help` for its options and output location.

## Use the Library

```typescript
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

const discovery = new ToolDiscovery({ provider: 'anthropic' });
const results = await discovery.discover({ sources: ['github', 'npm'], limit: 10 });

const mcpTools = results.filter((r) => r.decision.template.startsWith('mcp-'));
for (const { tool, decision } of mcpTools) {
  console.log(tool.name, tool.sourceUrl, decision.template);
}
```

## Scheduled Runs

See [GitHub Actions](/guide/github-actions) for a scheduled discovery workflow. The CLI needs Node.js 22.20 or newer, or 24.5 or newer.

## Next Steps

- [CLI Output](/cli/output) - the full JSON shape
- [Sources](/guide/sources) - what each source searches
- [plugin.delivery](https://plugin.delivery) - the plugin format Lyra generates configs for
