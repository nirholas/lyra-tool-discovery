/**
 * Analyze one GitHub repository
 *
 * Fetches a repository, its README and package.json, and asks the AI provider
 * which plugin template fits. analyzeGitHubRepo() returns null when the
 * repository does not exist.
 *
 * Needs OPENAI_API_KEY or ANTHROPIC_API_KEY.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/analyze-single-repo.ts <owner> <repo>
 *   npx tsx examples/analyze-single-repo.ts modelcontextprotocol servers
 */
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

const [owner, repo] = process.argv.slice(2);
if (!owner || !repo) {
  console.error('Usage: npx tsx examples/analyze-single-repo.ts <owner> <repo>');
  process.exit(1);
}

const result = await new ToolDiscovery().analyzeGitHubRepo(owner, repo);

if (!result) {
  console.error(`${owner}/${repo} was not found.`);
  process.exit(1);
}

console.log(JSON.stringify(result.decision, null, 2));
