import assert from 'node:assert/strict';
import { unpack, store } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { lessons } from '../../../../../src/gsa/interaction-conditions.mjs';
import { exemplars } from '../../../../../src/gsa/action-contrast.mjs';
import { panel, train } from '../../../../../src/gsa/role-cues.mjs';
import { prepare, nativeProposal, play } from './an677-world.mjs';
import { bank, command } from './an662-replay.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const alt = process.argv.includes('--replicate');
const rows = unpack((alt ? 'AN657-' : 'AN656-') + shard),
  data = [];
const points = unpack('AN653'),
  samples = [0, 1, 2].flatMap((i) => unpack('AN664-' + i)),
  sources = read('AN678.json');
for (const g of rows) {
  const ctx = await prepare(g, alt),
    { s, tick } = ctx;
  const branches = {};
  let grid = false;
  if (g.pointer) {
    const lib = lessons(points, g.fold),
      model = exemplars(samples, g.fold),
      cues = train(sources, g.fold);
    grid = !!panel(s.b.frame);
    branches.hid = await nativeProposal(s);
    for (const arm of ['guard', ...(grid ? ['transfer', 'local', 'rare', 'reverse'] : [])]) {
      const r = await play(ctx, lib, model, cues, arm);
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
  data.push({
    code: g.code,
    split: g.split,
    fold: g.fold,
    matched: hash(g),
    tick: tick.length,
    grid,
    branches,
  });
}
const id = (alt ? 'AN681-' : 'AN680-') + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  ...['guard', 'hid', 'transfer', 'local', 'rare', 'reverse'].map(
    (k) =>
      k +
      '=' +
      data
        .filter((g) => g.branches[k]?.pass)
        .map((t) => t.code)
        .join(','),
  ),
);
