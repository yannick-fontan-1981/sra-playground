import { games } from './an469-native.mjs';
import { world, copyAgent } from './an630-world.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { ColdPolicy } from '../../../../../src/gsa/cold-analogy.mjs';
import { repairFailure } from '../../../../../src/gsa/contrast-repair.mjs';
import { phaseRules, binding, phaseStep } from '../../../../../src/gsa/phase-transfer.mjs';
import assert from 'node:assert/strict';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const repeat = process.argv.includes('--replicate');
import { induce, recall, orient, dispatch } from '../../../../../src/gsa/functional-relay.mjs';
import { hash } from './an313-receipts.mjs';
const library = [0, 1, 2].flatMap((i) => unpack('AN640-' + i));
const sources = unpack('AN633'),
  data = [];
for (const [idx, { code, fold, split }] of games.entries()) {
  if (idx % 3 !== shard) continue;
  const s = await world(code, repeat ? 'AN623/v1/' : undefined),
    agent = new ColdPolicy(s.commands);
  const rules = phaseRules(sources, fold),
    tests = [];
  for (let t = 0; t < 2 && !tests.at(-1)?.pass; t++) tests.push(await s.trial(agent));
  const phase = binding(rules, s.commands, tests),
    repair = repairFailure(tests);
  const { clocks, returns } = induce(library, fold);
  const open = !tests.at(-1)?.pass && !phase && !repair.length;
  const geometry = open ? orient(s.b.frame, s.commands, tests) : null;
  const route = open ? recall(returns, s.commands, tests) : null;
  const plan = { clocks, geometry, route };
  const seal = hash({ plan, phase, repair, tests });
  const branches = {},
    cache = new Map();
  for (const arm of ['prior', 'single', 'spatial', 'wrong', 'strong', 'analogy']) {
    if (tests.at(-1)?.pass) {
      branches[arm] = tests;
      continue;
    }
    const local = arm === 'single' || arm === 'spatial';
    const active = arm !== 'prior' && ((route && !local) || geometry);
    const key = active ? arm : 'prior';
    if (!cache.has(key)) {
      const control = phase
        ? (events) => phaseStep(phase, events, 'phase')
        : active
          ? (events, frame) => dispatch(plan, events, arm, frame)
          : null;
      const run = await s.trial(copyAgent(agent), repair, null, !!active, control);
      cache.set(key, tests.concat(run));
    }
    branches[arm] = cache.get(key);
  }
  assert.equal(hash({ plan, phase, repair, tests }), seal);
  data.push({ code, fold, split, plan, seal, phase, repair, branches });
}
const id = (repeat ? 'AN645-' : 'AN644-') + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  data.filter((g) => g.plan.geometry).length,
  data.filter((g) => g.plan.route).length,
  ...Object.keys(data[0].branches).map((k) => k + '=' + data.filter((g) => g.branches[k].at(-1).pass).length),
);
