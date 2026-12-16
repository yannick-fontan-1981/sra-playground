// Run from any working directory with the input JSONL produced by harvest.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { checkRun } from '../../../../scripts/verify-sic-continuity.mjs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { placementFacts } from '../../../../src/sic/algebra/placement-recall.ts';
import { heldMethods } from './held-methods.mjs';
import { comparePlacement } from './compare-placement.mjs';

const [path, out] = process.argv.slice(2);
const registry = {
  SS07: { game: 'SS07', family: 'Sinking Star' },
  DIM2: { game: 'DIM2', family: 'Dimensions' },
  DIMS: { game: 'DIMS', family: 'Dimensions' },
};
const selected = heldMethods(
  {
    target: 'DIM2',
    catalogue: registry,
    origins: [
      { id: 'source', source: 'SS07' },
      { id: 'target', source: 'DIM2' },
      { id: 'relative', source: 'DIMS' },
      { id: 'mixed', parents: ['relative', 'source'] },
    ],
  },
  (o) => {
    assert.equal(o.id, 'source');
    return [];
  },
);
assert.deepEqual(selected.excluded, ['target', 'relative', 'mixed']);
const run = JSON.parse(readFileSync(path, 'utf8'));
assert.equal(run.code, 'SS07');
checkRun(run);
const searches = readFileSync(path + '.search', 'utf8')
  .trim()
  .split('\n')
  .map((s) =>
    JSON.parse(s, (_, v) =>
      Array.isArray(v?.set) ? new Set(v.set) : Array.isArray(v?.map) ? new Map(v.map) : v,
    ),
  );
assert.equal(searches.length, 1);
const { span, pose, model, count } = searches[0];
const tickets = run.executedTickets;
const strategy = 'load_the_platforms_for_permanent_crossing';
const first = tickets.findIndex((r) => r.actorPlan?.strategy === strategy);
const issued = tickets.slice(first, first + count);
assert.ok(
  first > 0 &&
    count > 0 &&
    issued.length === count &&
    issued.every((t) => t.actorPlan?.strategy === strategy && t.outcome?.matched),
);
const sim = createGameDispatcher();
let snap = await sim.dispatch({ type: 'load', code: run.code, level: 1 });
for (const t of tickets.slice(0, first))
  snap = await sim.dispatch({ type: 'action', actionId: +t.action.slice(6), data: t.data ?? {} });
assert.equal(snap.level, issued[0].level);
assert.equal(model.capacity[model.activeActor], 1);
assert.equal(new Set(span).size, span.length);
const proof = createHash('sha256')
  .update(
    JSON.stringify(tickets.slice(0, first + count).map((t) => [t.level, t.action, t.data, t.actionIndex])),
  )
  .digest('hex');
const facts = placementFacts(
  pose.loads.length,
  span.length,
  new Set(snap.frame.flat()).size,
  'crate',
  'platform',
);
const attempts = await comparePlacement(searches[0]);
assert.equal(attempts.find((t) => t.method === 'assign').length, count);
const { cases } = heldMethods(
  { target: 'DIM2', catalogue: registry, origins: [{ id: 'source', source: run.code }] },
  () => [{ proof, role: 'cover', facts, limit: 4096, attempts }],
);
writeFileSync(out, JSON.stringify({ cases }, null, 2) + '\n');
console.log(JSON.stringify({ level: snap.level, issued: issued.length, attempts }));
