import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));

function run(args: string[]) {
  return spawnSync(process.execPath, ['--import', 'tsx', 'src/cli.ts', ...args], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, OPENAI_API_KEY: '', ANTHROPIC_API_KEY: '' },
  });
}

// "smithery" is a declared source with no implementation, so these runs make no network calls.
describe('lyra-discover --json', () => {
  it('discover keeps stdout to one parseable JSON document and logs to stderr', () => {
    const result = run(['discover', '--sources', 'smithery', '--dry-run', '--json']);

    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual([]);
    expect(result.stderr).toContain('Discovering');
  });

  it('prints human-readable progress on stdout without --json', () => {
    const result = run(['discover', '--sources', 'smithery', '--dry-run']);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Discovering');
    expect(() => JSON.parse(result.stdout)).toThrow();
  });
});
