# Lyra Tool Discovery examples

Copy-paste commands for `lyra-discover`. See [Getting started](./getting-started.md) for install and API keys.

## Discover tools

```bash
# MCP servers from GitHub and npm, up to 10 per source
lyra-discover discover --sources github,npm --limit 10

# Dry run: list tools without calling an AI model (no API key needed)
lyra-discover discover --dry-run --limit 20

# GitHub only, repos pushed to within the last 6 months
lyra-discover discover --sources github --max-age 6 --limit 20
```

## Choose the AI provider

```bash
# Using OpenAI (the default when both keys are set)
export OPENAI_API_KEY="sk-..."

# Or using Anthropic
export ANTHROPIC_API_KEY="sk-ant-..."

# Force a provider and model for one run
lyra-discover discover --provider anthropic --model claude-sonnet-4-20250514
lyra-discover discover --provider openai --model gpt-4o

# Optional: GitHub token for higher rate limits
export GITHUB_TOKEN="ghp_..."
```

## Analyze one tool

```bash
# A GitHub repository
lyra-discover analyze-repo modelcontextprotocol servers

# An npm package
lyra-discover analyze-npm @modelcontextprotocol/server-github

# Which AI providers have keys set, and the 8 plugin templates
lyra-discover providers
lyra-discover templates
```

## JSON output

```bash
# stdout is one JSON document; progress logs go to stderr
lyra-discover discover --json --limit 10 > tools.json
jq '.[] | {name: .tool.name, template: .decision.template}' tools.json
```

`--json --dry-run` prints `[]`, because a dry run produces no analysis results.

## Output format

A `discover` run prints progress, then one config per analyzed tool. The tool names and counts depend on what the search returns.

```text
Discovering crypto/DeFi/web3 tools from: github, npm
Max age: 12 months
  Found 5 from github
  Found 3 from npm

Total discovered: 8 tools
Crypto-related: 6 tools
MCP-compatible: 5 tools

Analyzing: mcp-server-ethereum...
  Template: mcp-stdio
  Reasoning: Has MCP SDK dependency and bin entry for local execution
```

More examples, including the TypeScript library, are in the [README](https://github.com/nirholas/lyra-tool-discovery#readme).
