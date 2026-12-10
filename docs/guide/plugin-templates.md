---
outline: deep
---

# Plugin Templates

Lyra classifies each tool into one of eight plugin templates from the plugin.delivery ecosystem and asks the AI to write a config for it. Lyra itself does not build or host plugins: the template name and config are the output, and you take them to plugin.delivery or SperaxOS.

## The eight templates

These are the names and descriptions Lyra sends to the AI. `lyra-discover templates` prints a similar table.

| Template | Type | Description | Use case |
|----------|------|-------------|----------|
| `mcp-http` | MCP | Remote MCP server with an HTTP endpoint | The tool has a publicly reachable MCP HTTP or SSE endpoint. Works in web and desktop. |
| `mcp-stdio` | MCP | Local MCP server run from the command line | An npm package that runs locally via `npx` or `node`. Needs a local install, desktop only. |
| `basic` | Default | Standard plugin with an API endpoint | Simple data lookups, basic REST APIs |
| `default` | Default | Plugin with a settings interface | Plugins that need user input such as API keys or options |
| `markdown` | Markdown | Plugin that renders rich formatted content | Formatted reports, documentation, styled output |
| `openapi` | OpenAPI | Plugin generated from an OpenAPI/Swagger spec | Existing APIs that have a spec |
| `settings` | Default | Plugin for storing user preferences | Personalized tools, saved configurations |
| `standalone` | Standalone | Complete interactive React application | Dashboards, complex UIs, data visualizations |

The TypeScript type is `PluginTemplate`, see [Types](/api/types#plugintemplate).

## How a template is chosen

For every tool, Lyra sends the AI the template descriptions above plus what it collected about the tool: name, description, source and URLs, author, license, the `Has MCP Support`, `Has OpenAPI` and `Has NPM Package` flags, a detected MCP config when there is one, the `package.json` name, description, `bin` and keywords, and the first 2000 characters of the README. See [what is sent](/api/ai-analyzer#what-is-sent-to-the-ai).

The prompt tells the AI to apply this priority:

1. The tool is an MCP server: `mcp-http` or `mcp-stdio`
2. The tool has an OpenAPI spec: `openapi`
3. The tool needs a complex UI: `standalone`
4. The tool outputs formatted content: `markdown`
5. The tool needs user configuration: `default` or `settings`
6. Otherwise: `basic`

The model makes the call, so the result is a judgment, not a rule engine. Read `decision.reasoning` for the explanation, and review `decision.config` before you use it. It is not validated against the template.

## Config shapes

A decision's `config` has one of two shapes.

### MCP templates: `CustomPlugin`

`mcp-http` and `mcp-stdio` produce a `CustomPlugin` whose `customParams.mcp` describes the connection.

HTTP:

```json
{
  "identifier": "example-mcp",
  "customParams": {
    "mcp": {
      "type": "http",
      "url": "https://mcp.example.com/mcp",
      "auth": { "type": "bearer", "token": "${EXAMPLE_API_KEY}" },
      "headers": { "X-Client": "lyra" }
    },
    "description": "What the server does"
  }
}
```

stdio:

```json
{
  "identifier": "example-mcp",
  "customParams": {
    "mcp": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@example/mcp-server"],
      "env": { "EXAMPLE_API_KEY": "${EXAMPLE_API_KEY}" }
    },
    "description": "What the server does"
  }
}
```

The values above are illustrative. The real ones come from the AI's reading of the tool. `auth` is optional, with `type` one of `none`, `bearer` or `oauth2`, and `args`, `env` and `headers` are optional too.

### Other templates: `PluginIndexEntry`

For the non-MCP templates the AI is asked for a plugin index entry:

```json
{
  "identifier": "example-plugin",
  "manifest": "https://example.com/manifest.json",
  "author": "author name",
  "meta": {
    "title": "Plugin Title",
    "description": "Plugin description",
    "avatar": "emoji or url",
    "tags": ["tag1", "tag2"]
  }
}
```

`manifest` is the URL of the plugin's `manifest.json`. Lyra does not generate or host that manifest.

The fields of both shapes are defined in [Types](/api/types#plugin-types).

## Quick Import

For MCP templates, `generateQuickImport()` (and the `Quick Import JSON` block the CLI prints) converts the config into the `mcpServers` format that SperaxOS and other MCP clients import:

```json
{
  "mcpServers": {
    "example-mcp": {
      "command": "npx",
      "args": ["-y", "@example/mcp-server"],
      "env": { "EXAMPLE_API_KEY": "${EXAMPLE_API_KEY}" }
    }
  }
}
```

It returns `null` for every non-MCP template. `examples/export-quick-import.ts` merges several results into one file.

## Choosing by hand

Lyra offers no flag to force a template. If you disagree with a decision, edit the JSON it produced: the config shapes above are all you need.

## Next steps

- [AI Providers](/guide/ai-providers)
- [Types](/api/types)
- [CLI Commands](/cli/commands)
