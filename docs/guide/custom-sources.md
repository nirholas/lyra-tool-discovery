# Adding a Source

Only two sources are implemented today: `github` and `npm`. `DiscoverySource` also lists `smithery`, `mcp-directory`, `openapi-directory` and `rapidapi`, but those values are reserved names. `ToolDiscovery` prints `Source "<name>" not yet implemented` and skips them.

The library has no plugin system and no runtime registration. You cannot pass your own source to `ToolDiscovery`, and the search terms in the built-in sources are not configurable. Adding a source means changing the library code, in a fork or a pull request. This page shows the three places to change.

## 1. Write the source class

A source is a class with a search method that returns `DiscoveredTool[]`. `GitHubSource` and `NpmSource` in `src/sources/` are the reference. Each tool needs a unique `id`, a `name`, a `description`, a `source` value and a `sourceUrl`. Set `hasMCPSupport` when you can tell the tool is an MCP server, because `discover()` drops everything without it.

```typescript
// src/sources/example.ts
import type { DiscoveredTool } from '../types.js';

export class ExampleSource {
  async searchMCPServers(limit = 10): Promise<DiscoveredTool[]> {
    const response = await fetch('https://registry.example.com/api/servers?limit=' + limit);
    if (!response.ok) {
      throw new Error(`Example registry error: ${response.status}`);
    }

    const servers = (await response.json()) as Array<{
      slug: string;
      title: string;
      summary: string;
      url: string;
    }>;

    return servers.map((server) => ({
      id: `example:${server.slug}`,
      name: server.title,
      description: server.summary,
      source: 'example',
      sourceUrl: server.url,
      hasMCPSupport: true,
    }));
  }
}
```

`registry.example.com` is a placeholder host for illustration. Point the fetch at the real API of the registry you are adding.

## 2. Add the name to `DiscoverySource`

In `src/types.ts`, add your source name to the `DiscoverySource` union, or reuse one of the reserved names (for example `smithery`) if that is the registry you are adding.

## 3. Wire it into `ToolDiscovery`

`ToolDiscovery.discoverFromSource()` in `src/index.ts` is a `switch` over the source name. Add a case that calls your class:

```typescript
case 'example':
  return this.example.searchMCPServers(limit);
```

Create the instance in the `ToolDiscovery` constructor next to `this.github` and `this.npm`. After that, `discover({ sources: ['example'] })` and the CLI flag `--sources example` work, because the CLI passes `--sources` straight through. Update the help text of that option in `src/cli.ts`, which lists `github,npm`.

## Guidelines

- Throw on a non-OK response. `discover()` catches the error per source, logs it, and carries on with the other sources.
- Respect rate limits. `GitHubSource` reads `GITHUB_TOKEN` for a higher limit. If your registry has a similar mechanism, read the token from an environment variable.
- Deduplicate by `id`, as `NpmSource` does with a `Set`, when your search runs several queries.
- Fetch the README or `package.json` when it is cheap, and put it in `readme` or `packageJson`: the AI step uses them to pick a template.
- Add a test beside `src/__tests__/github.test.ts` and `src/__tests__/npm.test.ts` that mocks `fetch`.

## Next steps

- [Discovery Sources](/guide/sources) for how the built-in sources search
- [Types](/api/types) for `DiscoveredTool` and `DiscoverySource`
