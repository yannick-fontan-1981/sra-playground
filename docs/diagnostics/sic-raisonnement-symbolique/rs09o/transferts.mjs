import { gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { motion as M } from './lecteur.mjs';
import { readPursuitState, projectPursuit } from '../../../../src/sic/pursuit-forecast.ts';
const { reviewRetreat } = await import('../../../../src/sic/tracked-reactions.ts');
const { reactiveApproachChoice } = await import('../../../../src/sic/choice-motion-rationales.ts');
import { renderSentence, isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
const proof = JSON.parse(
  gunzipSync(
    readFileSync(
      new URL('../../../../public/sic-lot-1-review/campaign-2/FUIT-source-proof.json.gz', import.meta.url),
    ),
  ),
);
const t = proof.examples[11],
  f = t.choice.facts,
  original = t.publicBefore.frame;
const {
  bounds: [l, u, r, b],
} = M.layoutFor(original, M.geometricComponents(original));

function trial(flipX, flipY, offset, palette) {
  const board = original.map((row) => row.map((v) => (v + palette) % 16));
  for (let y = u; y <= b; y++) for (let x = l; x <= r; x++) board[y][x] = board[0][0];
  for (let y = u; y <= b; y++)
    for (let x = l; x <= r; x++)
      board[flipY ? b + u - y : y][offset + (flipX ? r + l - x : x)] = (original[y][x] + palette) % 16;
  const parts = M.geometricComponents(board),
    layout = M.layoutFor(board, parts);
  assert.ok(layout);
  const at = M.positions(parts, layout),
    [x, y] = layout.goals[0],
    before = readPursuitState(board, layout, board[y][x]);
  const rotate = ([, a, b]) => M.inputs.find((d) => d[1] === (flipX ? -a : a) && d[2] === (flipY ? -b : b));
  const hypotheses = f.forecast.hypotheses.map((h) => ({ ...h, order: h.order.map(rotate) }));
  const orders = f.forecast.calibratedOrders.map((o) => o.map(rotate));
  const local = { epoch: 1, layout, edges: {}, visits: {}, hypotheses, refs: [], count: 0 };
  const choose = (omit) => {
    globalThis.omit = omit;
    const model = M.choose(at, local),
      legs = M.legsOf(model.tail);
    const result = M.compareTrackedStarts('initial', local, before, orders, legs, 0, true);
    globalThis.omit = undefined;
    const first = legs[0].plan,
      direction = M.inputs.find((d) => d[0] === first.input);
    const after = projectPursuit(before, layout, direction, orders[0]);
    const verdict = reviewRetreat(result, 'initial', direction[0], before, after);
    const facts = {
      ...f,
      retreat: result,
      before: at,
      projected: first.target,
      routeLength: legs.length,
      rank: model.selection,
    };
    const explanation = reactiveApproachChoice(facts, ['initial']);
    assert.ok(isReasoningClause(explanation.clause));
    const sentence = renderSentence(explanation.clause);
    return {
      input: first.input,
      depth: legs.length,
      verdict,
      conditional: result.forecast.conditional,
      independent: result.forecast.independent,
      sentence,
    };
  };
  const active = choose(),
    disabled = choose('C13');
  return { flipX, flipY, offset, palette, at, active, disabled };
}
const results = [
  [false, false, 0, 0],
  [true, false, 1, 3],
  [false, true, -1, 2],
  [true, true, 2, 4],
].map((v) => trial(...v));
for (const { active: a, disabled: d, flipX, flipY } of results) {
  assert.deepEqual(
    [a.input, d.input, a.depth, d.depth],
    [flipX ? 'ACTION3' : 'ACTION4', flipY ? 'ACTION2' : 'ACTION1', 6, 6],
  );
  assert.equal(a.verdict, 'conditional-only');
  assert.equal(d.verdict, 'indistinguishable');
  assert.match(a.sentence, /conditional model/);
  assert.doesNotMatch(d.sentence, /conditional model/);
}
console.log(results.map((r) => [r.active.input, r.disabled.input, r.active.depth, r.active.verdict]));
console.log(results[0].active.sentence);
const path = new URL('transferts.json', import.meta.url);
if (process.argv[2] === 'capture') writeFileSync(path, JSON.stringify(results, null, 2) + '\n');
else assert.deepEqual(results, JSON.parse(readFileSync(path)));
