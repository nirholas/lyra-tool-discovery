/**
 * Export a Quick Import config
 *
 * For MCP plugins, AIAnalyzer.generateQuickImport() turns a template decision
 * into the { "mcpServers": { ... } } JSON that SperaxOS and other MCP clients
 * import. It returns null for non-MCP templates. This example merges the
 * configs of every MCP result into one file.
 *
 * Needs OPENAI_API_KEY or ANTHROPIC_API_KEY.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/export-quick-import.ts [output-file]
 */
import { writeFile } from 'node:fs/promises';
import { AIAnalyzer, ToolDiscovery } from '@nirholas/lyra-tool-discovery';

const outputFile = process.argv[2] ?? 'mcp-servers.json';

const analyzer = new AIAnalyzer();
const results = await new ToolDiscovery().discover({ limit: 5 });

const mcpServers: Record<string, unknown> = {};
for (const { decision } of results) {
  const json = analyzer.generateQuickImport(decision);
  if (!json) continue;
  Object.assign(mcpServers, JSON.parse(json).mcpServers);
}

await writeFile(outputFile, JSON.stringify({ mcpServers }, null, 2));
console.log(`Wrote ${Object.keys(mcpServers).length} MCP server(s) to ${outputFile}`);
