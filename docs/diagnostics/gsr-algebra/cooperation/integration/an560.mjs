import assert from 'node:assert/strict';
import { start, digest, step, comparable, progress } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { unpack } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
import { basis, context } from '../../../../../src/gsa/intervention-effects.mjs';
import { proposal, judge } from '../../../../../src/gsa/causal-pair.mjs';
import { satisfaction } from '../../../../../src/gsa/joint-effects.mjs';
const shard = Number(process.argv.find((k) => k.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const archive = new Map(unpack('AN505').map((g) => [g.code, g]));
const rows = [];
for (const [idx, g] of read('AN553.json').games.entries()) {
  if (idx % 3 !== shard) continue;
  const { code, prefix, state, split, fresh, unprobed } = g;
  const s = await start(code, 1);
  const { blocks, commands } = archive.get(code);
  assert.deepEqual(s.commands, commands);
  let calls = 0;
  async function reset() {
    let d,
      b = s.b;
    for (const i of prefix) {
      if (!d) {
        const launch = await s.run(commands[i]);
        d = launch.d;
        b = launch.end;
      } else b = await step(d, commands[i]);
      calls++;
    }
    assert.equal(digest(b), state);
    return { b, d };
  }
  const origin = await reset();
  const legal = commands.flatMap((c, i) => (origin.b.availableActionIds.includes(c.id) ? [i] : []));
  const block = context(blocks.map(basis), state, prefix);
  const plans = Object.fromEntries(
    ['fixed', 'compose'].map((name) => [name, proposal(block, origin.b.frame, legal, name)]),
  );
  const seal = hash(plans);
  const cache = new Map(),
    heads = new Map();
  async function run(pair, force = false) {
    const key = pair.join('/');
    if (cache.has(key) && !force) return cache.get(key);
    let { b, d } = await reset();
    const [i, k] = pair;
    if (!d) {
      const launch = await s.run(commands[i]);
      d = launch.d;
      b = launch.end;
    } else b = await step(d, commands[i]);
    calls++;
    const middle = digest(b);
    if (heads.has(i)) assert.equal(heads.get(i), middle);
    heads.set(i, middle);
    const afterFirst = b.frame;
    const issued = comparable(s.b, b) && b.availableActionIds.includes(commands[k].id);
    if (issued) {
      b = await step(d, commands[k]);
      calls++;
    }
    const result = {
      frame: issued && comparable(s.b, b) ? b.frame : null,
      afterFirst,
      trace: { middle, after: digest(b), issued, pass: progress(s.b, b) },
    };
    if (force) assert.deepEqual(result.trace, cache.get(key).trace);
    cache.set(key, result);
    return result;
  }
  const arms = {};
  for (const [name, p] of Object.entries(plans)) {
    if (!p) continue;
    const {
      seq: [a, b],
      domains,
    } = p;
    assert.notEqual(a, b);
    const frame = {},
      traces = {};
    for (const [tag, pair] of Object.entries({ aa: [a, a], ab: [a, b], ba: [b, a], bb: [b, b] })) {
      const r = await run(pair);
      frame[tag] = r.frame;
      traces[tag] = r.trace;
    }
    const repeat = await run([a, b], true);
    arms[name] = {
      seq: [a, b],
      domains: domains.map((r) => r.length),
      first: satisfaction(repeat.afterFirst, domains)[0],
      verdict: judge(p, frame),
      traces,
    };
  }
  rows.push({ code, split, fresh, unprobed, state, seal, calls, arms });
}
publish('AN560-' + shard + '.json', rows);
console.log(shard, rows.length, rows.filter((r) => r.arms.compose).length);
