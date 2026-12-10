# API Overview

Use Lyra Tool Discovery as a library in your TypeScript or JavaScript projects. The package is ESM-only and needs Node.js `^22.20.0 || >=24.5.0`.

## Installation

::: code-group

```bash [pnpm]
pnpm add @nirholas/lyra-tool-discovery
```

```bash [npm]
npm install @nirholas/lyra-tool-discovery
```

```bash [yarn]
yarn add @nirholas/lyra-tool-discovery
```

:::

## Basic Usage

```typescript
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

// Create an instance with an optional AI config
const discovery = new ToolDiscovery({
  provider: 'anthropic',
  model: 'claude-sonnet-4-20250514'
});

// Discover tools
const results = await discovery.discover({
  sources: ['github', 'npm'],
  limit: 10
});

// Process results
for (const result of results) {
  console.log(`${result.tool.name}: ${result.decision.template}`);
}
```

`discover()` writes progress to the console with `console.log`. For clean machine-readable output, use the CLI with `--json`.

## Exports

Everything comes from the package root.

```typescript
import {
  // Classes
  ToolDiscovery,
  AIAnalyzer,
  GitHubSource,
  NpmSource,

  // Helpers
  getAvailableProviders,
  withRetry,
  fetchWithRetry,
  sleep,
  calculateBackoff,

  // Errors
  LyraError,
  APIKeyError,
  RateLimitError,
  NetworkError,
  AnalysisError,
  AIResponseError,
  ValidationError,
  isRateLimitError,
  isRetryableError,
  getRetryAfter,
} from '@nirholas/lyra-tool-discovery';

import type {
  AIConfig,
  AIProvider,
  DiscoveryOptions,
  DiscoveredTool,
  DiscoveryResult,
  TemplateDecision,
  PluginTemplate,
  DiscoverySource,
  CustomPlugin,
  PluginIndexEntry,
} from '@nirholas/lyra-tool-discovery';
```

The package also exports the Zod schemas in `schemas.ts` for validating AI output. The CLI ships as the `lyra-discover` binary.

## Quick Examples

### Analyze a GitHub repository

```typescript
const discovery = new ToolDiscovery();

const result = await discovery.analyzeGitHubRepo('modelcontextprotocol', 'servers');

if (result) {
  console.log(`Template: ${result.decision.template}`);
  console.log(`Config: ${JSON.stringify(result.generated.pluginConfig)}`);
}
```

### Analyze an npm package

```typescript
const result = await discovery.analyzeNpmPackage('@modelcontextprotocol/server-memory');

if (result) {
  console.log(`Template: ${result.decision.template}`);
}
```

### Use AIAnalyzer directly

```typescript
import { AIAnalyzer } from '@nirholas/lyra-tool-discovery';

const analyzer = new AIAnalyzer({ provider: 'openai', model: 'gpt-4o' });

const decision = await analyzer.analyzeAndDecide(tool); // tool: DiscoveredTool
const quickImport = analyzer.generateQuickImport(decision); // string | null
```

### Use the sources directly

```typescript
import { GitHubSource, NpmSource } from '@nirholas/lyra-tool-discovery';

const github = new GitHubSource(process.env.GITHUB_TOKEN);
const npm = new NpmSource();

const githubTools = await github.searchMCPServers(10, 12); // limit, max age in months
const npmTools = await npm.searchMCPServers(10);
```

The search terms are built in and not configurable. The results are candidates: check `hasMCPSupport` on each tool.

## Errors

`APIKeyError` is thrown the first time an analysis needs an AI client and no key is available for the selected provider. The `analyzeGitHubRepo()` and `analyzeNpmPackage()` methods let it propagate. `discover()` catches errors per source and per tool, logs them, and carries on, so it rarely throws.

```typescript
import { ToolDiscovery, APIKeyError, LyraError } from '@nirholas/lyra-tool-discovery';

try {
  const result = await new ToolDiscovery().analyzeNpmPackage('mcp-crypto-price');
  console.log(result?.decision.template);
} catch (error) {
  if (error instanceof APIKeyError) {
    console.error(error.message); // names the environment variable to set
  } else if (error instanceof LyraError) {
    console.error(`${error.code}: ${error.message}`);
  } else {
    throw error;
  }
}
```

| Class | `code` | Extra fields |
|-------|--------|--------------|
| `LyraError` | any string you pass | `cause?` |
| `APIKeyError` | `API_KEY_ERROR` | none |
| `RateLimitError` | `RATE_LIMIT_ERROR` | `provider`, `retryAfter?` (seconds) |
| `NetworkError` | `NETWORK_ERROR` | `url`, `status?` |
| `AnalysisError` | `ANALYSIS_ERROR` | `toolName` |
| `AIResponseError` | `AI_RESPONSE_ERROR` | `provider`, `rawResponse?` |
| `ValidationError` | `VALIDATION_ERROR` | `field?` |

All of them extend `LyraError`. Only `APIKeyError` is raised by the discovery code today. `RateLimitError` and `NetworkError` are raised by `fetchWithRetry()`, and the other classes are available for your own code. HTTP failures inside `GitHubSource` and `NpmSource` surface as plain `Error` objects, for example `GitHub API error: 403 ...`.

### Retries

`withRetry(fn, options)` retries `fn` when it throws `RateLimitError` or `NetworkError`, and rethrows anything else immediately.

| Option | Default | Meaning |
|--------|---------|---------|
| `maxRetries` | `3` | Retries after the first attempt |
| `baseDelayMs` | `1000` | Backoff base, doubled each attempt with up to 30% jitter |
| `maxDelayMs` | `30000` | Upper bound for the backoff |
| `onRetry` | none | `(attempt, error, delayMs) => void` |

A `RateLimitError` with `retryAfter` waits that many seconds instead of the backoff. `fetchWithRetry(url, init?, retryOptions?)` wraps `fetch` with `withRetry` and raises `RateLimitError` for HTTP 429 and for a 403 with `x-ratelimit-remaining: 0`, and `NetworkError` for 5xx. The built-in sources do not call these helpers. Set `DEBUG=lyra:retry` to see retry decisions.

## Environment

The library reads these variables:

| Variable | Used for |
|----------|----------|
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` | AI analysis, at least one needed unless you only dry-run |
| `AI_PROVIDER`, `AI_MODEL` | Provider and model when not passed in code |
| `GITHUB_TOKEN` | Higher GitHub search rate limit, optional |

You can also pass keys in code:

```typescript
const discovery = new ToolDiscovery({
  provider: 'openai',
  apiKey: 'sk-...',  // takes precedence over OPENAI_API_KEY
  model: 'gpt-4o'
});
```

A `.env` file is not loaded. Export the variables in your shell or load the file yourself.

## Next Steps

- [ToolDiscovery](/api/tool-discovery) - Main class reference
- [AIAnalyzer](/api/ai-analyzer) - AI analyzer reference
- [Types](/api/types) - Type definitions
