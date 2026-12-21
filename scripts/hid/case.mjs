// Trusted local reader. Only its single-case output goes to an annotator.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { digest } from './episode.mjs';

export function readCase(root, id, reveal = false) {
  const audit = JSON.parse(readFileSync('docs/hid/parity.json'));
  const entry = audit.cases.find(x => x.id === id && x.status === 'ready');
  assert(entry, 'Unknown or unverified case');
  const code = id.split('/')[0];
  const read = side => {
    const file = join(root, code, side + '.jsonl.gz');
    const line = gunzipSync(readFileSync(file)).toString().split('\n')[entry.prefixLength];
    const record = JSON.parse(line);
    assert.equal(record.id, id);
    assert.equal(digest(line), side === 'before' ? entry.projection : entry.returnProjection);
    return record;
  };
  const before = read('before');
  return reveal === true ? { before, after: read('after') } : { before };
}

if (import.meta.main) {
  const [root, id, ...args] = process.argv.slice(2);
  assert(root && id && (!args.length || (args.length === 1 && args[0] === '--reveal')),
    'node scripts/hid/case.mjs <capture-directory> <case-id> [--reveal]');
  console.log(JSON.stringify(readCase(root, id, args[0] === '--reveal')));
}
