import test from 'node:test';
import assert from 'node:assert/strict';
import { chartContinuations } from '../src/sic/chart-continuations.ts';
import {
  chartEdgeKey,
  chartPointKey,
  type ChartEdge,
  type MeasuredChart,
} from '../src/logos-engine/v6-chart-navigation-geometry.ts';
const dirs = { east: [1, 0], north: [0, -1], west: [-1, 0], south: [0, 1] } as const;
const a: [number, number] = [1, 1],
  b: [number, number] = [1, 3],
  target: [number, number] = [3, 1];
function edge(from: [number, number], to: [number, number]): ChartEdge {
  return { from, to, delta: [Math.sign(to[0] - from[0]), Math.sign(to[1] - from[1])], annotation: 1 };
}
const links = [
  edge(a, [2, 1]),
  edge([2, 1], target),
  edge(b, [1, 2]),
  edge([1, 2], a),
  edge(b, [2, 3]),
  edge([2, 3], [3, 3]),
  edge([3, 3], [3, 2]),
  edge([3, 2], target),
];
const chart: MeasuredChart = {
  nodes: [],
  links,
  origin: a,
  current: a,
  pitch: 1,
  goal_annotation_hypothesis: 3,
  slots: [],
  slot_background: 0,
  field_bottom: 4,
  evidence: ['old'],
  epoch: 1,
};
function judge(
  reversed = false,
  cut = false,
  excluded = new Set<string>(),
  budget = 4,
  available = Object.keys(dirs),
) {
  return chartContinuations(
    { ...chart, links: reversed ? [...links].reverse() : links },
    [a, b],
    target,
    excluded,
    cut ? [chartEdgeKey(links.at(-1)!)] : [],
    dirs,
    available,
    'now',
    budget,
  );
}
test('the only common shortest direction survives reordering of equal-cost links and the second hypothesis remains live', () => {
  for (const rev of [false, true]) {
    const r = judge(rev);
    assert.equal(r.command, 'east');
    assert.deepEqual(
      r.routes?.map((p) => p.length),
      [2, 4],
    );
    const action = r.viability?.rows.find((t) => t.command === r.command)!;
    assert.deepEqual(action.support, [chartPointKey(a), chartPointKey(b)]);
    assert.equal(action.question?.id, 'C15');
    assert.equal(action.policy, null);
  }
});
test('withhold a shared move after a blocked link, ambiguous destination, unobserved command or short horizon', () => {
  for (const rev of [false, true]) {
    assert.equal(judge(rev, true).command, undefined);
    assert.equal(judge(rev, false, new Set([chartPointKey([3, 2])])).command, undefined);
    assert.equal(judge(rev, false, new Set(), 3).command, undefined);
    assert.equal(judge(rev, false, new Set(), 4, ['north', 'west']).command, undefined);
  }
  const duplicate = chartContinuations(
    { ...chart, links: [...links, edge(b, [3, 3])] },
    [a, b],
    target,
    new Set(),
    [],
    dirs,
    Object.keys(dirs),
    'now',
    4,
  );
  assert.equal(duplicate.command, undefined);
});
