/**
 * Analyze one npm package
 *
 * Fetches a package from the npm registry and asks the AI provider which
 * plugin template fits. analyzeNpmPackage() returns null when the package
 * does not exist.
 *
 * Needs OPENAI_API_KEY or ANTHROPIC_API_KEY.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/analyze-npm-package.ts <package>
 *   npx tsx examples/analyze-npm-package.ts @modelcontextprotocol/server-memory
 */
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

const name = process.argv[2];
if (!name) {
  console.error('Usage: npx tsx examples/analyze-npm-package.ts <package>');
  process.exit(1);
}

const result = await new ToolDiscovery().analyzeNpmPackage(name);

if (!result) {
  console.error(`${name} was not found on npm.`);
  process.exit(1);
}

console.log(`${result.tool.name}: ${result.decision.template}`);
console.log(result.decision.reasoning);
