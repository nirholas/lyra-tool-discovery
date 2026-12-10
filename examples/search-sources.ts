/**
 * Query the sources directly
 *
 * GitHubSource and NpmSource run fixed, built-in crypto/DeFi/web3 searches.
 * The results are candidates, not all MCP servers: check hasMCPSupport, which
 * discover() uses to filter them. The search terms are not configurable, but
 * you control the limit and, for GitHub, the maximum age. This example uses
 * the sources without the AI step, so no AI key is needed.
 *
 * GITHUB_TOKEN is optional but avoids the low unauthenticated rate limit.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/search-sources.ts
 */
import { GitHubSource, NpmSource } from '@nirholas/lyra-tool-discovery';

const github = new GitHubSource(process.env.GITHUB_TOKEN);
const npm = new NpmSource();

// searchMCPServers(limit, maxAgeMonths): repositories pushed in the last 6 months.
const repos = await github.searchMCPServers(5, 6);
console.log(`GitHub: ${repos.length} repositories matched the built-in search`);
for (const tool of repos) {
  console.log(`- ${tool.name}: ${tool.sourceUrl} (MCP detected: ${tool.hasMCPSupport ? 'yes' : 'no'})`);
}

// searchMCPServers(limit): npm packages.
const packages = await npm.searchMCPServers(5);
console.log(`\nnpm: ${packages.length} packages matched the built-in search`);
for (const tool of packages) {
  console.log(`- ${tool.name}: ${tool.sourceUrl} (MCP detected: ${tool.hasMCPSupport ? 'yes' : 'no'})`);
}

// Look up one known repository or package directly.
const repo = await github.getRepo('modelcontextprotocol', 'servers');
console.log(`\nLookup: ${repo ? `${repo.name} (${repo.license ?? 'no license listed'})` : 'not found'}`);

const pkg = await npm.getPackageAsTool('@modelcontextprotocol/server-memory');
console.log(`Lookup: ${pkg ? `${pkg.name}: ${pkg.description}` : 'not found'}`);
