/**
 * Basic discovery
 *
 * Searches GitHub and npm for crypto/DeFi/web3 MCP servers, asks the AI
 * provider to pick a plugin template for each, and prints the result.
 *
 * Needs OPENAI_API_KEY or ANTHROPIC_API_KEY. GITHUB_TOKEN is optional but
 * avoids GitHub's low unauthenticated search rate limit.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/basic-discovery.ts
 */
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

const discovery = new ToolDiscovery();

const results = await discovery.discover({
  sources: ['github', 'npm'],
  limit: 3,
  maxAgeMonths: 12,
});

console.log(`\n${results.length} result(s)`);
for (const { tool, decision } of results) {
  console.log(`- ${tool.name} (${tool.source}) -> ${decision.template}`);
  console.log(`  ${tool.sourceUrl}`);
}
