import { defineConfig } from 'tsup';

// Declarations are emitted by `tsc -p tsconfig.build.json` (see the build script):
// tsup's dts step needs the TypeScript compiler API, which TypeScript 7 no longer ships.
export default defineConfig({
  entry: ['src/index.ts', 'src/cli.ts'],
  format: ['esm'],
  dts: false,
  clean: true,
  shims: true,
});
