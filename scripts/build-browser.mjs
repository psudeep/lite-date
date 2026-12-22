import { mkdirSync } from 'node:fs';
import { build } from 'esbuild';

mkdirSync('lib/browser', { recursive: true });

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'lib/browser/lite-date.min.js',
  bundle: true,
  minify: true,
  sourcemap: true,
  format: 'iife',
  globalName: 'litedate',
  platform: 'browser',
  target: ['es2022'],
  legalComments: 'none',
});
