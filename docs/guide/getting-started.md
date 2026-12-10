# Getting Started

This guide will walk you through installing Lyra Tool Discovery and running your first discovery.

## Installation

::: code-group

```bash [pnpm]
pnpm add -g @nirholas/lyra-tool-discovery
```

```bash [npm]
npm install -g @nirholas/lyra-tool-discovery
```

```bash [yarn]
yarn global add @nirholas/lyra-tool-discovery
```

```bash [bun]
bun add -g @nirholas/lyra-tool-discovery
```

:::

Verify the installation:

```bash
lyra-discover --version
```

## Environment Setup

Lyra requires an AI provider API key. Set up at least one:

### OpenAI

```bash
export OPENAI_API_KEY="sk-..."
```

Get your key from [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

### Anthropic

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
```

Get your key from [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys)

### Optional: GitHub Token

For higher rate limits when searching GitHub:

```bash
export GITHUB_TOKEN="ghp_..."
```

Create a token at [github.com/settings/tokens](https://github.com/settings/tokens)

::: tip
Lyra picks the provider from `AI_PROVIDER`, else from whichever key is set. If both are set, OpenAI is used. Override with `--provider anthropic`. See [AI Providers](/guide/ai-providers).
:::

Environment variables must be exported in your shell. A `.env` file is not loaded.

## Check Provider Status

Verify your AI provider configuration:

```bash
lyra-discover providers
```

Expected output with both keys set:

```
🤖 AI Provider Configuration

Available providers (based on env vars):
  ✅ openai
  ✅ anthropic

Override with env vars or CLI flags:
  AI_PROVIDER=openai|anthropic
  AI_MODEL=gpt-4o|claude-sonnet-4-20250514|etc.
  --provider openai --model gpt-4o
```

## Your First Discovery

### Dry Run (No AI)

Start with a dry run to see which tools would be analyzed. It needs no AI key:

```bash
lyra-discover discover --dry-run --sources npm --limit 2
```

This searches npm, applies the crypto and MCP filters, and skips the AI step:

```
🤖 AI Provider: anthropic (claude-sonnet-4-20250514)
🔍 Discovering crypto/DeFi/web3 tools from: npm
📅 Max age: 12 months
  Found 2 from npm

📊 Total discovered: 2 tools
🪙 Crypto-related: 2 tools
🔌 MCP-compatible: 2 tools

[DRY RUN] Would analyze: @jasonruan/mcp-crypto-tools
  Source: npm
  URL: https://www.npmjs.com/package/@jasonruan/mcp-crypto-tools
  MCP: Yes
```

The first line is the provider that would be used. The tools are live search results, so yours will differ.

### Full Discovery

Run with AI analysis (needs an API key):

```bash
lyra-discover discover --sources npm --limit 3
```

For each tool the output has this shape:

```
🤖 Analyzing: <tool name>...
  Template: mcp-stdio
  Reasoning: <the AI's explanation>
  Quick Import:
{ ...mcpServers JSON... }
```

When all tools are done it prints `✅ Analyzed N tools` and a `📦 Generated Configs:` block with the template and the full plugin config of each tool. Add `--json` to get the results as a JSON array on stdout instead (progress goes to stderr).

## Analyze a Specific Repository

Analyze a single GitHub repository:

```bash
lyra-discover analyze-repo modelcontextprotocol servers
```

Output:

```
🔍 Fetching modelcontextprotocol/servers...
🤖 Analyzing...

✅ Analysis complete:
  Template: <template chosen by the AI>
  Reasoning: <the AI's explanation>

📋 Quick Import JSON:
{ ...printed only for MCP templates... }
```

The command exits with code 1 when the repository is not found.

## Analyze an npm Package

Analyze a specific npm package:

```bash
lyra-discover analyze-npm @modelcontextprotocol/server-memory
```

It prints the same shape of output as `analyze-repo`.

## Understanding the Output

Each analyzed tool produces:

| Field | Description |
|-------|-------------|
| `template` | One of 8 plugin templates |
| `reasoning` | AI's explanation for the choice |
| `config` | Plugin configuration for that template |

The config comes from the AI and is not validated against the template, so review it before you use it.

### Template Types

| Template | When Used |
|----------|-----------|
| `mcp-http` | Tool has an HTTP MCP endpoint |
| `mcp-stdio` | npm package runs via npx/node |
| `openapi` | Has OpenAPI/Swagger spec |
| `standalone` | Needs complex React UI |
| `markdown` | Outputs formatted text |
| `basic` | Simple API endpoint |
| `default` | Needs settings UI |
| `settings` | Stores user preferences |

## Next Steps

- [Configuration](/guide/configuration) - Environment variables and flags
- [AI Providers](/guide/ai-providers) - Configure OpenAI vs Anthropic
- [CLI Commands](/cli/commands) - Full command reference
- [Examples](/examples/) - Runnable examples
