import assert from 'node:assert/strict';
import { games } from './an469-native.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { ColdPolicy } from '../../../../../src/gsa/cold-analogy.mjs';
import { repairFailure } from '../../../../../src/gsa/contrast-repair.mjs';
import { phaseRules, binding, phaseStep } from '../../../../../src/gsa/phase-transfer.mjs';
import { induce, recall, orient, dispatch } from '../../../../../src/gsa/functional-relay.mjs';
import { rulesFor, gate } from '../../../../../src/gsa/functional-trigger.mjs';
import { lessons } from '../../../../../src/gsa/interaction-conditions.mjs';
import { pointTrial } from './an655-point.mjs';
import { world, copyAgent } from './an630-world.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const alt = process.argv.includes('--replicate'),
  data = [];
const library = [0, 1, 2].flatMap((i) => unpack('AN640-' + i));
const sources = unpack('AN633'),
  samples = unpack('AN650'),
  points = unpack('AN653');
for (const [idx, { code, fold, split }] of games.entries()) {
  if (idx % 3 !== shard) continue;
  const s = await world(code, alt ? 'AN623/v1/' : undefined),
    agent = new ColdPolicy(s.commands),
    tests = [];
  for (let t = 0; t < 2 && !tests.at(-1)?.pass; t++) tests.push(await s.trial(agent));
  const repair = repairFailure(tests),
    phase = binding(phaseRules(sources, fold), s.commands, tests);
  const { clocks, returns } = induce(library, fold);
  const open = !tests.at(-1)?.pass && !phase && !repair.length;
  const geometry = open ? orient(s.b.frame, s.commands, tests) : null,
    route = open ? recall(returns, s.commands, tests) : null;
  const plan = { clocks, geometry, route };
  const rules = rulesFor(samples, fold, s.commands, route ? null : geometry);
  const pointer = open && !geometry && !route && s.commands.some((c) => c.id === 6);
  const seal = hash({ phase, repair, plan, tests });
  const branches = {};
  if (!tests.at(-1)?.pass) {
    const previous = phase
      ? (ev) => phaseStep(phase, ev, 'phase')
      : (ev, f) => dispatch(plan, ev, 'analogy', f);
    branches.prior = await s.trial(copyAgent(agent), repair, null, !!(geometry || route), previous);
    if (rules.length)
      for (const arm of ['gate', 'inverted']) {
        branches[arm] = await s.trial(
          copyAgent(agent),
          [],
          null,
          true,
          gate(geometry, rules, s.b.frame, arm === 'inverted'),
        );
      }
    if (pointer) {
      const cases = lessons(points, fold);
      for (const arm of [
        'local',
        'reactive',
        'blind',
        'wrong',
        'analogy',
        ...Array.from({ length: 7 }, (_, i) => 'fixed/' + (i + 1)),
      ]) {
        const run = await pointTrial(s, cases, arm);
        assert.ok(run.events.every((e) => !e.from.includes(fold)));
        branches[arm] = run;
      }
    }
  }
  data.push({ code, fold, split, tests, seal, pointer, rules, branches });
}
const id = (alt ? 'AN657-' : 'AN656-') + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  data.filter((r) => r.pointer).length,
  data.filter((r) => r.rules.length).length,
  data.filter((r) => r.branches.analogy?.pass).map((r) => r.code),
);
