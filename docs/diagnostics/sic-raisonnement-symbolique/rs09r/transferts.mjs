import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { motion as M } from '../rs09o/lecteur.mjs';
import { read, save } from './archive.mjs';
import {
  readPursuitState,
  pursuitStateKey,
  projectPursuit,
  planPursuit,
  pursuitPointKey as key,
} from '../../../../src/sic/pursuit-forecast.ts';
import { isReasoningClause, renderSentence } from '../../../../src/sic/reasoning-english.ts';
const { reviewRoute, revisedPursuit } = await import('../../../../src/sic/pursuit-revision.ts');
const { forecastRetreat, chooseRetreat } = await import('../../../../src/sic/tracked-reactions.ts');
const { reactiveApproachChoice } = await import('../../../../src/sic/choice-motion-rationales.ts');
const proof = JSON.parse(
  gunzipSync(
    readFileSync(
      new URL('../../../../public/sic-lot-1-review/campaign-2/FUIT-source-proof.json.gz', import.meta.url),
    ),
  ),
);
const original = proof.examples[0].publicBefore.frame;
const base = M.layoutFor(original, M.geometricComponents(original));
const [a] = read('../rs09o/parcours'),
  pivot = a.issued[21],
  measured = a.observed.find((r) => r.at === pivot.at);
