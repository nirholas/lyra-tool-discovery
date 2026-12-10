# AIAnalyzer Class

The AI analysis engine that determines plugin templates and generates configurations.

## Import

```typescript
import { AIAnalyzer } from '@nirholas/lyra-tool-discovery';
```

## Constructor

```typescript
new AIAnalyzer(config?: AIConfig)
```

### Parameters

```typescript
import type { AIConfig, AIProvider } from '@nirholas/lyra-tool-discovery';

type AIProvider = 'anthropic' | 'openai';

interface AIConfig {
  provider?: AIProvider;
  apiKey?: string;
  model?: string;
}
```

The constructor prints `AI Provider: <provider> (<model>)` to the console. It does not need a key. The provider client is created on the first `analyzeAndDecide()` call, which throws `APIKeyError` when neither `apiKey` nor the provider's environment variable is set.

### Examples

```typescript
// Auto-detect provider
const analyzer = new AIAnalyzer();

// Explicit configuration
const analyzer = new AIAnalyzer({
  provider: 'anthropic',
  model: 'claude-sonnet-4-20250514'
});

// With custom API key
const analyzer = new AIAnalyzer({
  provider: 'openai',
  apiKey: process.env.MY_OPENAI_KEY,
  model: 'gpt-4o'
});
```

## Methods

### analyzeAndDecide()

Analyze a discovered tool and determine the best template.

```typescript
analyzeAndDecide(tool: DiscoveredTool): Promise<TemplateDecision>
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `tool` | `DiscoveredTool` | Tool to analyze |

#### Returns

The tool name, description, links, README (first 2000 characters), `package.json` highlights, MCP config and type hints are sent to the provider in one request of up to 2000 output tokens. The reply must contain a JSON object, which is returned as `template`, `reasoning` and `config`. The reply is not schema-checked beyond being valid JSON.

```typescript
interface TemplateDecision {
  template: PluginTemplate;
  reasoning: string;
  config: CustomPlugin | PluginIndexEntry;
}

type PluginTemplate = 
  | 'basic'
  | 'default'
  | 'markdown'
  | 'openapi'
  | 'settings'
  | 'standalone'
  | 'mcp-http'
  | 'mcp-stdio';
```

#### Example

```typescript
import { AIAnalyzer, GitHubSource } from '@nirholas/lyra-tool-discovery';

const github = new GitHubSource();
const analyzer = new AIAnalyzer({ provider: 'anthropic' });

// Get a tool (search results are candidates, so check hasMCPSupport)
const tools = await github.searchMCPServers(5);
const tool = tools.find((t) => t.hasMCPSupport) ?? tools[0];

// Analyze it
const decision = await analyzer.analyzeAndDecide(tool);

console.log(`Template: ${decision.template}`);
console.log(`Reasoning: ${decision.reasoning}`);
console.log(`Config:`, decision.config);
```

---

### generateQuickImport()

Generate MCP Quick Import JSON for a template decision.

```typescript
generateQuickImport(decision: TemplateDecision): string | null
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `decision` | `TemplateDecision` | Template decision with MCP config |

#### Returns

`string | null` - JSON string for quick import, or null if not an MCP plugin.

#### Example

```typescript
const decision = await analyzer.analyzeAndDecide(tool);

const quickImport = analyzer.generateQuickImport(decision);

if (quickImport) {
  console.log('📋 Quick Import JSON:');
  console.log(quickImport);
  
  // Parse it
  const config = JSON.parse(quickImport);
  console.log('MCP Servers:', Object.keys(config.mcpServers));
}
```

`auth` and `headers` are copied from the decision's MCP config when present, and `auth` is omitted when its type is `none`. The identifiers, URLs and tokens below are illustrative: the real values come from the AI's config for the tool.

#### Output Format (HTTP)

```json
{
  "mcpServers": {
    "my-server": {
      "url": "https://api.example.com/mcp",
      "auth": {
        "type": "bearer",
        "token": "${API_KEY}"
      }
    }
  }
}
```

#### Output Format (STDIO)

```json
{
  "mcpServers": {
    "my-server": {
      "command": "npx",
      "args": ["-y", "@scope/mcp-server"],
      "env": {
        "API_KEY": "${API_KEY}"
      }
    }
  }
}
```

---

### getProviderInfo()

Get information about the configured AI provider.

