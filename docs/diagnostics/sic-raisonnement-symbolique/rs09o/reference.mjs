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
  const independent = [...new Set(orders.map((o) => predict(at.actor, before, o)))];
  const options = [];
  for (const d of M.inputs) {
    const actor = M.shift(at.actor, d, layout.pitch);
    if (
      !layout.cells[key(actor)] ||
      key(actor) === key(at.peer) ||
      before.obstacles.some((p) => key(p) === key(actor))
    )
      continue;
    const reply = [...new Set(orders.map((o) => projectPursuit(before, layout, d, o)?.peers.map(key)[0]))];
    // Constrain only the first move by recording the other starts as blocked.
    // A shortest simple path cannot revisit its initial pair.
    const starts = Object.fromEntries(M.inputs.filter((q) => q !== d).map((q) => [M.edgeKey(at, q[0]), at]));
    const forced = M.choose(at, { ...local, edges: { ...edges, ...starts } });
    if (
      !forced ||
      forced.selection.criterion !== 'contact_breadth_first' ||
      forced.selection.depth + 1 !== f.routeLength
    )
      continue;
    options.push({
      id: d[0],
      selected: d[0] === selected.first.input,
      reply,
      disjoint: reply.every((p) => !independent.includes(p)),
      certain: independent.length === 1 && reply.length === 1,
      consistent: reply.includes(key(forced.first.target.peer)),
    });
  }
  const actual = M.positions(M.geometricComponents(t.publicAfter.frame), layout);
  results.push({
    order: t.sequence,
    depth: f.routeLength,
    independent,
    options,
    observed: key(actual.peer),
    actorMatched: key(actual.actor) === key(f.projected.actor),
  });
  visits[M.pairKey(at)] = (visits[M.pairKey(at)] ?? 0) + 1;
  edges[M.edgeKey(at, selected.first.input)] = { ...actual, evidence: '' };
}
const path = new URL('reference.json', import.meta.url);
if (process.argv[2] === 'capture')
  writeFileSync(path, JSON.stringify(results, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(results, JSON.parse(readFileSync(path)));
console.log(results.length, results.filter((t) => t.options.length > 1).length);
console.log(
  results
    .filter((t) => t.options.some((o) => o.disjoint))
    .map((t) => [
      t.order,
      t.options
        .map(
          (o) =>
            o.id.slice(-1) +
            (o.selected ? '*' : '') +
            (o.disjoint ? '+' : '-') +
            (o.certain ? '' : '?') +
            (o.consistent ? '' : '!'),
        )
        .join(' '),
    ]),
);
