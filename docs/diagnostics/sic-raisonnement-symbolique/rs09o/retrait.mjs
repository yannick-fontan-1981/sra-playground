import { gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { motion as M } from './lecteur.mjs';
import { readPursuitState, projectPursuit, projectRetreat } from '../../../../src/sic/pursuit-forecast.ts';
const prior = JSON.parse(
  gunzipSync(
    readFileSync(
      new URL('../../../../public/sic-lot-1-review/campaign-2/FUIT-source-proof.json.gz', import.meta.url),
    ),
  ),
);
const rows = prior.examples.filter((t) => t.choice.facts.kind === 'tracked');
const key = (p) => p.join(',');
const visits = {},
  edges = {},
  results = [];
const first = rows[0].publicBefore.frame,
  layout = M.layoutFor(first, M.geometricComponents(first));
const [x, y] = layout.goals[0],
  ink = first[y][x];
const predict = (actor, before, order) =>
  projectRetreat(actor, before.peers, before.obstacles, layout, order)?.map(key)[0];
for (const t of rows) {
  const f = t.choice.facts,
    before = readPursuitState(t.publicBefore.frame, layout, ink),
    at = f.before;
  const local = {
    epoch: t.level,
    layout,
    edges,
    visits,
    hypotheses: f.forecast.hypotheses,
    refs: [],
    count: t.sequence - 1,
  };
  const selected = M.choose(at, local);
  assert.deepEqual(
    [selected.first.input, selected.first.target, selected.selection.depth + 1],
    ['ACTION' + t.command.id, f.projected, f.routeLength],
  );
  if (f.contact) break;
  const orders = f.forecast.calibratedOrders.length
    ? f.forecast.calibratedOrders
    : local.hypotheses.filter((q) => q.matches === local.hypotheses[0].matches).map((q) => q.order);

  const detail = (omit) => {
    globalThis.omit = omit;
    const legs = M.legsOf(selected.tail);
    const trial = M.compareTrackedStarts(
      'source',
      local,
      before,
      orders,
      legs,
      0,
      local.hypotheses[0].matches >= 2,
    );
    globalThis.omit = undefined;
    return { first: legs[0].plan.input, depth: legs.length, trial: trial?.comparison };
  };
  const active = detail(),
    cut = detail('C13');
  assert.equal(cut.first, selected.first.input);
  assert.equal(active.depth, cut.depth);
  const actual = M.positions(M.geometricComponents(t.publicAfter.frame), layout);
  if (active.first !== cut.first) results.push({ order: t.sequence, active, cut });
  visits[M.pairKey(at)] = (visits[M.pairKey(at)] ?? 0) + 1;
  edges[M.edgeKey(at, selected.first.input)] = { ...actual, evidence: '' };
}

console.log(JSON.stringify(results));
assert.deepEqual(
  results.map((t) => t.order),
  [12],
);
const path = new URL('retrait.json', import.meta.url);
if (process.argv[2] === 'capture')
  writeFileSync(path, JSON.stringify(results, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(results, JSON.parse(readFileSync(path)));
