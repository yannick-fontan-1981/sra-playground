// Public observations are archived separately. All frame chains are bound to
// the original before/after receipts, never to a newly chosen trajectory.
import { createReadStream, createWriteStream, readFileSync } from 'node:fs';
import { createBrotliCompress, createBrotliDecompress, gunzipSync, constants } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import { createInterface } from 'node:readline';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import catalog from './catalog.json' with { type: 'json' };
import delivery from './AN228c-actions.json' with { type: 'json' };
const file = (name) => new URL(name, import.meta.url);
const hash = (data) => createHash('sha256').update(data).digest('hex');
const codes = catalog.map((g) => g.code).sort();
const input = file('AN228c-native.br'),
  archive = file('AN289-percepts.br');
const lines = (f) => createInterface({ input: createReadStream(f).pipe(createBrotliDecompress()) });
async function receipts(withPrograms = false) {
  assert.equal(hash(readFileSync(input)), delivery.receipts_sha256);
  const games = new Map();
  for await (const line of lines(input)) {
    const [name, data] = JSON.parse(line),
      key = name.match(/([^/]+)\.active\.(json|2\.gz)$/);
    if (!key) continue;
    const g = games.get(key[1]) ?? {};
    if (key[2] === 'json') {
      const meta = JSON.parse(data);
      assert.equal(meta.source, delivery.source);
      assert.equal(meta.code, key[1]);
      g.fold = meta.fold;
    } else {
      if (withPrograms) g.programs = [];
      g.effects = [];
      g.levels = [];
      for (const l of data.trim().split('\n')) {
        const e = JSON.parse(l);
        if (withPrograms && e[0] === 'pilot')
          g.programs.push({ ticket: e[1].ticket, plan: e[1].library.agenda.plan });
        if (withPrograms && e[0] === 'result') {
          const program = g.programs.at(-1);
          assert.equal(e[1].ticket, program.ticket);
          program.verdict = e[1].validation.agenda.experiments.summary;
        }
        if (e[0] === 'level') g.levels.push([g.effects.length, e[1], e[2]]);
        if (e[0] === 'effect') g.effects.push(e);
      }
    }
    games.set(key[1], g);
  }
  assert.deepEqual([...games.keys()].sort(), codes);
  return games;
}
function verify(g, packets) {
  assert(Number.isInteger(g.fold));
  assert.equal(packets.length, g.effects.length + 1);
  const hashes = packets.map((p) => hash(JSON.stringify(p)));
  assert.equal(packets[0][2], 1);
  for (const [i, level, digest] of g.levels) {
    assert.equal(packets[i][2], level);
    assert.equal(hashes[i], digest);
  }
  for (const [i, [, , ticket, owner, from, to, credit]] of g.effects.entries()) {
    assert.equal(owner, 'gsa-pilot');
    assert.equal(ticket, 'solo/' + (i + 1));
    assert.equal(hashes[i], from);
    assert.equal(hashes[i + 1], to);
    assert.equal(packets[i + 1][3], credit);
  }
}
export async function* replays(withPrograms = false) {
  const games = await receipts(withPrograms);
  let i = 0;
  for await (const line of lines(archive)) {
    const [code, packets] = JSON.parse(line);
    assert.equal(code, codes[i++]);
    const g = games.get(code);
    verify(g, packets);
    yield { code, packets, ...g };
  }
  assert.equal(i, 137);
}
if (process.argv[2] === '--pack-percepts') {
  const games = await receipts();
  async function* pack() {
    for (const code of codes) {
      const packets = gunzipSync(readFileSync(join(process.argv[3], code + '.gz')))
        .toString()
        .split('\n')
        .map(JSON.parse);
      verify(games.get(code), packets);
      yield JSON.stringify([code, packets]) + '\n';
    }
  }
  await pipeline(
    pack(),
    createBrotliCompress({ params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }),
    createWriteStream(archive, { flags: 'wx' }),
  );
}
