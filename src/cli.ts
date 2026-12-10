#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { Command } from 'commander';
import { ToolDiscovery } from './index.js';
import type { DiscoverySource } from './types.js';
import type { AIProvider } from './ai.js';
import { getAvailableProviders } from './ai.js';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string };

/**
 * With --json, stdout carries only the JSON result. The progress lines the
 * library prints with console.log go to stderr instead, so `> file.json` and
 * `| jq` receive valid JSON.
 */
function routeLogsToStderr(): void {
  console.log = (...args: unknown[]) => console.error(...args);
}

function printJson(value: unknown): void {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

const program = new Command();

program
  .name('lyra-discover')
  .description('Discover MCP tools and APIs, generate SperaxOS plugin configs')
  .version(pkg.version);

program
  .command('discover')
  .description('Search for crypto/DeFi/blockchain/web3 MCP tools across sources')
  .option('-s, --sources <sources>', 'Comma-separated sources: github,npm', 'github,npm')
  .option('-l, --limit <number>', 'Max tools to discover', '5')
  .option('-a, --max-age <months>', 'Max age in months (default: 12)', '12')
  .option('-d, --dry-run', 'List discovered tools without AI analysis')
  .option('-j, --json', 'Print the results as a JSON array on stdout and send progress logs to stderr')
  .option('-p, --provider <provider>', 'AI provider: openai or anthropic')
  .option('-m, --model <model>', 'AI model to use (e.g., gpt-4o, claude-sonnet-4-20250514)')
  .action(async (options) => {
    if (options.json) routeLogsToStderr();
    const discovery = new ToolDiscovery({
      provider: options.provider as AIProvider,
      model: options.model
    });
    
    const sources = options.sources.split(',') as DiscoverySource[];
    const limit = parseInt(options.limit, 10);
    const maxAgeMonths = parseInt(options.maxAge, 10);
    
    const results = await discovery.discover({
      sources,
      limit,
      maxAgeMonths,
      dryRun: options.dryRun
    });
    
    if (options.json) {
      printJson(results);
      return;
    }
    
    if (results.length > 0) {
      console.log(`\n✅ Analyzed ${results.length} tools`);
      
      // Output summary
      console.log('\n📦 Generated Configs:\n');
      for (const result of results) {
        console.log(`--- ${result.tool.name} ---`);
        console.log(`Template: ${result.decision.template}`);
        console.log(`Config: ${JSON.stringify(result.generated.pluginConfig, null, 2)}`);
        console.log('');
      }
    }
  });

program
  .command('analyze-repo <owner> <repo>')
  .description('Analyze a specific GitHub repository')
  .option('-j, --json', 'Print the result as JSON on stdout and send progress logs to stderr')
  .option('-p, --provider <provider>', 'AI provider: openai or anthropic')
  .option('-m, --model <model>', 'AI model to use')
  .action(async (owner: string, repo: string, options) => {
    if (options.json) routeLogsToStderr();
    const discovery = new ToolDiscovery({
      provider: options.provider as AIProvider,
      model: options.model
    });
    const result = await discovery.analyzeGitHubRepo(owner, repo);
    if (options.json) printJson(result);
    if (!result) process.exitCode = 1;
  });

program
  .command('analyze-npm <package>')
  .description('Analyze a specific npm package')
  .option('-j, --json', 'Print the result as JSON on stdout and send progress logs to stderr')
  .option('-p, --provider <provider>', 'AI provider: openai or anthropic')
  .option('-m, --model <model>', 'AI model to use')
  .action(async (packageName: string, options) => {
    if (options.json) routeLogsToStderr();
    const discovery = new ToolDiscovery({
      provider: options.provider as AIProvider,
      model: options.model
    });
    const result = await discovery.analyzeNpmPackage(packageName);
    if (options.json) printJson(result);
    if (!result) process.exitCode = 1;
  });

program
  .command('providers')
  .description('Show available AI providers')
  .action(() => {
    const available = getAvailableProviders();
    console.log('\n🤖 AI Provider Configuration\n');
    console.log('Available providers (based on env vars):');
    if (available.length === 0) {
      console.log('  ⚠️  No API keys found!\n');
      console.log('Set one of these environment variables:');
      console.log('  - OPENAI_API_KEY     → Use OpenAI (gpt-4o, gpt-4-turbo, etc.)');
      console.log('  - ANTHROPIC_API_KEY  → Use Anthropic (claude-sonnet-4-20250514, etc.)\n');
    } else {
      for (const p of available) {
        console.log(`  ✅ ${p}`);
      }
      console.log('');
    }
    console.log('Override with env vars or CLI flags:');
    console.log('  AI_PROVIDER=openai|anthropic');
    console.log('  AI_MODEL=gpt-4o|claude-sonnet-4-20250514|etc.');
    console.log('  --provider openai --model gpt-4o');
    console.log('');
  });

program
  .command('templates')
  .description('List available plugin templates')
  .action(() => {
    console.log(`
╔═══════════════════════════════════════════════════════════════════════════════╗
║                     plugin.delivery Plugin Templates                          ║
╠════════════╦════════════╦═══════════════════════════════╦════════════════════╣
║ Template   ║ Type       ║ Description                   ║ Use Case           ║
╠════════════╬════════════╬═══════════════════════════════╬════════════════════╣
║ basic      ║ Default    ║ Standard plugin with API      ║ Simple data lookups║
║ default    ║ Default    ║ Plugin with settings UI       ║ Configurable tools ║
║ markdown   ║ Markdown   ║ Rich text output              ║ Formatted reports  ║
║ openapi    ║ OpenAPI    ║ Auto-generated from spec      ║ Existing APIs      ║
║ settings   ║ Default    ║ Plugin with user preferences  ║ Personalized tools ║
║ standalone ║ Standalone ║ Full React application        ║ Interactive UIs    ║
╠════════════╬════════════╬═══════════════════════════════╬════════════════════╣
║ mcp-http   ║ MCP        ║ Streamable HTTP MCP server    ║ Remote MCP tools   ║
║ mcp-stdio  ║ MCP        ║ STDIO-based MCP server        ║ Local npm MCP      ║
╚════════════╩════════════╩═══════════════════════════════╩════════════════════╝

MCP Templates:
  - mcp-http:  For remote MCP servers accessible via HTTP URL
  - mcp-stdio: For npm packages that run locally via npx

Standard Templates:
  - basic:      Simple API endpoint, no UI
  - default:    Has settings/configuration UI
  - markdown:   Outputs rich formatted text
  - openapi:    Generated from OpenAPI/Swagger spec
  - settings:   Stores user preferences
  - standalone: Full React app for complex UIs
`);
  });

program.parseAsync().catch((error: unknown) => {
  console.error(`\nError: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
