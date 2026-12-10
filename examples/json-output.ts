/**
 * Write results as JSON
 *
 * Runs discovery and writes the full results (tool, decision, generated
 * plugin config) to a file or to stdout. The library's console logging goes
 * to stdout too, so when you need clean JSON to pipe, use the CLI instead:
 *   lyra-discover discover --json
 *
 * Needs OPENAI_API_KEY or ANTHROPIC_API_KEY.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/json-output.ts [output-file]
 */
import { writeFile } from 'node:fs/promises';
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

const outputFile = process.argv[2];

const results = await new ToolDiscovery().discover({ limit: 3 });
const json = JSON.stringify(results, null, 2);

if (outputFile) {
  await writeFile(outputFile, json);
  console.log(`Wrote ${results.length} result(s) to ${outputFile}`);
} else {
  console.log(json);
}
