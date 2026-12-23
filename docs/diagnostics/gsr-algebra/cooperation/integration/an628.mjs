import assert from 'node:assert/strict';
import { start, digest, step, comparable, progress } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { setting } from '../../../../../src/gsa/causal-sensor.mjs';
import { describeControls } from '../../../../../src/gsa/program-transfer.mjs';
import { hash } from './an313-receipts.mjs';
import { measure, mediation } from '../../../../../src/gsa/functional-effects.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const all = unpack('AN505'),
  sources = unpack('AN608').sources;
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
      d,
      previous = null;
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
        effect: valid ? measure(previous, before, b.frame) : null,
      });
      previous = before;
      if (!valid) break;
    }
    cache.set(key, trace);
    return trace;
  }
  const pairs = [];
  for (const seq of source.seeds) {
    const primary = await run(seq);
    assert.ok(primary.length === seq.length && primary.at(-1).pass);
    for (let j = 0; j < seq.length - 2; j++) {
      const prefix = seq.slice(0, j),
        a = primary[j];
      const skip = await run(seq.toSpliced(j, 1));
      if (skip.length !== seq.length - 1 || skip.at(-1).pass) continue;
      for (const [i] of s.commands.entries()) {
        if (i === a.i) continue;
        const counter = await run(seq.with(j, i));
        if (counter.at(-1)?.pass || counter.length !== seq.length) continue;
        assert.equal(a.state, counter[j].state);
        assert.equal(a.state, skip[j].state);
        const links = [];
        for (let k = j + 1; k < seq.length - 1; k++) {
          const p = primary[k].effect,
            x = counter[k].effect,
            o = skip[k - 1].effect;
          const m = mediation(p, x, o);
          if (!m) break;
          links.push({ ...m, main: p, other: x, absent: o });
        }
        if (!links.length) continue;
        pairs.push({
          seq,
          j,
          other: i,
          links,
          expected: primary.map((r) => r.effect),
          contrast: counter[j].effect,
          alternative: counter.map((r) => r.effect),
          omitted: skip.map((r) => r.effect),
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
const id = 'AN628-' + shard;
publish(id + '.json', { digest: store(id, records), stats });
console.log(JSON.stringify(stats));
