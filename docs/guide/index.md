# What is Lyra Tool Discovery?

Lyra Tool Discovery is a CLI and TypeScript library that searches GitHub and npm for crypto, DeFi and web3 MCP (Model Context Protocol) servers, analyzes them using OpenAI or Anthropic, and determines the best plugin template for integration with SperaxOS.

## The Problem It Solves

Building an ecosystem of plugins for AI assistants requires:

1. **Finding tools** - Searching through thousands of repositories and packages
2. **Understanding tools** - Reading documentation to understand capabilities
3. **Classifying tools** - Determining what type of plugin wrapper to use
4. **Generating configs** - Creating the correct configuration format

Doing this manually for hundreds of tools is tedious and error-prone. Lyra automates this entire process.

## How It Works

```mermaid
flowchart TB
    subgraph Discovery
        A[GitHub API] --> C[Tool Collection]
        B[npm Registry] --> C
    end
    
    subgraph Analysis
        C --> D[AI Analyzer]
        D --> E{Template Decision}
    end
    
    subgraph Output
        E --> F[mcp-http]
        E --> G[mcp-stdio]
        E --> H[openapi]
        E --> I[other templates...]
    end
```

1. **Discovery Phase** - Searches GitHub and npm for crypto, DeFi and web3 MCP tools
2. **Data Collection** - Fetches the README and package.json
3. **AI Analysis** - Sends structured data to OpenAI or Anthropic
4. **Template Decision** - AI selects from 8 plugin templates
5. **Config Generation** - Produces ready-to-use plugin configuration

## Who Should Use Lyra?

### Plugin Registry Maintainers
Automatically populate your registry with discovered tools instead of manually adding each one.

### Platform Developers
Integrate Lyra into your CI/CD pipeline to automatically detect and add new MCP servers.

### Tool Authors
Quickly generate the correct plugin configuration for your MCP server.

### Researchers
Analyze the MCP ecosystem to understand what tools are available.

## Prerequisites

- **Node.js 22.20+ or 24.5+** - Required runtime
- **pnpm/npm/yarn** - Package manager
- **AI API Key** - Either OpenAI or Anthropic
- **GitHub Token** (optional) - For higher API rate limits

## Key Features

### Multi-Source Discovery
- GitHub repository search
- npm package search
- Only these two sources are implemented. Adding another means changing the code, see [Adding a Source](/guide/custom-sources)

### AI Analysis
- Reads the README (first 2000 characters) and the package.json name, description, `bin` and keywords
- Marks a tool as MCP-compatible from signals such as the `mcp` topic or keyword, `mcp` in the name or README, or a dependency on `@modelcontextprotocol/sdk`
- Asks OpenAI or Anthropic to pick one of the eight templates and write its config

### 8 Plugin Templates
| Template | Description |
|----------|-------------|
| `mcp-http` | Remote MCP server via HTTP |
| `mcp-stdio` | Local MCP server via STDIO |
| `openapi` | OpenAPI/Swagger spec wrapper |
| `standalone` | Full React application |
| `markdown` | Rich text output |
| `basic` | Simple API endpoint |
| `default` | Plugin with settings UI |
| `settings` | User preferences storage |

### CLI and Programmatic API
- Quick CLI commands for immediate results
- Full TypeScript API for integration
- JSON output for piping to other tools

## Architecture

```
lyra-tool-discovery/
├── src/
│   ├── index.ts        # Main ToolDiscovery class
│   ├── ai.ts           # AIAnalyzer (OpenAI/Anthropic)
│   ├── cli.ts          # CLI commands
│   ├── types.ts        # TypeScript definitions
│   └── sources/
│       ├── github.ts   # GitHub API source
│       └── npm.ts      # npm Registry source
└── dist/               # Compiled output
```

## Next Steps

- [Getting Started](/guide/getting-started) - Install and run your first discovery
- [Configuration](/guide/configuration) - Learn about configuration options
- [Plugin Templates](/guide/plugin-templates) - Understand the 8 template types
- [CLI Reference](/cli/) - Full command documentation
