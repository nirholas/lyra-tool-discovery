import { describe, it, expect, afterEach, vi } from 'vitest';
import * as api from '../index.js';

describe('package root exports', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('exposes getAvailableProviders, as the docs import it from the package root', () => {
    expect(typeof api.getAvailableProviders).toBe('function');
  });

  it('reports only the providers that have a key set', () => {
    vi.stubEnv('ANTHROPIC_API_KEY', '');
    vi.stubEnv('OPENAI_API_KEY', 'sk-test');
    expect(api.getAvailableProviders()).toEqual(['openai']);
  });

  it('exposes the classes and helpers the docs and examples import', () => {
    for (const name of [
      'ToolDiscovery', 'AIAnalyzer', 'GitHubSource', 'NpmSource',
      'LyraError', 'APIKeyError', 'RateLimitError', 'NetworkError',
      'withRetry', 'fetchWithRetry', 'sleep', 'calculateBackoff',
    ] as const) {
      expect(api[name], name).toBeDefined();
    }
  });
});
