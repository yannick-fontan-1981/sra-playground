import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { selectTrial } from '../../../../../src/gsa/motion-inquiry.mjs';
import { replays } from './an289-receipts.mjs';
import { writeFileSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const plans = {};
for await (const { code, effects, packets } of replays()) {
  let tree;
  for (const [i, [, command, ticket, , from]] of effects.entries()) {
    const [rows, , level, credit, , available] = packets[i];
    tree ??= new MotionTree(rows);
    const candidate = selectTrial(tree, tree.forecast(command), command, available);
    if (candidate) {
      plans[code] = { ticket, i, from, level, ...candidate };
      break;
    }
    const [after, , l, c, state] = packets[i + 1];
    if (level !== l || credit !== c || state !== 'NOT_FINISHED') tree = undefined;
    else tree.observe(after);
  }
}
const path = new URL('AN292-plans.json', import.meta.url),
  data = JSON.stringify(plans, null, 2) + '\n';
if (process.argv.includes('--write')) writeFileSync(path, data);
assert.equal(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'), data);
console.log(Object.keys(plans).length, 'first eligible trials');
