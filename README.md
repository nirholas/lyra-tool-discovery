<div align="center"> 
   
# 🔮 Lyra Tool Discovery 
 
**AI-powered tool discovery for the MCP ecosystem**

[![npm](https://img.shields.io/npm/v/@nirholas/lyra-tool-discovery?style=flat-square)](https://www.npmjs.com/package/@nirholas/lyra-tool-discovery)

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)
[![AI Powered](https://img.shields.io/badge/AI-OpenAI%20%7C%20Anthropic-blueviolet?style=flat-square)](https://openai.com)

[Documentation](https://github.com/nirholas/lyra-tool-discovery/tree/main/docs) · [CLI Reference](#-cli-reference) · [Examples](#-examples) · [Contributing](#-contributing)

</div>

---
 
Lyra Tool Discovery (`lyra-discover`) is a CLI and TypeScript library that searches GitHub and npm for crypto, DeFi and web3 MCP servers, asks OpenAI or Anthropic models to classify each one, and outputs a ready-to-use plugin configuration.

```bash
npx @nirholas/lyra-tool-discovery discover --dry-run --limit 10
```

`--dry-run` lists what it finds without calling an AI model, so it needs no API key. Requires Node.js 22.20+ or 24.5+.

## 📖 Overview

**Lyra Tool Discovery** is an AI-powered automation tool designed specifically for the **crypto, DeFi, blockchain, and web3 ecosystem**. It solves the painful problem of manually discovering, evaluating, and integrating MCP (Model Context Protocol) servers into your crypto-focused applications. Instead of searching GitHub and npm by hand, reading READMEs and working out the right integration approach, Lyra does the first pass for you.

The tool searches GitHub and npm to find crypto-related MCP servers, APIs, and plugins. It filters results to focus exclusively on **blockchain, DeFi, web3, and cryptocurrency tooling** (including Ethereum, Solana, Bitcoin, wallets, tokens, NFTs, DEXs, staking, bridges, and more). Lyra then asks an AI model (OpenAI or Anthropic Claude) to analyze each discovered tool and generates a plugin configuration for it.

### 🪙 Crypto Focus

Lyra is optimized for discovering tools related to:

- **Blockchain Networks**: Ethereum, Solana, Bitcoin, Layer 2s, bridges
- **DeFi Protocols**: DEXs, lending, staking, yield farming, liquidity
- **Web3 Infrastructure**: Wallets, RPC providers, indexers, oracles
- **Token Standards**: ERC-20, ERC-721, NFTs, token swaps
- **Smart Contracts**: Development, auditing, deployment tools
- **On-chain Data**: Analytics, explorers, transaction tracking

Lyra is built for **crypto MCP ecosystem developers** who need to rapidly onboard new tools, **plugin marketplace operators** like plugin.delivery who curate crypto plugins, and **automation engineers** building CI/CD pipelines for DeFi tool discovery and deployment.

Lyra covers the discovery and classification step of a larger pipeline: `lyra-tool-discovery` → `github-to-mcp` → `plugin.delivery` → **SperaxOS users**.

---

## ✨ Features

<table>
<tr>
<td width="50%">

### 🤖 Multi-Provider AI

- **OpenAI**: GPT-4o, GPT-4-turbo, GPT-3.5-turbo
- **Anthropic**: Claude Sonnet 4, Claude Opus
- Provider auto-detection from environment variables
- Model selection with `--model` or `AI_MODEL`

</td>
<td width="50%">

### 📦 8 Plugin Templates

- `mcp-http`: Remote MCP servers (HTTP/SSE)
- `mcp-stdio`: Local MCP servers (stdio)
- `openapi`: REST API integrations
- `standalone`: Full React applications
- `markdown`: Rich text/documentation
- `default`: Configurable plugins
- `settings`: User preference plugins
- `basic`: Simple function plugins

</td>
</tr>
<tr>
<td width="50%">

### 🔍 Discovery Sources

- **GitHub**: Search repos, topics, READMEs
- **npm**: Package registry search
- 🔜 Smithery (MCP directory)
- 🔜 OpenAPI Directory
- 🔜 RapidAPI

</td>
<td width="50%">

### 🪙 Crypto Filtering

- **Keywords**: crypto, defi, blockchain, web3
- **Networks**: ethereum, solana, bitcoin
- **Protocols**: wallet, token, nft, dex, staking
- **Age Filter**: GitHub repos pushed within the last 12 months (`--max-age`)
- **Keyword filter**: name, description or README must match the list below

</td>
</tr>
<tr>
<td width="50%">

### 🖥️ CLI & Programmatic API

- Command-line interface (`lyra-discover`)
- Node.js/TypeScript library for automation
- `--json` output for scripts and CI
- Dry-run mode for testing
- Progress logs on stderr with `--json`

</td>
<td width="50%">

### 🧪 Testing & Validation

- `--dry-run` mode for safe testing
- List discovered tools without AI calls
- `--json` makes stdout a single JSON document

</td>
</tr>
<tr>
<td width="50%">

### 📤 Flexible Output

- Structured JSON for piping to other tools
- Quick Import format for SperaxOS
- Plugin manifests for plugin.delivery
- Console output with rich formatting

</td>
</tr>
</table>

---

## 🪙 Crypto Discovery Keywords

Lyra automatically filters discovery results to focus on crypto/DeFi/blockchain/web3 tools. The full list below filters results; a subset of the terms is also used to build the GitHub and npm search queries:

<details>
<summary><strong>View all supported keywords</strong></summary>

| Category | Keywords |
|----------|----------|
| **General** | crypto, cryptocurrency, defi, blockchain, web3 |
| **Networks** | ethereum, eth, solana, sol, bitcoin, btc, chain |
| **Tokens** | token, erc20, erc721, nft |
| **DeFi** | dex, swap, staking, yield, lending, liquidity, vault, bridge |
| **Infrastructure** | wallet, protocol, onchain, on-chain, smart contract |
| **Libraries** | web3.js, ethers, viem, wagmi, rainbowkit |
| **Protocols** | uniswap, aave, compound |

</details>

Tools that don't match any of these keywords are automatically filtered out, ensuring you only discover crypto-relevant MCP servers.

### Age Filtering

By default, Lyra only discovers GitHub repositories that were pushed to within the **last 12 months**. This favors actively maintained projects. The filter applies to GitHub results, not npm. Use `--max-age` to adjust:

```bash
# Only tools updated in the last 6 months
lyra-discover discover --max-age 6

# Only tools updated in the last 3 months (bleeding edge)
lyra-discover discover --max-age 3

# Tools up to 24 months old
lyra-discover discover --max-age 24
```

---

## Quick Start

### Installation

```bash
# Global install (recommended for CLI usage)
pnpm add -g @nirholas/lyra-tool-discovery

# Or with npm
npm install -g @nirholas/lyra-tool-discovery

# Or as a project dependency
pnpm add @nirholas/lyra-tool-discovery

# Or run directly with npx (no install)
npx @nirholas/lyra-tool-discovery discover --help
```

### Environment Setup

```bash
# Using OpenAI (default when both keys present)
export OPENAI_API_KEY="sk-..."

# Or using Anthropic
export ANTHROPIC_API_KEY="sk-ant-..."

# Optional: Force a specific provider
export AI_PROVIDER="anthropic"  # or "openai"

# Optional: Specify a model
export AI_MODEL="claude-sonnet-4-20250514"

# Optional: GitHub token for higher rate limits
export GITHUB_TOKEN="ghp_..."
```

Lyra reads these from the process environment only. It does not load a `.env` file. To use one, run `node --env-file=.env "$(which lyra-discover)" discover` or export the variables from your shell.

### First Discovery

```bash
# Discover MCP servers from GitHub and npm
lyra-discover discover --sources github,npm --limit 10

# Run in dry-run mode (no AI calls)
lyra-discover discover --dry-run --limit 20

# Analyze a specific GitHub repository
lyra-discover analyze-repo modelcontextprotocol servers

# Analyze an npm package
lyra-discover analyze-npm @modelcontextprotocol/server-github

# Print one JSON document on stdout (progress goes to stderr)
lyra-discover discover --json --limit 5 > tools.json

# Check available AI providers
lyra-discover providers

# View all plugin templates
lyra-discover templates
```

---

## 📖 CLI Reference

### Global Options

| Flag | Alias | Description | Default |
|------|-------|-------------|---------|
| `--version` | `-V` | Show version number | none |
| `--help` | `-h` | Show help | none |

`--provider` and `--model` are options of `discover`, `analyze-repo` and `analyze-npm`, not global flags.

### Commands

#### `discover`

Search for MCP tools and APIs across configured sources.

```bash
lyra-discover discover [options]
```

| Option | Alias | Description | Default |
|--------|-------|-------------|---------|
| `--sources` | `-s` | Comma-separated sources. Only `github` and `npm` are implemented | `github,npm` |
| `--limit` | `-l` | Maximum tools to request from each source, and to analyze in total | `5` |
| `--max-age` | `-a` | Maximum age in months for GitHub repos (by last push) | `12` |
| `--dry-run` | `-d` | List tools without AI analysis | `false` |
| `--json` | `-j` | Print results as a JSON array on stdout; progress goes to stderr | `false` |
| `--provider` | `-p` | AI provider to use | Auto-detect |
| `--model` | `-m` | AI model to use | Provider default |

**Examples:**

```bash
# Discover crypto MCP tools from GitHub only, limit 10 results
lyra-discover discover --sources github --limit 10

# Find tools updated in the last 6 months only
lyra-discover discover --max-age 6 --limit 20

# Dry run to preview what would be analyzed
lyra-discover discover --dry-run --sources npm --limit 20

# Use Anthropic Claude for analysis
lyra-discover discover --provider anthropic --model claude-sonnet-4-20250514

# Use OpenAI GPT-4o for analysis
lyra-discover discover --provider openai --model gpt-4o

# Machine-readable output
lyra-discover discover --json --limit 10 | jq '.[].tool.name'
```

With `--json`, the results array is printed to stdout. `--json --dry-run` prints `[]` because a dry run produces no analysis results.

**Example Output:**

```
🔍 Discovering crypto/DeFi/web3 tools from: github, npm
📅 Max age: 12 months
  Found 5 from github
  Found 3 from npm

📊 Total discovered: 8 tools
🪙 Crypto-related: 6 tools
🔌 MCP-compatible: 5 tools

🤖 Analyzing: mcp-server-ethereum...
  Template: mcp-stdio
  Reasoning: Has MCP SDK dependency and bin entry for local execution

✅ Analyzed 5 tools

📦 Generated Configs:

--- mcp-server-ethereum ---
Template: mcp-stdio
Config: {
  "identifier": "mcp-server-ethereum",
  "customParams": {
    "mcp": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "mcp-server-ethereum"]
    }
  }
}
```

---

#### `analyze-repo`

Analyze a specific GitHub repository.

```bash
lyra-discover analyze-repo <owner> <repo> [options]
```

| Argument | Description |
|----------|-------------|
| `owner` | GitHub repository owner/organization |
| `repo` | Repository name |

| Option | Alias | Description |
|--------|-------|-------------|
| `--json` | `-j` | Print the result as JSON on stdout; progress goes to stderr |
| `--provider` | `-p` | AI provider to use |
| `--model` | `-m` | AI model to use |

**Examples:**

```bash
# Analyze the official MCP GitHub server
lyra-discover analyze-repo modelcontextprotocol servers

# Analyze with specific model
lyra-discover analyze-repo modelcontextprotocol servers --provider openai --model gpt-4o

# Save the result as JSON
lyra-discover analyze-repo modelcontextprotocol servers --json > analysis.json
```

**Example Output:**

```
🔍 Fetching modelcontextprotocol/servers...
🤖 Analyzing...

✅ Analysis complete:
  Template: mcp-stdio
  Reasoning: Repository contains multiple MCP servers with bin entries, using @modelcontextprotocol/sdk

📋 Quick Import JSON:
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"]
    }
  }
}
```

---

#### `analyze-npm`

Analyze a specific npm package.

```bash
lyra-discover analyze-npm <package> [options]
```

| Argument | Description |
|----------|-------------|
| `package` | npm package name (with or without scope) |

| Option | Alias | Description |
|--------|-------|-------------|
| `--json` | `-j` | Print the result as JSON on stdout; progress goes to stderr |
| `--provider` | `-p` | AI provider to use |
| `--model` | `-m` | AI model to use |

**Examples:**

```bash
# Analyze official MCP server packages
lyra-discover analyze-npm @modelcontextprotocol/server-github
lyra-discover analyze-npm @modelcontextprotocol/server-filesystem
lyra-discover analyze-npm @modelcontextprotocol/server-slack

# Analyze community packages
lyra-discover analyze-npm mcp-server-sqlite --json
```

---

#### `providers`

Show available AI providers based on configured environment variables.

```bash
lyra-discover providers
```

**Example Output (with keys configured):**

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

**Example Output (no keys):**

```
🤖 AI Provider Configuration

Available providers (based on env vars):
  ⚠️  No API keys found!

Set one of these environment variables:
  - OPENAI_API_KEY     → Use OpenAI (gpt-4o, gpt-4-turbo, etc.)
  - ANTHROPIC_API_KEY  → Use Anthropic (claude-sonnet-4-20250514, etc.)
```

---

#### `templates`

Display all available plugin templates with descriptions.

```bash
lyra-discover templates
```

**Output:**

```
╔═══════════════════════════════════════════════════════════════════════════════╗
║                     plugin.delivery Plugin Templates                          ║
╠════════════╦════════════╦═══════════════════════════════════════════════════════╣
║ Template   ║ Type       ║ Description                   ║ Use Case           ║
╠════════════╬════════════╬═══════════════════════════════╬════════════════════╣
║ basic      ║ Default    ║ Standard plugin with API      ║ Simple data lookups║
║ default    ║ Default    ║ Plugin with settings UI       ║ Configurable tools ║
║ markdown   ║ Markdown   ║ Rich text output              ║ Formatted reports  ║
║ openapi    ║ OpenAPI    ║ Auto-generated from spec      ║ Existing APIs      ║
║ settings   ║ Default    ║ Plugin with user preferences  ║ Personalized tools ║
║ standalone ║ Standalone ║ Full React application        ║ Interactive UIs    ║
╠════════════╬════════════╬═══════════════════════════════╬════════════════════╣
║ mcp-http   ║ MCP        ║ Streamable HTTP MCP server    ║ Remote MCP tools   ║
║ mcp-stdio  ║ MCP        ║ STDIO-based MCP server        ║ Local npm MCP      ║
╚════════════╩════════════╩═══════════════════════════════╩════════════════════╝
```

---

## 🔧 Programmatic API

Use Lyra as a library in your Node.js/TypeScript projects:

```typescript
import { 
  ToolDiscovery, 
  GitHubSource, 
  NpmSource,
  AIAnalyzer 
} from '@nirholas/lyra-tool-discovery';

// Initialize with default settings (auto-detect AI provider)
const discovery = new ToolDiscovery();

// Or with specific configuration
const discovery = new ToolDiscovery({
  provider: 'anthropic',
  model: 'claude-sonnet-4-20250514',
  apiKey: process.env.ANTHROPIC_API_KEY // Optional, uses env var by default
});

// Discover from all sources
const results = await discovery.discover({
  sources: ['github', 'npm'],
  limit: 20,
  dryRun: false
});

// Process results
for (const result of results) {
  console.log(`Tool: ${result.tool.name}`);
  console.log(`Template: ${result.decision.template}`);
  console.log(`Config:`, result.generated.pluginConfig);
}

// Analyze a specific GitHub repo
const repoResult = await discovery.analyzeGitHubRepo('owner', 'repo');
console.log(repoResult?.decision.template);

// Analyze a specific npm package
const npmResult = await discovery.analyzeNpmPackage('@scope/package-name');
console.log(npmResult?.decision.template);
```

### Using Individual Components

```typescript
import { GitHubSource, NpmSource, AIAnalyzer } from '@nirholas/lyra-tool-discovery';

// Use GitHub source directly
const github = new GitHubSource(process.env.GITHUB_TOKEN);
const mcpTools = await github.searchMCPServers(10);
const openApiTools = await github.searchOpenAPISpecs(10);
const specificRepo = await github.getRepo('owner', 'repo');

// Use npm source directly
const npm = new NpmSource();
const npmTools = await npm.searchMCPServers(10);
const specificPackage = await npm.getPackageAsTool('@modelcontextprotocol/server-github');

// Use AI analyzer directly
const ai = new AIAnalyzer({ provider: 'openai', model: 'gpt-4o' });
const decision = await ai.analyzeAndDecide(discoveredTool);
const quickImport = ai.generateQuickImport(decision);
```

### Type Definitions

```typescript
import type {
  // Discovery types
  DiscoveredTool,
  DiscoveryResult,
  DiscoverySource,
  
  // Template types
  PluginTemplate,
  TemplateDecision,
  
  // MCP types
  MCPConnection,
  MCPHttpConnection,
  MCPStdioConnection,
  MCPAuthConfig,
  
  // Plugin types
  CustomPlugin,
  PluginManifest,
  PluginIndexEntry,
  MCPQuickImportConfig
} from '@nirholas/lyra-tool-discovery';
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          LYRA TOOL DISCOVERY                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌────────────────┐     ┌────────────────┐     ┌────────────────────────┐  │
│  │    Sources     │     │  AI Analyzer   │     │   Template Engine      │  │
│  ├────────────────┤     ├────────────────┤     ├────────────────────────┤  │
│  │                │     │                │     │                        │  │
│  │ • GitHub API   │────▶│ • OpenAI       │────▶│ • basic                │  │
│  │   - Repos      │     │   - GPT-4o     │     │ • default              │  │
│  │   - Topics     │     │   - GPT-4-turbo│     │ • markdown             │  │
│  │   - READMEs    │     │                │     │ • openapi              │  │
│  │                │     │ • Anthropic    │     │ • settings             │  │
│  │ • npm Registry │     │   - Claude     │     │ • standalone           │  │
│  │   - Packages   │     │   - Sonnet     │     │ • mcp-http             │  │
│  │   - Keywords   │     │   - Opus       │     │ • mcp-stdio            │  │
│  │                │     │                │     │                        │  │
│  └────────────────┘     └────────────────┘     └────────────────────────┘  │
│          │                      │                         │                │
│          │                      │                         │                │
│          ▼                      ▼                         ▼                │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         Discovery Result                            │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  {                                                                  │   │
│  │    tool: DiscoveredTool,     // Source metadata                     │   │
│  │    decision: TemplateDecision, // AI analysis result                │   │
│  │    generated: {                                                     │   │
│  │      pluginConfig: CustomPlugin | PluginIndexEntry                  │   │
│  │    }                                                                │   │
│  │  }                                                                  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                       │
│                                    ▼                                       │
│                    ┌───────────────────────────────┐                       │
│                    │        Output Formats         │                       │
│                    ├───────────────────────────────┤                       │
│                    │ • JSON (for pipelines)        │                       │
│                    │ • Quick Import (SperaxOS)     │                       │
│                    │ • Plugin Manifests            │                       │
│                    │ • Console (human-readable)    │                       │
│                    └───────────────────────────────┘                       │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📋 Plugin Templates

Lyra analyzes tools and automatically selects from 8 plugin templates:

| Template | Transport | Type | Use Case | AI Selection Criteria |
|----------|-----------|------|----------|----------------------|
| `mcp-http` | HTTP/SSE | MCP | Remote MCP servers | Has MCP SDK + HTTP server code, publicly accessible URL |
| `mcp-stdio` | stdio | MCP | Local MCP servers | Has MCP SDK + `bin` entry in package.json, runs via npx |
| `openapi` | HTTP | OpenAPI | REST API integrations | Has OpenAPI/Swagger spec file or documentation |
| `standalone` | none | Standalone | Interactive applications | Needs complex UI, React components, data visualization |
| `markdown` | none | Markdown | Documentation/content | Outputs formatted text, reports, documentation |
| `default` | none | Default | Configurable plugins | Needs settings UI, configuration options |
| `settings` | none | Default | User preferences | Stores user preferences, personalization |
| `basic` | none | Default | Simple functions | Simple data lookups, basic API calls |

### AI Decision Priority

The AI follows this priority order when selecting templates:

1. **MCP Detection** → If tool uses `@modelcontextprotocol/sdk`:
   - Has HTTP server → `mcp-http`
   - Has bin entry → `mcp-stdio`
2. **OpenAPI Detection** → If has `openapi.json/yaml` or Swagger spec → `openapi`
3. **Complex UI** → If needs interactive dashboard → `standalone`
4. **Formatted Output** → If outputs rich text/markdown → `markdown`
5. **Configuration** → If needs user settings → `default` or `settings`
6. **Default** → Simple function → `basic`

---

## 🔗 Integration Pipeline

Lyra Tool Discovery is part of a larger automation toolchain for the SperaxOS ecosystem:

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │     │                 │
│  lyra-discover  │────▶│  github-to-mcp  │────▶│ plugin.delivery │────▶│    SperaxOS     │
│                 │     │                 │     │                 │     │                 │
│  Discovery &    │     │   Conversion    │     │   Marketplace   │     │   End Users     │
│   Analysis      │     │                 │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘     └─────────────────┘
```

1. **Discovery** (this tool): Finds tools on GitHub/npm, analyzes with AI, generates configs
2. **Conversion**: [github-to-mcp](https://github.com/nirholas/github-to-mcp) converts repos to MCP servers
3. **Registry**: [plugin.delivery](https://github.com/nirholas/plugin.delivery) hosts the plugin marketplace
4. **Consumption**: SperaxOS users discover and install plugins

### Automated PR Workflow

You can set up a GitHub Action to automate the entire pipeline:

```yaml
# .github/workflows/discover-tools.yml
name: Discover New Tools

on:
  schedule:
    - cron: '0 0 * * *'  # Daily at midnight
  workflow_dispatch:

jobs:
  discover:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '22'
      
      - name: Install Lyra
        run: npm install -g @nirholas/lyra-tool-discovery
      
      - name: Discover new MCP servers
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        run: |
          lyra-discover discover --json \
            --sources github,npm \
            --limit 50 \
            > discovered-tools.json
      
      - name: Create PR with new tools
        uses: peter-evans/create-pull-request@v5
        with:
          title: '🔮 New tools discovered by Lyra'
          body: 'Automated discovery run found new MCP servers and APIs.'
          branch: lyra/discovered-tools
```

---

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key | `sk-...` |
| `ANTHROPIC_API_KEY` | Anthropic API key | `sk-ant-...` |
| `AI_PROVIDER` | Force specific provider | `openai` or `anthropic` |
| `AI_MODEL` | Override default model | `gpt-4o`, `claude-sonnet-4-20250514` |
| `GITHUB_TOKEN` | GitHub token for higher rate limits | `ghp_...` |

### Configuration Files

Lyra has no configuration file and does not read `.env`. All settings come from the environment variables above and the command-line flags. Flags override environment variables. See [docs/cli/configuration.md](docs/cli/configuration.md).

---

## 📚 Examples

### Example 1: Discover and Save Results

```bash
# Discover tools and save to file
lyra-discover discover --json --sources github,npm --limit 20 > tools.json

# Parse with jq
cat tools.json | jq '.[] | {name: .tool.name, template: .decision.template}'
```

### Example 2: Batch Analyze Repositories

```bash
# Create a list of repos to analyze
repos=(
  "modelcontextprotocol/servers"
  "modelcontextprotocol/typescript-sdk"
)

# Analyze each repo
for repo in "${repos[@]}"; do
  owner=$(echo $repo | cut -d'/' -f1)
  name=$(echo $repo | cut -d'/' -f2)
  lyra-discover analyze-repo $owner $name
  echo "---"
done
```

### Example 3: Analyze npm Packages in CI

```typescript
// scripts/analyze-packages.ts
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

const packages = [
  '@modelcontextprotocol/server-github',
  '@modelcontextprotocol/server-filesystem',
  '@modelcontextprotocol/server-slack',
];

async function main() {
  const discovery = new ToolDiscovery({ provider: 'openai' });
  
  for (const pkg of packages) {
    const result = await discovery.analyzeNpmPackage(pkg);
    if (result) {
      console.log(JSON.stringify({
        package: pkg,
        template: result.decision.template,
        config: result.generated.pluginConfig
      }, null, 2));
    }
  }
}

main();
```

### Example 4: Custom Source Integration

```typescript
import { AIAnalyzer, type DiscoveredTool } from '@nirholas/lyra-tool-discovery';

// Create a custom discovered tool
const customTool: DiscoveredTool = {
  id: 'custom:my-tool',
  name: 'my-custom-mcp-server',
  description: 'A custom MCP server for my application',
  source: 'github',
  sourceUrl: 'https://github.com/myorg/my-tool',
  hasMCPSupport: true,
  hasNpmPackage: true,
  readme: '# My Tool\n\nAn MCP server that does X, Y, Z...',
  packageJson: {
    name: 'my-custom-mcp-server',
    bin: { 'my-mcp': './dist/cli.js' },
    dependencies: { '@modelcontextprotocol/sdk': '^1.0.0' }
  }
};

// Analyze with AI
const ai = new AIAnalyzer({ provider: 'anthropic' });
const decision = await ai.analyzeAndDecide(customTool);
console.log(`Template: ${decision.template}`);
console.log(`Reasoning: ${decision.reasoning}`);
```

### Example 5: Dry Run with Filtering

```bash
# Discover in dry-run mode to see what would be analyzed
lyra-discover discover --dry-run --sources github --limit 50

# Output:
# [DRY RUN] Would analyze: mcp-server-github
#   Source: github
#   URL: https://github.com/modelcontextprotocol/servers
#   MCP: Yes
# ...
```

### Example 6: Generate Quick Import for SperaxOS

```typescript
import { ToolDiscovery, AIAnalyzer } from '@nirholas/lyra-tool-discovery';

const discovery = new ToolDiscovery();
const result = await discovery.analyzeNpmPackage('@modelcontextprotocol/server-github');

// The quick import format can be directly pasted into SperaxOS
if (result) {
  const ai = new AIAnalyzer();
  console.log('Add this to your MCP configuration:');
  console.log(ai.generateQuickImport(result.decision));
}
```

---

## 🤝 Contributing

We welcome contributions! Here's how to get started:

### Development Setup

```bash
# Clone the repository
git clone https://github.com/nirholas/lyra-tool-discovery.git
cd lyra-tool-discovery

# Install dependencies
pnpm install

# Install with the lockfile (Node.js 22.20+ or 24.5+)
pnpm install --frozen-lockfile

# Run in development mode (no API key needed for --dry-run)
pnpm dev discover --dry-run

# Type-check, build and test
pnpm typecheck
pnpm build
pnpm test
```

### Code Style

- We use **TypeScript** with strict mode (`pnpm typecheck`)
- Write **JSDoc comments** for public APIs
- Follow **conventional commits** for commit messages

### Pull Request Process

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Add tests if applicable
5. Run `pnpm typecheck`, `pnpm build` and `pnpm test`
6. Commit with conventional commit message: `feat: add amazing feature`
7. Push to your fork: `git push origin feature/amazing-feature`
8. Open a Pull Request

### Areas for Contribution

- 🔌 **New Sources**: Add support for Smithery, OpenAPI Directory, RapidAPI
- 🤖 **AI Providers**: Add support for Gemini, Mistral, local models
- 📝 **Documentation**: Improve examples, add tutorials
- 🧪 **Testing**: Add unit tests, integration tests
- 🐛 **Bug Fixes**: Check the issues tab

---

## FAQ

### What is Lyra Tool Discovery?
A command-line tool (`lyra-discover`) and Node.js library that finds Model Context Protocol servers and APIs on GitHub and npm, filters them to crypto, DeFi, blockchain and web3 tooling, and uses an AI model to pick one of 8 plugin templates and generate the config.

### Is Lyra itself an MCP server?
No. Lyra discovers and classifies MCP servers. It runs as a CLI or is imported as a library; it does not expose MCP tools.

### Which AI providers does it support?
OpenAI and Anthropic. Set `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`. If both are set, OpenAI is used unless `AI_PROVIDER=anthropic` or `--provider anthropic` is given. Default models are `gpt-4o` and `claude-sonnet-4-20250514`; override with `AI_MODEL` or `--model`.

### Does it need an API key?
Classification needs an `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`. `--dry-run` needs none: it lists discovered tools without calling an AI model. `GITHUB_TOKEN` is optional and only raises GitHub's rate limit.

### What does it cost?
Lyra has no usage fee of its own. Each tool it analyzes makes AI calls billed by your OpenAI or Anthropic account, and `--dry-run` makes none. GitHub and npm searches are free. The license terms are in the last FAQ answer.

### Can I get JSON output?
Yes. Add `--json` to `discover`, `analyze-repo` or `analyze-npm`. Stdout then holds one JSON document and all progress logs go to stderr, so `> file.json` and `| jq` work.

### Where does it search?
GitHub (repositories) and npm (package registry), chosen with `--sources github,npm`. `GITHUB_TOKEN` is optional and raises GitHub's rate limit.

### How does it decide a tool is crypto-related?
It keeps only results whose name, description or first 5,000 characters of README match a fixed keyword list (crypto, defi, blockchain, web3, ethereum, solana, bitcoin, wallet, dex and others; see [Crypto Discovery Keywords](#-crypto-discovery-keywords)), updated within the last 12 months by default (`--max-age`).

### Which Node.js versions are supported?
Node.js 22.20+ or 24.5+, as declared in `engines`.

### What license is it under?
The `LICENSE` file reads "All rights reserved": the software is proprietary and may not be used, copied, modified or distributed without the copyright owner's written permission. It is published on npm and GitHub, but that is not a grant of rights. Ask the owner, [nirholas](https://github.com/nirholas), for permission before using it.

---

## 🔗 Related Projects

| Project | Description |
|---------|-------------|
| [github-to-mcp](https://github.com/nirholas/github-to-mcp) | Convert GitHub repos to MCP servers |
| [plugin.delivery](https://github.com/nirholas/plugin.delivery) | Plugin marketplace for SperaxOS |
| [SperaxOS](https://sperax.io) | AI-native operating system |
| [lyra-registry](https://github.com/nirholas/lyra-registry) | Curated registry of discovered plugins |
| [UCAI](https://github.com/nirholas/ucai) | Universal Context AI framework |
| [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) | Official Model Context Protocol SDK |

---

## 📄 License

Copyright 2026 nirholas. All rights reserved. This software is proprietary and may not be used, copied, modified, distributed, translated, or made available to any third party without the express written permission of the copyright owner. See [LICENSE](LICENSE).

---

## 🙏 Credits

- Made by [nirholas](https://github.com/nirholas) for the [Model Context Protocol](https://modelcontextprotocol.io) ecosystem
- Powered by [OpenAI](https://openai.com) and [Anthropic](https://anthropic.com)
- Inspired by the need to automate plugin discovery for SperaxOS

---

<div align="center">

**[⬆ Back to Top](#-lyra-tool-discovery)**

</div>


## Documentation

Full documentation site: **https://lyra-tool-discovery.modelcontextprotocol.name/**

- [Getting started](docs/getting-started.md) covers install and first run.
- [Examples](docs/examples.md) has copy-paste snippets.

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=nirholas/lyra-tool-discovery&type=Date)](https://www.star-history.com/#nirholas/lyra-tool-discovery&Date)

<!-- nirholas:watermark -->

---

<p align="center">
  Built by <a href="https://github.com/nirholas"><b>nirholas</b></a> · <a href="https://x.com/nichxbt">@nichxbt</a> · <a href="https://github.com/nirholas">github.com/nirholas</a>
</p>

<!-- /nirholas:watermark -->
