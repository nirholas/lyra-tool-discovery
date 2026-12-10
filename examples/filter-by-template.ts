/**
 * Group results by plugin template
 *
 * Every DiscoveryResult carries decision.template, one of the eight
 * PluginTemplate values. This example discovers tools and keeps only the
 * MCP ones ("mcp-http" and "mcp-stdio").
 *
 * Needs OPENAI_API_KEY or ANTHROPIC_API_KEY.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/filter-by-template.ts
 */
import {
  ToolDiscovery,
  type DiscoveryResult,
  type PluginTemplate,
} from '@nirholas/lyra-tool-discovery';

const results = await new ToolDiscovery().discover({ limit: 5 });

const byTemplate = new Map<PluginTemplate, DiscoveryResult[]>();
for (const result of results) {
  const group = byTemplate.get(result.decision.template) ?? [];
  group.push(result);
  byTemplate.set(result.decision.template, group);
}

for (const [template, group] of byTemplate) {
  console.log(`${template}: ${group.map((r) => r.tool.name).join(', ')}`);
}

const mcp = results.filter(
  (r) => r.decision.template === 'mcp-http' || r.decision.template === 'mcp-stdio',
);
console.log(`\n${mcp.length} of ${results.length} are MCP plugins.`);
