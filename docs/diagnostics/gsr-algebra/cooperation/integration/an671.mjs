import assert from 'node:assert/strict';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { lessons } from '../../../../../src/gsa/interaction-conditions.mjs';
import { exemplars } from '../../../../../src/gsa/action-contrast.mjs';
import { pairedPoint } from '../../../../../src/gsa/procedure-compression.mjs';
import { opening, trial } from './an667-world.mjs';
import { bank, command } from './an662-replay.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const alt = process.argv.includes('--replicate');
const rows = unpack((alt ? 'AN657-' : 'AN656-') + shard),
  data = [];
const points = unpack('AN653'),
  samples = [0, 1, 2].flatMap((i) => unpack('AN664-' + i));
for (const g of rows) {
  const { s, tick } = await opening(g, alt);
  const branches = {};
  if (g.pointer) {
    const library = lessons(points, g.fold),
      model = exemplars(samples, g.fold);
    for (const arm of ['joint', 'late', 'separate', 'local', 'untrained', 'edge', 'once', 'reverse']) {
      const r = await trial(s, tick, arm === 'untrained' ? [] : library, model, arm, pairedPoint);
      assert.ok(r.trace.every((e) => !e.from.includes(g.fold)));
      branches[arm] = r;
    }
  } else if (!g.tests.at(-1).pass) {
    const run = g.branches.gate ?? g.branches.prior;
    const replay = await bank(s).run(run.events.map((e) => command(s, e)));
    assert.deepEqual(
      replay.after,
      run.events.map((e) => e.after),
    );
    assert.equal(replay.pass, run.pass);
  }
  data.push({ code: g.code, split: g.split, fold: g.fold, matched: hash(g), tick: tick.length, branches });
}
const id = (alt ? 'AN671-alt-' : 'AN671-') + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  ...Object.keys(data.find((t) => t.branches.joint).branches).map(
    (k) =>
      k +
      '=' +
      data
        .filter((g) => g.branches[k]?.pass)
        .map((t) => t.code)
        .join(','),
  ),
);
