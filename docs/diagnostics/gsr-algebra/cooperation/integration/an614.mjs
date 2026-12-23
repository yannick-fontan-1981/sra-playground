import assert from 'node:assert/strict';
import { start, digest, step, comparable, progress } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { setting, response, difference } from '../../../../../src/gsa/causal-sensor.mjs';
import { describeControls } from '../../../../../src/gsa/program-transfer.mjs';
import { hash } from './an313-receipts.mjs';
const all = unpack('AN505'),
  sources = unpack('AN608').sources;
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const records = [];
for (const [idx, source] of sources.entries()) {
  if (idx % 3 !== shard) continue;
  const matches = all.filter(
    (g) =>
      g.split === 'development' &&
      g.fold === source.fold &&
      hash(describeControls(g.blocks[0], g.commands)) === hash(source.controls),
  );
  assert.equal(matches.length, 1);
  const { code } = matches[0];
  const s = await start(code, 1),
    cache = new Map();
  let calls = 0;
  async function run(path) {
    const key = path.join('/');
    if (cache.has(key)) return cache.get(key);
    let b = s.b,
      d;
    const trace = [];
    for (const i of path) {
      const c = s.commands[i];
      if (!b.availableActionIds.includes(c.id)) break;
      const before = b.frame,
        state = digest(b);
      if (!d) {
        const x = await s.run(c);
        d = x.d;
        b = x.end;
      } else b = await step(d, c);
      calls++;
      const valid = comparable(s.b, b);
      trace.push({
        i,
        state,
        after: digest(b),
        pass: progress(s.b, b),
        effect: valid ? response(before, b.frame) : null,
      });
      if (!valid) break;
    }
    cache.set(key, trace);
    return trace;
  }
  const pairs = [];
  for (const seq of source.seeds) {
    const primary = await run(seq);
    assert.ok(primary.length === seq.length && primary.at(-1).pass);
    for (let j = 0; j < seq.length - 1; j++) {
      const prefix = seq.slice(0, j),
        a = primary[j];
      for (const [i] of s.commands.entries()) {
        if (i === a.i) continue;
        const rival = (await run([...prefix, i]))[j];
        if (!rival) continue;
        assert.equal(a.state, rival.state);
        const delta = difference(a.effect, rival.effect);
        if (!delta?.some(Boolean)) continue;
        // Keep only substitutions that break this particular winning continuation.
        const counter = await run(seq.with(j, i));
        if (counter.at(-1)?.pass || counter.length !== seq.length) continue;
        pairs.push({
          seq,
          j,
          other: i,
          delta,
          expected: primary.map((r) => r.effect),
          contrast: rival.effect,
        });
      }
    }
  }
  records.push({
    idx,
    fold: source.fold,
    split: source.split,
    context: setting(s.b.frame),
    commands: s.commands.map((c) => c.id),
    pairs,
    calls,
  });
}
const stats = {
  worlds: records.length,
  pairs: records.flatMap((s) => s.pairs).length,
  calls: records.reduce((a, b) => a + b.calls, 0),
};
const id = 'AN614-' + shard;
publish(id + '.json', { digest: store(id, records), stats });
console.log(JSON.stringify(stats));
