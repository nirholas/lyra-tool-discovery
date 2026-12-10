/**
 * Error handling and retries
 *
 * Shows the typed errors the library throws and how to wrap your own calls in
 * withRetry(), which retries only RateLimitError and NetworkError with
 * exponential backoff.
 *
 * Needs OPENAI_API_KEY or ANTHROPIC_API_KEY to reach the AI step. Without a
 * key this example demonstrates the APIKeyError path.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/error-handling.ts
 */
import {
  ToolDiscovery,
  APIKeyError,
  RateLimitError,
  NetworkError,
  LyraError,
  withRetry,
} from '@nirholas/lyra-tool-discovery';

const discovery = new ToolDiscovery();

try {
  const result = await withRetry(
    () => discovery.analyzeNpmPackage('@modelcontextprotocol/server-memory'),
    {
      maxRetries: 3,
      baseDelayMs: 1000,
      onRetry: (attempt, error, delayMs) =>
        console.warn(`Retry ${attempt} in ${delayMs}ms: ${error.message}`),
    },
  );
  console.log(result ? `Template: ${result.decision.template}` : 'Package not found.');
} catch (error) {
  if (error instanceof APIKeyError) {
    console.error(error.message);
  } else if (error instanceof RateLimitError) {
    console.error(`Rate limited by ${error.provider}. Retry after ${error.retryAfter ?? 'a while'} seconds.`);
  } else if (error instanceof NetworkError) {
    console.error(`Network error for ${error.url} (status ${error.status ?? 'none'}).`);
  } else if (error instanceof LyraError) {
    console.error(`${error.code}: ${error.message}`);
  } else {
    throw error;
  }
  process.exitCode = 1;
}
