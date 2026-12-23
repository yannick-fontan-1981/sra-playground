import assert from 'node:assert/strict';
import { start, step, progress, digest } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { view } from './an682.mjs';
import { flatten, transition, describe, guardsFor, assess } from '../../../../../src/gsa/goal-conditions.mjs';
const decode = (n) => (n < 0 ? { id: -n, data: null } : { id: 6, data: { x: n % 64, y: n >> 6 } });
const alt = process.argv.includes('--replicate'),
  shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const library = read('AN701.json').library;
const old = unpack((alt ? 'AN657-' : 'AN656-') + shard),
  ref = unpack((alt ? 'AN681-' : 'AN680-') + shard),
  base = unpack((alt ? 'AN671-alt-' : 'AN671-') + shard);
const prior = [0, 1, 2].flatMap((i) => unpack((alt ? 'AN696-end-alt-' : 'AN696-end-') + i));
const data = [];
for (const [i, g] of old.entries()) {
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined),
    libraryHere = guardsFor(library, g.fold);
  const records = [];
  const joint = view(g, ref[i], base[i]).joint;
  const trials = g.tests.map((t) => t.events);
  if (!g.tests.some((t) => t.pass)) trials.push(joint.trace);
  const audit = (b, events, c, type) => {
    const facts = describe(flatten(b.frame), b.availableActionIds, events)(c);
    const exact = libraryHere.filter((t) => t.menu === facts.menu);
    const vote = assess(facts, exact);
    assert.ok(!vote.support.includes(g.fold));
    const match = libraryHere.filter((t) => t.role === facts.role);
    records.push({
      type,
      role: facts.role,
      eligible: !!exact.some((t) => t.role === facts.role),
      any: !!match.length,
      generic: assess(facts, match).support.length,
      from: vote.support,
    });
  };
  let count = 0;
  for (const events of trials) {
    let b = s.b,
      d,
      last,
      history = [];
    for (const [j, e] of events.entries()) {
      assert.equal(digest(b), e.state);
      const c = e.point ? { id: 6, data: e.point } : s.commands[e.i];
      if (j === events.length - 1) audit(b, history, c, e.pass ? 'success' : 'trial');
      const grid = flatten(b.frame);
      if (!d) {
        const r = await s.run(c);
        d = r.d;
        b = r.end;
      } else b = await step(d, c);
      assert.equal(digest(b), e.after);
      assert.equal(progress(s.b, b), e.pass);
      if (e.pass) assert.ok(b.levelsCompleted > s.b.levelsCompleted);
      history.push(transition(grid, flatten(b.frame), c, last));
      last = c;
      count++;
    }
  }
  const probes = prior.find((r) => r.code === g.code)?.arms.transfer.checks ?? [];
  for (const t of probes.filter((t) => t.expected === 'credit')) {
    let b = s.b,
      d,
      last,
      history = [];
    for (const [j, v] of t.path.entries()) {
      const c = decode(v),
        grid = flatten(b.frame);
      if (j === t.path.length - 1) audit(b, history, c, 'suspected');
      if (!d) {
        const r = await s.run(c);
        d = r.d;
        b = r.end;
      } else b = await step(d, c);
      history.push(transition(grid, flatten(b.frame), c, last));
      last = c;
    }
    assert.equal(digest(b), t.after);
    assert.ok(!progress(s.b, b));
  }
  data.push({ code: g.code, split: g.split, fold: g.fold, count, pass: joint.pass, records });
}
const id = (alt ? 'AN702-alt-' : 'AN702-') + shard;
if (process.argv.includes('--record')) process.argv.push('--write');
publish(id + '.json', data);
console.log(
  id,
  data.length,
  'false positives',
  data.reduce((n, t) => n + t.records.filter((r) => r.type === 'suspected').length, 0),
);
