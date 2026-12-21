import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { replays } from './an289-receipts.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { investigate, experimentChoice } from '../../../../../src/gsa/investigation-choice.mjs';
const plans = {},
  survey = {},
  calls = {},
  ablations = {};
const inc = (o, k) => (o[k] = (o[k] ?? 0) + 1);
for await (const { code, effects, packets } of replays()) {
  const counts = (survey[code] = {});
  let tree;
  for (const [i, [, command, ticket, , from]] of effects.entries()) {
    const [rows, , level, credit, , available] = packets[i];
    tree ??= new MotionTree(rows);
    const forecast = tree.forecast(command);
    if (forecast.questions.length) {
      const { shortlist, decision } = investigate(tree, forecast, command, available, { recover: true });
      inc(counts, decision.reason);
      for (const k of decision.calls) inc(calls, k);
      if (shortlist.length) {
        for (const ablate of ['R01', 'U03', 'E5-14', 'no restart']) {
          const cut = experimentChoice(shortlist, { ablate, recover: ablate !== 'no restart' });
          const row = (ablations[ablate] ??= { tested: 0, changed: 0 });
          row.tested++;
          row.changed += +(JSON.stringify(cut.choice) !== JSON.stringify(decision.choice));
        }
      }
      if (decision.choice && !plans[code])
        plans[code] = { ticket, i, from, level, ...decision.choice, simulation: decision.simulation };
    }
    const [after, , next, won, state] = packets[i + 1];
    if (level !== next || credit !== won || state !== 'NOT_FINISHED') tree = undefined;
    else tree.observe(after);
  }
}
assert.equal(Object.keys(survey).length, 137);
for (const [name, obj] of Object.entries({
  'AN309-plans': plans,
  'AN309-survey': { calls, ablations, survey },
})) {
  const url = new URL(name + '.json', import.meta.url);
  const data = JSON.stringify(obj, null, 2) + '\n';
  if (process.argv.includes('--write')) writeFileSync(url, data);
  assert.equal(readFileSync(url, 'utf8').replaceAll('\r\n', '\n'), data);
}
console.log({ calls, ablations, eligible: Object.keys(plans) });
