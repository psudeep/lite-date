import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outputs = [
  { dir: 'lib/cjs', type: 'commonjs' },
  { dir: 'lib/esm', type: 'module' },
];

for (const { dir, type } of outputs) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'package.json'), `${JSON.stringify({ type }, null, 2)}\n`, 'utf8');
}
