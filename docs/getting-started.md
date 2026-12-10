# Getting started with Lyra Tool Discovery

Lyra Tool Discovery (`lyra-discover`) is a CLI and TypeScript library that searches GitHub and npm for crypto, DeFi and web3 MCP servers, asks an OpenAI or Anthropic model to classify each one, and generates plugin.delivery plugin configurations.

## Requirements

- Node.js 22.20+ or 24.5+
- For AI classification: an `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`. A dry run needs none.
- Optional: a `GITHUB_TOKEN` to raise GitHub's search rate limit.

## Install

```bash
npm install -g @nirholas/lyra-tool-discovery
```

Or run without installing: `npx @nirholas/lyra-tool-discovery discover --dry-run`.

## First run

List what Lyra finds, with no AI calls and no API key:

```bash
lyra-discover discover --dry-run --limit 10
```

Classify tools and print their plugin configs:

```bash
export ANTHROPIC_API_KEY="sk-ant-..."   # or OPENAI_API_KEY
lyra-discover discover --limit 5
```

Analyze one repository or package, and save the result as JSON:

```bash
lyra-discover analyze-repo modelcontextprotocol servers --json > analysis.json
lyra-discover analyze-npm @modelcontextprotocol/server-github
```

Lyra reads settings from environment variables and flags only. It does not load a `.env` file or a config file.

## Next steps

- [Examples](./examples.md) has more commands and the output format.
- The [README](https://github.com/nirholas/lyra-tool-discovery#readme) is the complete reference, with an FAQ.
- Found a problem? [Open an issue](https://github.com/nirholas/lyra-tool-discovery/issues).
