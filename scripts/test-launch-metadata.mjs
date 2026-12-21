import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const layout = await readFile(new URL('../src/app/layout.tsx', import.meta.url), 'utf8');
assert.match(layout, /index:\s*true/, 'public launch must allow search indexing');
assert.match(layout, /follow:\s*true/, 'public launch must allow link crawling');
assert.match(layout, /title:/, 'site title metadata must be present');
assert.match(layout, /description:/, 'site description metadata must be present');
assert.match(layout, /openGraph:/, 'Open Graph metadata must be present');

console.log('Public launch metadata checks passed.');
