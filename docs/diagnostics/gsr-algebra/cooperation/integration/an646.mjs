// Additional post-scoring control. No AN638/640 data or route template.
// Reproduce AN636 (including its priority cases), then try fixed doses.
import { games } from './an469-native.mjs';
import { world, copyAgent } from './an630-world.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { ColdPolicy } from '../../../../../src/gsa/cold-analogy.mjs';
import { repairFailure } from '../../../../../src/gsa/contrast-repair.mjs';
import { phaseRules, binding, phaseStep } from '../../../../../src/gsa/phase-transfer.mjs';
import { orient } from '../../../../../src/gsa/functional-relay.mjs';
import { follow } from './an565-native.mjs';
import assert from 'node:assert/strict';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const repeat = process.argv.includes('--replicate');
const sources = unpack('AN633'),
  data = [];
for (const [idx, { code, fold, split }] of games.entries()) {
  if (idx % 3 !== shard) continue;
  const s = await world(code, repeat ? 'AN623/v1/' : undefined),
    agent = new ColdPolicy(s.commands),
    tests = [];
  for (let t = 0; t < 2 && !tests.at(-1)?.pass; t++) tests.push(await s.trial(agent));
  const phase = binding(phaseRules(sources, fold), s.commands, tests),
    repair = repairFailure(tests);
  const g = !tests.at(-1).pass && !phase && !repair.length ? orient(s.b.frame, s.commands, tests) : null;
  const branches = {},
    won = new Set();
  let shared;
  for (let dose = 1; dose <= 7; dose++) {
    if (!shared) {
      const control = g
        ? (events) =>
            events.some((e) => e.i !== g.a || !e.effect?.n)
              ? null
              : { kind: 'fixed', i: events.length < dose ? g.a : g.b }
        : phase
          ? (events) => phaseStep(phase, events, 'phase')
          : null;
      const r = tests.at(-1).pass
        ? tests
        : tests.concat(await s.trial(copyAgent(agent), repair, null, !!g, control));
      const last = r.at(-1),
        path = last.events.map((e) => e.i),
        id = path.join('/');
      if (last.pass && !won.has(id)) {
        const replay = await follow(s, path);
        assert.ok(replay.pass && replay.b.levelsCompleted > s.b.levelsCompleted);
        assert.deepEqual(
          replay.edges.map((e) => e.after),
          last.events.map((e) => e.after),
        );
        won.add(id);
      }
      if (!g) shared = r;
      branches[dose] = r;
    } else branches[dose] = shared;
  }
  data.push({ code, fold, split, geometry: g, branches });
}
const id = (repeat ? 'AN646-alt-' : 'AN646-') + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  ...Object.keys(data[0].branches).map((k) => data.filter((g) => g.branches[k].at(-1).pass).length),
);
