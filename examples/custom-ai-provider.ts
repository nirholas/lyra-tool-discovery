/**
 * Choose the AI provider and model
 *
 * Passes an AIConfig to ToolDiscovery. Without one, the provider comes from
 * AI_PROVIDER, or from whichever key is set (OpenAI wins when both are set).
 * Default models are gpt-4o and claude-sonnet-4-20250514.
 *
 * Needs OPENAI_API_KEY or ANTHROPIC_API_KEY.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/custom-ai-provider.ts [openai|anthropic] [model]
 */
import {
  AIAnalyzer,
  ToolDiscovery,
  getAvailableProviders,
  type AIProvider,
} from '@nirholas/lyra-tool-discovery';

const available = getAvailableProviders();
console.log(`Providers with a key set: ${available.join(', ') || 'none'}`);

const provider = (process.argv[2] as AIProvider | undefined) ?? available[0];
if (provider !== 'openai' && provider !== 'anthropic') {
  console.error('Set OPENAI_API_KEY or ANTHROPIC_API_KEY, or pass "openai" or "anthropic".');
  process.exit(1);
}

const model = process.argv[3];

// getProviderInfo() shows what the analyzer will actually use.
const analyzer = new AIAnalyzer({ provider, model });
console.log(analyzer.getProviderInfo());

// The same config object works for the full pipeline.
const discovery = new ToolDiscovery({ provider, model });
const results = await discovery.discover({ sources: ['npm'], limit: 1 });
console.log(`Analyzed ${results.length} tool(s) with ${provider}.`);
