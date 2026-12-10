/**
 * Dry run
 *
 * Runs the real GitHub and npm search and the crypto and MCP filters, but
 * stops before the AI step. It prints which tools would be analyzed. No AI
 * key is needed and nothing is sent to an AI provider.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/dry-run-mode.ts
 */
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

const discovery = new ToolDiscovery();

// In a dry run discover() returns an empty array. The candidates are printed
// as "[DRY RUN] Would analyze: ..." lines.
const results = await discovery.discover({
  sources: ['npm'],
  limit: 5,
  dryRun: true,
});

console.log(`\nAnalyzed ${results.length} tool(s). A dry run never calls the AI.`);
