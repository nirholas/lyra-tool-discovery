# ToolDiscovery Class

The main class for discovering and analyzing MCP tools.

## Import

```typescript
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';
```

## Constructor

```typescript
new ToolDiscovery(aiConfig?: AIConfig)
```

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `aiConfig` | `AIConfig` | Optional AI configuration |

### AIConfig

```typescript
interface AIConfig {
  provider?: 'openai' | 'anthropic';
  apiKey?: string;
  model?: string;
}
```

### Examples

```typescript
// Auto-detect provider from env vars
const discovery = new ToolDiscovery();

// Explicit provider
const discovery = new ToolDiscovery({
  provider: 'anthropic'
});

// Full configuration
const discovery = new ToolDiscovery({
  provider: 'openai',
  model: 'gpt-4o',
  apiKey: process.env.MY_OPENAI_KEY
});
```

## Methods

### discover()

Search for MCP tools across configured sources.

```typescript
discover(options?: DiscoveryOptions): Promise<DiscoveryResult[]>
```

#### DiscoveryOptions

```typescript
interface DiscoveryOptions {
  sources?: DiscoverySource[];  // Default: ['github', 'npm']
  limit?: number;                // Default: 10
  dryRun?: boolean;              // Default: false
  maxAgeMonths?: number;         // Default: 12 (GitHub only: last push)
  outputDir?: string;            // Declared but not used: nothing is written to disk
}
```

| Option | Description |
|--------|-------------|
| `sources` | Where to search. Only `'github'` and `'npm'` are implemented. Any other `DiscoverySource` value prints `Source "<name>" not yet implemented` and is skipped. |
| `limit` | Passed to each source as its search size, and also the maximum number of tools analyzed after filtering. |
| `dryRun` | Runs the search and filters, prints `[DRY RUN] Would analyze: ...` for each candidate, and skips the AI. The returned array is empty. |
| `maxAgeMonths` | Ignores GitHub repositories not pushed to within this many months. |

`discover()` keeps only tools whose name, description or README (first 5000 characters) mention a crypto, DeFi or web3 keyword, and then only tools with `hasMCPSupport` set. The search queries and keyword list are built in.

#### Returns

```typescript
interface DiscoveryResult {
  tool: DiscoveredTool;
  decision: TemplateDecision;
  generated: {
    pluginConfig: CustomPlugin | PluginIndexEntry;
    files?: Record<string, string>;
  };
}
```

#### Examples

```typescript
// Basic discovery
const results = await discovery.discover();

// With options
const results = await discovery.discover({
  sources: ['github'],
  limit: 20
});

// Dry run: prints the candidates, no AI call, returns []
await discovery.discover({
  sources: ['github', 'npm'],
  limit: 50,
  dryRun: true
});

// Process results
for (const result of results) {
  console.log(`${result.tool.name}: ${result.decision.template}`);
  console.log(`Reasoning: ${result.decision.reasoning}`);
}
```

---

### analyzeGitHubRepo()

Analyze a specific GitHub repository.

```typescript
analyzeGitHubRepo(owner: string, repo: string): Promise<DiscoveryResult | null>
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `owner` | `string` | Repository owner |
| `repo` | `string` | Repository name |

#### Returns

`DiscoveryResult | null` - Analysis result or null if not found.

#### Examples

```typescript
// Analyze a repository
const result = await discovery.analyzeGitHubRepo(
  'modelcontextprotocol',
  'servers'
);

if (result) {
  console.log(`Template: ${result.decision.template}`);
  console.log(`Reasoning: ${result.decision.reasoning}`);
  console.log(`Config:`, result.generated.pluginConfig);
} else {
  console.log('Repository not found');
}
```

---

### analyzeNpmPackage()

Analyze a specific npm package.

```typescript
analyzeNpmPackage(name: string): Promise<DiscoveryResult | null>
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `name` | `string` | Package name, with its scope if it has one |

#### Returns

`DiscoveryResult | null` - Analysis result or null if not found.

#### Examples

```typescript
// Scoped package
const result = await discovery.analyzeNpmPackage(
  '@modelcontextprotocol/server-filesystem'
);

// Unscoped package
const result = await discovery.analyzeNpmPackage('mcp-crypto-price');

if (result) {
  const config = result.generated.pluginConfig;
  console.log(`Plugin ID: ${config.identifier}`);
}
```

## Complete Example

```typescript
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

async function main() {
  // Initialize with Anthropic
  const discovery = new ToolDiscovery({
    provider: 'anthropic',
    model: 'claude-sonnet-4-20250514'
  });

  // Discover from all sources
  console.log('🔍 Discovering tools...');
  const results = await discovery.discover({
    sources: ['github', 'npm'],
    limit: 10
  });

  console.log(`Found ${results.length} tools\n`);

  // Group by template
  const byTemplate = new Map<string, typeof results>();
  for (const result of results) {
    const template = result.decision.template;
    if (!byTemplate.has(template)) {
      byTemplate.set(template, []);
    }
    byTemplate.get(template)!.push(result);
  }

  // Report
  for (const [template, tools] of byTemplate) {
    console.log(`\n📦 ${template} (${tools.length} tools):`);
    for (const { tool, decision } of tools) {
      console.log(`  - ${tool.name}`);
      console.log(`    ${decision.reasoning}`);
    }
  }

  // Generate configs
  const mcpConfigs = results
    .filter(r => r.decision.template.startsWith('mcp-'))
    .map(r => r.generated.pluginConfig);

  console.log('\n📋 MCP Configs:', JSON.stringify(mcpConfigs, null, 2));
}

main().catch(console.error);
```

## Error Handling

`discover()` catches a failing source or a failing tool, logs it, and continues, so it only throws for unexpected conditions. `analyzeGitHubRepo()` and `analyzeNpmPackage()` return `null` when the repository or package is not found, and throw when the fetch or the AI step fails.

```typescript
import { ToolDiscovery, APIKeyError } from '@nirholas/lyra-tool-discovery';

const discovery = new ToolDiscovery();

try {
  const result = await discovery.analyzeGitHubRepo('modelcontextprotocol', 'servers');
  console.log(result ? result.decision.template : 'Repository not found');
} catch (error) {
  if (error instanceof APIKeyError) {
    console.error(error.message);
  } else {
    throw error;
  }
}
```

The error classes and retry helpers are listed in the [API overview](/api/#errors).

## Next Steps

- [AIAnalyzer](/api/ai-analyzer) - AI analyzer class
- [Types](/api/types) - Type definitions
- [Examples](/examples/) - Usage examples
