# Examples

Runnable scripts for `@nirholas/lyra-tool-discovery`. Each file imports the package by name, the way your own code would, and is typechecked against the built library by `pnpm typecheck:examples`.

## Setup

```bash
pnpm install
pnpm build
```

The AI step needs one key, exported in your shell (the library does not read `.env` files):

```bash
export OPENAI_API_KEY=...      # or ANTHROPIC_API_KEY
export GITHUB_TOKEN=...        # optional, raises the GitHub search rate limit
```

## The examples

| Script | Needs an AI key | What it shows |
|--------|-----------------|---------------|
| `basic-discovery.ts` | yes | `ToolDiscovery.discover()` over GitHub and npm |
| `dry-run-mode.ts` | no | `dryRun: true`: real search and filters, no AI call |
| `search-sources.ts` | no | `GitHubSource` and `NpmSource` used directly, with `limit` and `maxAgeMonths` |
| `analyze-single-repo.ts` | yes | `analyzeGitHubRepo(owner, repo)` |
| `analyze-npm-package.ts` | yes | `analyzeNpmPackage(name)` |
| `custom-ai-provider.ts` | yes | `AIConfig`, `getAvailableProviders()`, `getProviderInfo()` |
| `filter-by-template.ts` | yes | Grouping results by `decision.template` |
| `export-quick-import.ts` | yes | `generateQuickImport()` merged into one `mcpServers` file |
| `json-output.ts` | yes | Writing results to a JSON file |
| `batch-processing.ts` | yes | Analyzing several repositories with a pause between requests |
| `error-handling.ts` | no | `APIKeyError`, `RateLimitError`, `NetworkError`, `fetchWithRetry()` |

Run any of them with `npx tsx examples/<file>`, or with the matching script from `package.json`, for example `pnpm example:dry`.

## Limits worth knowing

- Only the `github` and `npm` sources are implemented. The search terms are built in; there is no custom-query API.
- `discover()` prints progress with `console.log`. For clean machine-readable output use the CLI with `--json`.
- Results depend on live GitHub and npm data, so the output differs between runs.
