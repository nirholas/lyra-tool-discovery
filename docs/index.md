---
layout: home

hero:
  name: "Lyra Tool Discovery"
  text: "AI-powered tool discovery for the MCP ecosystem"
  tagline: Find crypto, DeFi and web3 MCP servers on GitHub and npm, and classify them with OpenAI or Anthropic
  image:
    src: /logo.svg
    alt: Lyra Tool Discovery
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: View on GitHub
      link: https://github.com/nirholas/lyra-tool-discovery

features:
  - icon: 🤖
    title: Multi-Provider AI
    details: Choose between OpenAI (gpt-4o by default) and Anthropic (Claude Sonnet 4 by default). The provider is picked from your environment variables unless you set it.
  - icon: 📦
    title: 8 Plugin Templates
    details: The AI picks one of the eight plugin.delivery templates, including MCP-HTTP, MCP-STDIO, OpenAPI and standalone, and writes its config.
  - icon: 🔍
    title: Smart Discovery
    details: Searches GitHub repositories and npm packages for crypto, DeFi and web3 MCP servers, then keeps the ones that show MCP support.
  - icon: ⚡
    title: CLI & API
    details: Use the CLI for quick discovery, with --json for scripts, or call the TypeScript API from your own code.
  - icon: 🔗
    title: Pipeline Friendly
    details: Results are plain JSON, so you can pipe them to jq, a script, or github-to-mcp.
  - icon: 🎯
    title: Reviewable Output
    details: Every result carries the AI's reasoning next to the template and config it chose, so you can check the call.
---

## Quick Example

```bash
# Install globally
pnpm add -g @nirholas/lyra-tool-discovery

# Set up AI provider
export ANTHROPIC_API_KEY="sk-ant-..."

# Discover MCP servers
lyra-discover discover --sources github --limit 5
```

## How It Works

```mermaid
graph LR
    A[Discovery] --> B[AI Analysis]
    B --> C[Template Selection]
    C --> D[Config Generation]
    D --> E[Your review]
```

1. **Discovery** - Searches GitHub and npm for crypto, DeFi and web3 MCP servers
2. **Analysis** - AI reads the README and package.json
3. **Selection** - Picks one of 8 plugin templates
4. **Generation** - Writes a plugin configuration for that template
5. **Hand-off** - You review the output and add it to plugin.delivery or SperaxOS yourself

## Part of the Plugin Ecosystem

<div class="ecosystem-grid">
  <a href="https://github.com/nirholas/github-to-mcp" class="ecosystem-card">
    <h3>🔄 github-to-mcp</h3>
    <p>Turn GitHub repositories into MCP servers</p>
  </a>
  
  <a href="https://plugin.delivery" class="ecosystem-card">
    <h3>📦 plugin.delivery</h3>
    <p>Plugin registry and delivery platform for SperaxOS</p>
  </a>
  
  <a href="https://github.com/nirholas/SperaxOS" class="ecosystem-card">
    <h3>🖥️ SperaxOS</h3>
    <p>The AI-powered operating system that consumes these plugins</p>
  </a>
</div>

## Supported Templates

| Template | Type | Use Case |
|----------|------|----------|
| `mcp-http` | MCP | Remote MCP servers with HTTP endpoints |
| `mcp-stdio` | MCP | Local npm packages via npx |
| `openapi` | OpenAPI | Existing APIs with OpenAPI specs |
| `standalone` | React | Interactive dashboards and UIs |
| `markdown` | Markdown | Rich formatted output |
| `basic` | Default | Simple API endpoints |
| `default` | Default | Configurable plugins with settings |
| `settings` | Default | User preference storage |

---

<div style="text-align: center; margin-top: 2rem;">
  <a href="/guide/getting-started" style="display: inline-block; padding: 0.75rem 1.5rem; background: var(--vp-c-brand-1); color: white; border-radius: 8px; text-decoration: none; font-weight: 600;">
    Get Started →
  </a>
</div>
