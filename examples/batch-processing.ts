/**
 * Analyze a list of repositories
 *
 * Analyzes each owner/repo given on the command line, one at a time, pausing
 * between requests to stay under rate limits. A repository that fails does
 * not stop the rest.
 *
 * Needs OPENAI_API_KEY or ANTHROPIC_API_KEY.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/batch-processing.ts owner/repo [owner/repo ...]
 *   npx tsx examples/batch-processing.ts modelcontextprotocol/servers
 */
import { ToolDiscovery, sleep, type DiscoveryResult } from '@nirholas/lyra-tool-discovery';

const targets = process.argv.slice(2);
if (targets.length === 0) {
  console.error('Usage: npx tsx examples/batch-processing.ts owner/repo [owner/repo ...]');
  process.exit(1);
}

const discovery = new ToolDiscovery();
const done: DiscoveryResult[] = [];
const failed: string[] = [];

for (const target of targets) {
  const [owner, repo] = target.split('/');
  if (!owner || !repo) {
    console.error(`Skipping "${target}": expected owner/repo`);
    failed.push(target);
    continue;
  }

  try {
    const result = await discovery.analyzeGitHubRepo(owner, repo);
    if (result) done.push(result);
    else failed.push(target);
  } catch (error) {
    console.error(`${target} failed: ${error instanceof Error ? error.message : error}`);
    failed.push(target);
  }

  await sleep(1000);
}

console.log(`\n${done.length} analyzed, ${failed.length} failed`);
for (const { tool, decision } of done) {
  console.log(`- ${tool.name}: ${decision.template}`);
}
if (failed.length > 0) process.exitCode = 1;
