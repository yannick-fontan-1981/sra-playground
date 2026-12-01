/** Accidental-access guard for legacy continuity runs; not a hostile-code sandbox.
 * Use through NODE_OPTIONS=--import=... so spawned continuity workers inherit it.
 * A matching path is rejected before an import or ordinary fs read/open.
 */
import fs from 'node:fs';
import { registerHooks, syncBuiltinESMExports } from 'node:module';
import { fileURLToPath } from 'node:url';

export function assertNotSealed(path) {
  if (typeof path === 'number') return; // Opened descriptors retain their original guard.
  const text = path instanceof URL ? fileURLToPath(path) : Buffer.isBuffer(path) ? path.toString() : String(path);
  const normalized = text.replaceAll('\\', '/');
  const experiment = /(?:^|\/)experiments\/sinking-star-ss(1\d|2[0-5])\/(.*)$/.exec(normalized);
  if (experiment && experiment[2] !== 'src/core.ts')
    throw new Error('SIC_SEALED_LEVEL_ACCESS_DENIED: ' + normalized);
  if (/(?:^|\/)src\/games\/sinking-star-ss(?:1\d|2[0-5])\.ts$/.test(normalized))
    throw new Error('SIC_SEALED_BACKEND_ACCESS_DENIED: ' + normalized);
}
for (const name of ['readFileSync', 'readFile', 'openSync', 'open']) {
  const original = fs[name];
  fs[name] = function guarded(path, ...args) { assertNotSealed(path); return original.call(this, path, ...args); };
}
for (const name of ['readFile', 'open']) {
  const original = fs.promises[name];
  fs.promises[name] = function guarded(path, ...args) { assertNotSealed(path); return original.call(this, path, ...args); };
}
syncBuiltinESMExports();
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') || specifier.startsWith('/') || specifier.startsWith('file:'))
      assertNotSealed(new URL(specifier, context.parentURL ?? import.meta.url));
    return next(specifier, context);
  },
  load(url, context, next) { if (url.startsWith('file:')) assertNotSealed(new URL(url)); return next(url, context); },
});
