---
outline: deep
---

# Examples

Runnable TypeScript scripts live in the [`examples/`](https://github.com/nirholas/lyra-tool-discovery/tree/main/examples) directory. They import the package by name, the way your own code would, and `pnpm typecheck` checks them against the built library so they cannot drift from the API.

## Run them locally

```bash
git clone https://github.com/nirholas/lyra-tool-discovery
cd lyra-tool-discovery
pnpm install
pnpm build

# The AI step needs one key. The library does not read .env files.
export ANTHROPIC_API_KEY="sk-ant-..."   # or OPENAI_API_KEY

npx tsx examples/dry-run-mode.ts
```

`GITHUB_TOKEN` is optional and raises the GitHub search rate limit.

## The scripts

| Script | Needs an AI key | What it shows |
|--------|-----------------|---------------|
| `basic-discovery.ts` | yes | `ToolDiscovery.discover()` over GitHub and npm |
| `dry-run-mode.ts` | no | `dryRun: true`: real search and filters, no AI call |
| `search-sources.ts` | no | `GitHubSource` and `NpmSource` used directly |
| `analyze-single-repo.ts` | yes | `analyzeGitHubRepo(owner, repo)` |
| `analyze-npm-package.ts` | yes | `analyzeNpmPackage(name)` |
| `custom-ai-provider.ts` | yes | `AIConfig`, `getAvailableProviders()`, `getProviderInfo()` |
| `filter-by-template.ts` | yes | Grouping results by `decision.template` |
| `export-quick-import.ts` | yes | `generateQuickImport()` merged into one `mcpServers` file |
| `json-output.ts` | yes | Writing results to a JSON file |
| `batch-processing.ts` | yes | Analyzing several repositories with a pause between requests |
| `error-handling.ts` | no | `APIKeyError`, `RateLimitError`, `NetworkError`, `fetchWithRetry()` |

Each has a matching `pnpm example:*` script in `package.json`, for example `pnpm example:dry`.

## What the examples cannot do

- Only the `github` and `npm` sources exist, and their search terms are built in. There is no custom-query API. `search-sources.ts` shows the options you do have: the limit and, for GitHub, the maximum age.
- `discover()` logs progress with `console.log`. For clean JSON on stdout use the CLI with `--json`, see [Output Formats](/cli/output).
- The results are live GitHub and npm data, so they change between runs.

## Command-line recipes

For one-line CLI recipes (discover, analyze, `--json`, `--dry-run`) see the [examples page](/examples.md). For running discovery on a schedule see [GitHub Actions](/guide/github-actions).

## Next steps

Start with the [Basic Discovery tutorial](./basic-discovery).