let orders = M.permutations(M.inputs);
const disagreements = [];
for (const t of a.issued) {
  const v = a.observed.find((k) => k.at === t.at);
  if (!v) continue;
  const action = M.inputs.find((d) => d[0] === t.command);
  const before = orders;
  orders = orders.filter((order) => {
    const p = projectPursuit(v.first, base, action, order);
    return p && pursuitStateKey(p) === pursuitStateKey(v.second);
  });
  if (key(t.forecast.peer) === key(v.actual.peer)) continue;
  const question = reviewRoute(
    t.retreat,
    { source: t.source, after: v.after, input: t.command, epoch: t.level },
    t.forecast,
    v.first,
    v.second,
    before[0],
  );
  assert.ok(question);
  disagreements.push({
    order: t.order,
    orders: before.length,
    contrast: question.contrast,
    unique: question.review.unique,
    answers: question.review.answers.map((r) => [r.model, r.status]),
  });
}
assert.deepEqual(
  disagreements.map((t) => t.order),
  [1, 14, 16, 19, 22, 29, 32],
);
assert.deepEqual(
  disagreements.filter((t) => t.unique).map((t) => t.order),
  [22],
);
assert.equal(orders.length, 1);
function transfer(turn, pitch, size, offset, actor, peer, obstacle) {
  const cells = Object.keys(base.cells).map((p) => p.split(',').map(Number));
  const x0 = Math.min(...cells.map((p) => p[0])),
    y0 = Math.min(...cells.map((p) => p[1]));
  const rotate = ([x, y]) => (turn === 1 ? [-y, x] : turn === 2 ? [y, -x] : [x, y]);
  const normalized = ([x, y]) => rotate([(x - x0) / base.pitch, (y - y0) / base.pitch]);
  const shift = [0, 1].map((i) => Math.min(...cells.map((p) => normalized(p)[i])));
  const change = (p) => normalized(p).map((n, i) => offset[i] + pitch * (n - shift[i]));
  const direction = ([, dx, dy]) => {
    const [x, y] = rotate([dx, dy]);
    return M.inputs.find((d) => d[1] === x && d[2] === y);
  };
  const terrain = {
    cells: Object.fromEntries(cells.map((p) => [key(change(p)), true])),
    pitch,
    size,
    actor,
    peer,
  };
  const display = (state) => {
    const frame = Array.from({ length: 80 }, () => Array(80).fill(0));
    for (const [coords, ink] of [
      [state.actor, actor],
      ...state.peers.map((p) => [p, peer]),
      ...state.obstacles.map((p) => [p, obstacle]),
    ]) {
      const [x, y] = change(coords);
      for (let v = y; v < y + size; v++) frame[v].fill(ink, x, x + size);
    }
    const result = readPursuitState(frame, terrain, obstacle);
    assert.ok(result);
    return result;
  };
  const first = display(measured.first),
    second = display(measured.second),
    d = direction(M.inputs.find((d) => d[0] === pivot.command)),
    order = orders[0].map(direction);
  const planned = { actor: change(pivot.forecast.actor), peer: change(pivot.forecast.peer) };
  const source = 'scene/' + turn,
    after = 'return/' + turn,
    input = d[0],
    stamp = { source, input, after, epoch: 7 };
  const at = { source: after, epoch: 7 };
  const forecast = forecastRetreat(source, terrain, first, [order], d);
  const raw = chooseRetreat([forecast]);
  assert.deepEqual(projectPursuit(first, terrain, d, order), second);
  const objection = reviewRoute(raw, stamp, planned, first, second, order);
  assert.ok(objection.contrast);
  assert.equal(objection.review.unique, 'conditional');
  const run = (o, ref = at, now = second, beliefs = [order]) =>
    revisedPursuit(o, ref, now, terrain, beliefs, 50);
  const active = run(objection);
  assert.equal(active.length, 18);
  globalThis.omit = 'C13';
  const cut = reviewRoute(chooseRetreat([forecast]), stamp, planned, first, second, order);
  globalThis.omit = undefined;
  assert.deepEqual(objection.review, cut.review);
  assert.equal(cut.contrast, false);
  assert.equal(run(cut), undefined);
  for (const c of [
    null,
    { ...second, actor: first.actor },
    { ...second, obstacles: first.obstacles.slice(1) },
  ]) {
    assert.equal(reviewRoute(raw, stamp, planned, first, c, order), undefined);
  }
  for (const delta of [{ source: 'other' }, { input: 'other' }, { source: '' }, { after: '' }]) {
    assert.equal(reviewRoute(raw, { ...stamp, ...delta }, planned, first, second, order), undefined);
  }
  assert.equal(run(objection, at, first), undefined);
  assert.equal(run(objection, { ...at, epoch: 8 }), undefined);
  assert.equal(run(objection, { ...at, source: 'unrelated' }), undefined);
  assert.equal(run(objection, at, second, [order.slice().reverse()]), undefined);
  assert.equal(run(objection, at, second, [order, order.slice().reverse()]), undefined);
  const staticCells = { ...terrain.cells };
  for (const p of second.obstacles) delete staticCells[key(p)];
  const fixed = { ...terrain, cells: staticCells };
  const admissible = M.inputs
    .filter((d) => {
      const x = projectPursuit(second, fixed, d, order);
      return x && planPursuit(x, fixed, order, new Set(), active.length - 1)?.contactIn === active.length - 1;
    })
    .map((d) => d[0]);
  assert.ok(admissible.includes(active[0].input));
  assert.ok(admissible.includes(direction(M.inputs.find((d) => d[0] === a.issued[22].command))[0]));
  const facts = {
    ...proof.examples[0].choice.facts,
    objection,
    routeLength: active.length,
    routeGoal: 'contact',
    before: active[0].from,
    projected: active[0].target,
  };
  const choice = reactiveApproachChoice(facts, [source, after]);
  assert.ok(isReasoningClause(choice.clause));
  const explanation = renderSentence(choice.clause);
  return {
    turn,
    pitch,
    size,
    offset,
    actor,
    peer,
    obstacle,
    input,
    observed: objection.observed,
    predicted: objection.predicted,
    first: active[0].input,
    admissible,
    length: active.length,
    explanation,
  };
}
const variants = [
  [0, 5, 3, [3, 4], 1, 4, 6],
  [1, 3, 2, [8, 10], 7, 12, 2],
  [2, 4, 1, [5, 11], 9, 8, 13],
].map((args) => transfer(...args));
for (const k of ['input', 'explanation']) assert.equal(new Set(variants.map((t) => t[k])).size, 3);
const results = { disagreements, variants };
if (process.argv.includes('--write')) save('transferts', results);
else assert.deepEqual(read('transferts'), results);
console.log(variants.map((t) => [t.input, t.first, t.length]));
