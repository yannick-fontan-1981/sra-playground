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
const localOnly = process.argv.includes('--cycle-only');
const sources = localOnly ? [] : unpack('AN633'),
  data = [];
for (const [idx, { code, fold, split }] of games.entries()) {
  if (idx % 3 !== shard) continue;
  const s = await world(code, repeat ? 'AN623/v1/' : undefined),
    agent = new ColdPolicy(s.commands);
  const rules = localOnly ? null : phaseRules(sources, fold),
    tests = [];
  for (let t = 0; t < 2 && !tests.at(-1)?.pass; t++) tests.push(await s.trial(agent));
  const plan = binding(rules, s.commands, tests),
    repair = repairFailure(tests);
  if (plan?.rule) assert.notEqual(plan.rule.fold, fold);
  const branches = {};
  let local;
  for (const arm of localOnly ? ['local', 'cycle'] : ['local', 'immediate', 'count', 'shift', 'phase']) {
    if (tests.at(-1)?.pass) {
      branches[arm] = tests;
      continue;
    }
    if (arm === 'local' || !plan || repair.length) {
      local ??= await s.trial(copyAgent(agent), repair);
      branches[arm] = tests.concat(local);
      continue;
    }
    const run = await s.trial(copyAgent(agent), [], null, false, (events) => phaseStep(plan, events, arm));
    branches[arm] = tests.concat(run);
  }
  data.push({ code, fold, split, plan, branches });
}
const id = (localOnly ? (repeat ? 'AN636-alt-' : 'AN636-local-') : repeat ? 'AN635-' : 'AN634-') + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  data.filter((g) => g.plan).length,
  ...Object.keys(data[0].branches).map((k) => k + '=' + data.filter((g) => g.branches[k].at(-1).pass).length),
);
