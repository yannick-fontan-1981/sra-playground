// Standalone opt-in ESM build. Does not alter the player's bundle or the historical proofs.
import { rolldown } from 'rolldown';
import { fileURLToPath } from 'node:url';
import { writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import bindings from './i3-bindings.json' with { type: 'json' };

const here = fileURLToPath(new URL('.', import.meta.url));
const names = [...new Set(bindings.filter((r) => r[2] !== 'GT01').map((r) => r[6]))].sort();
assert(names.every((n) => /^[a-z0-9-]+$/.test(n)));
const links =
  '// Static allowlist for the historical constructions. Rebuild with i3-build.mjs --links.\n' +
  names.map((f, n) => 'import * as m' + n + " from '../exhaustivite/base/suite/" + f + ".mjs';\n").join('') +
  'export const modules={\n' +
  names.map((f, n) => "  '" + f + "':m" + n + ',\n').join('') +
  '};\n';
const path = resolve(here, 'i3-links.mjs');
if (process.argv[2] === '--links') writeFileSync(path, links);
else {
  assert.equal(readFileSync(path, 'utf8').replaceAll('\r', ''), links);
  const bundle = await rolldown({
    input: resolve(here, '../../../../../src/sic/gsa-catalog.mjs'),
    plugins: [
      {
        name: 'portable-assertions',
        resolveId(id, from) {
          if (id === 'node:assert/strict' && from?.replaceAll('\\', '/').includes('/exhaustivite/base/'))
            return resolve(here, 'i3-assert.mjs');
          if (id.startsWith('node:')) throw Error('Unexpected dependency ' + id);
        },
        transform(code, id) {
          // B6 exports range above its top-level enumeration harness. Keep only the library.
          if (id.replaceAll('\\', '/').endsWith('/exhaustivite/base/suite/reductions.mjs')) {
            const limit = code.indexOf('let functions=0');
            assert(limit > 0);
            return code.slice(0, limit);
          }
        },
      },
    ],
  });
  try {
    const dest = resolve(process.argv[2]);
    const { output } = await bundle.write({ format: 'es', file: dest });
    assert.equal(output.length, 1);
    assert.equal(output[0].imports.length, 0);
    console.log({ modules: names.length, bytes: Buffer.byteLength(output[0].code) });
  } finally {
    await bundle.close();
  }
}
