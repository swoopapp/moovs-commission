import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const svg = readFileSync(new URL('../public/moovs-lockup.svg', import.meta.url));
// Exact official asset also used by Moovs Tools, including the original blue icon.
assert.equal(createHash('sha256').update(svg).digest('hex'), '700983145c9c810bccc483f7fe0a53cc509cce236f0c0127d1c4028b1ce9d764');
for (const file of ['auth/LoginPage.tsx', 'layout/AppHeader.tsx']) {
  const source = readFileSync(new URL(`../src/components/${file}`, import.meta.url), 'utf8');
  assert.match(source, /src="\/moovs-lockup\.svg" alt="Moovs" width=\{120\} height=\{32\}/);
  assert.doesNotMatch(source, /moovs-wordmark-black/);
}
console.log('Commission sign-in and header both use the full official Moovs logo.');
