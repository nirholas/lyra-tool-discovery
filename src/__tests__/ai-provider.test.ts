import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AIAnalyzer } from '../ai.js';
import { APIKeyError } from '../errors.js';
import type { DiscoveredTool } from '../types.js';

const tool: DiscoveredTool = {
  id: 'npm:example',
  name: 'example',
  description: 'An example MCP server',
  source: 'npm',
  sourceUrl: 'https://www.npmjs.com/package/example',
};

describe('AIAnalyzer without an API key', () => {
  const saved = { ...process.env };

  beforeEach(() => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.AI_PROVIDER;
    delete process.env.AI_MODEL;
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = { ...saved };
    vi.restoreAllMocks();
  });

  it('can be constructed for openai so discover --dry-run needs no key', () => {
    expect(() => new AIAnalyzer({ provider: 'openai' })).not.toThrow();
  });

  it('can be constructed for anthropic so discover --dry-run needs no key', () => {
    expect(() => new AIAnalyzer({ provider: 'anthropic' })).not.toThrow();
  });

  it('rejects an openai analysis with an APIKeyError that names OPENAI_API_KEY', async () => {
    const ai = new AIAnalyzer({ provider: 'openai' });
    await expect(ai.analyzeAndDecide(tool)).rejects.toThrow(APIKeyError);
    await expect(ai.analyzeAndDecide(tool)).rejects.toThrow(/OPENAI_API_KEY/);
  });

  it('rejects an anthropic analysis with an APIKeyError that names ANTHROPIC_API_KEY', async () => {
    const ai = new AIAnalyzer({ provider: 'anthropic' });
    await expect(ai.analyzeAndDecide(tool)).rejects.toThrow(APIKeyError);
    await expect(ai.analyzeAndDecide(tool)).rejects.toThrow(/ANTHROPIC_API_KEY/);
  });
});