```typescript
getProviderInfo(): { provider: AIProvider; model: string }
```

#### Example

```typescript
const analyzer = new AIAnalyzer({ provider: 'anthropic' });
const info = analyzer.getProviderInfo();

console.log(`Provider: ${info.provider}`);  // 'anthropic'
console.log(`Model: ${info.model}`);        // 'claude-sonnet-4-20250514'
```

## Helper Function

### getAvailableProviders()

Check which AI providers have API keys configured.

```typescript
import { getAvailableProviders } from '@nirholas/lyra-tool-discovery';

const providers = getAvailableProviders();
// ['anthropic'] or ['openai'] or ['anthropic', 'openai'] or []
```

## Provider Detection Logic

The analyzer auto-detects providers in this order:

```typescript
function detectProvider(): AIProvider {
  // 1. Check explicit AI_PROVIDER env var
  if (process.env.AI_PROVIDER === 'openai') return 'openai';
  if (process.env.AI_PROVIDER === 'anthropic') return 'anthropic';
  
  // 2. Use the one with API key (if only one)
  if (process.env.OPENAI_API_KEY && !process.env.ANTHROPIC_API_KEY) {
    return 'openai';
  }
  if (process.env.ANTHROPIC_API_KEY && !process.env.OPENAI_API_KEY) {
    return 'anthropic';
  }
  
  // 3. Prefer OpenAI if both available
  if (process.env.OPENAI_API_KEY) return 'openai';
  
  // 4. Fall back to Anthropic
  return 'anthropic';
}
```

## Model Selection

Default models by provider:

| Provider | Default Model |
|----------|--------------|
| OpenAI | `gpt-4o` |
| Anthropic | `claude-sonnet-4-20250514` |

Override with `AI_MODEL` env var or `model` config option.

## What is sent to the AI

The prompt contains the descriptions of the eight templates, a block of tool information, and an instruction to answer with JSON only. The tool information is built from:

- Name, description, source, URL, author, license, homepage, repository
- `Has OpenAPI`, `Has MCP Support` and `Has NPM Package` flags when set
- The manifest URL and MCP config when present
- `package.json` name, description, `bin` and keywords
- The README, truncated to 2000 characters

## Complete Example

```typescript
import { 
  AIAnalyzer, 
  GitHubSource, 
  getAvailableProviders 
} from '@nirholas/lyra-tool-discovery';

async function analyzeRepository(owner: string, repo: string) {
  // Check providers
  const providers = getAvailableProviders();
  if (providers.length === 0) {
    throw new Error('No AI providers configured');
  }
  
  // Use Anthropic if available, else OpenAI
  const provider = providers.includes('anthropic') ? 'anthropic' : 'openai';
  
  const github = new GitHubSource();
  const analyzer = new AIAnalyzer({ provider });
  
  console.log(`Using ${analyzer.getProviderInfo().model}`);
  
  // Fetch repo as tool
  const tool = await github.getRepo(owner, repo);
  if (!tool) {
    throw new Error('Repository not found');
  }
  
  // Analyze
  const decision = await analyzer.analyzeAndDecide(tool);
  
  // Generate quick import if MCP
  const quickImport = analyzer.generateQuickImport(decision);
  
  return {
    tool,
    decision,
    quickImport
  };
}

// Usage
const result = await analyzeRepository('modelcontextprotocol', 'servers');
console.log(result.decision.template);
```

## Error Handling

```typescript
import { AIAnalyzer, APIKeyError } from '@nirholas/lyra-tool-discovery';

try {
  const decision = await analyzer.analyzeAndDecide(tool);
} catch (error) {
  if (error instanceof APIKeyError) {
    // No key for the selected provider
    console.error(error.message);
  } else if (error instanceof Error && error.message.startsWith('AI response parsing failed')) {
    // The reply had no JSON object. The raw reply was printed with console.error.
  } else {
    // Provider SDK errors (invalid key, unknown model, rate limit) pass through unchanged
    throw error;
  }
}
```

Provider errors are not wrapped in the library's error classes, so `RateLimitError` is never raised by `analyzeAndDecide()`. See the [error reference](/api/#errors).

## Next Steps

- [Types](/api/types) - Full type definitions
- [ToolDiscovery](/api/tool-discovery) - Main class
- [Examples](/examples/) - Usage examples
