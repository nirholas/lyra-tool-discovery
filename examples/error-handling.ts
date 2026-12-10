/**
 * Error handling and retries
 *
 * Two things the library gives you:
 *  - analyzeNpmPackage() and friends throw APIKeyError when no AI key is set
 *    for the selected provider, and the provider SDK's own error otherwise.
 *  - fetchWithRetry() and withRetry() retry RateLimitError and NetworkError
 *    with exponential backoff. fetchWithRetry() raises them for HTTP 429, a
 *    rate-limited 403, and 5xx responses.
 *
 * The built-in GitHub and npm sources do not use these helpers; they are
 * exported for your own calls, as shown below.
 *
 * Works without an AI key: the first call then demonstrates the APIKeyError
 * path, and the second call needs only network access.
 *
 * Build the library first (pnpm build), then run:
 *   npx tsx examples/error-handling.ts
 */
import {
  ToolDiscovery,
  APIKeyError,
  LyraError,
  RateLimitError,
  NetworkError,
  fetchWithRetry,
} from '@nirholas/lyra-tool-discovery';

const discovery = new ToolDiscovery();

try {
  const result = await discovery.analyzeNpmPackage('@modelcontextprotocol/server-memory');
  console.log(result ? `Template: ${result.decision.template}` : 'Package not found.');
} catch (error) {
  if (error instanceof APIKeyError) {
    console.error(error.message);
  } else if (error instanceof LyraError) {
    console.error(`${error.code}: ${error.message}`);
  } else {
    throw error;
  }
}

try {
  const response = await fetchWithRetry(
    'https://registry.npmjs.org/@modelcontextprotocol/server-memory/latest',
    undefined,
    {
      maxRetries: 3,
      baseDelayMs: 1000,
      onRetry: (attempt, error, delayMs) =>
        console.warn(`Retry ${attempt} in ${delayMs}ms: ${error.message}`),
    },
  );
  const pkg = (await response.json()) as { name: string; version: string };
  console.log(`Latest: ${pkg.name}@${pkg.version}`);
} catch (error) {
  if (error instanceof RateLimitError) {
    console.error(`Rate limited. Retry after ${error.retryAfter ?? 'a while'} seconds.`);
  } else if (error instanceof NetworkError) {
    console.error(`Request to ${error.url} failed (status ${error.status ?? 'none'}).`);
  } else {
    throw error;
  }
}
