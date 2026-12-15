import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { jointArrival, alignGroup } from '../src/sic/inner-voice-joint-arrival.ts';
import { routeOrders } from '../src/sic/inner-voice-route-orders.ts';
import { configuredScene } from '../src/logos-engine/v6-configured-arrivals.ts';
import {
  routeSteps,
  routeChange,
  relatePassage,
  arrangePassages,
  checkPassage,
} from '../src/sic/arrival-passage.ts';
import { requireArrivalPrefix } from '../scripts/sic-shared-arrival-continuity.mjs';

const population = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    criterion: 'carrier-' + i,
    contributor: 'moving-' + i,
    variable: true,
  }));
const goal = jointArrival('first', 'entry', population(3));
const inputs = ['turn', 'lift', 'open'];
const estimate = (steps: readonly string[]) => [
  6,
  steps.includes('turn') ? 6 : 4,
  steps.includes('lift') ? 6 : 9,
];

test('group timing requires both controls and reserves the final application', () => {
  const solution = alignGroup(goal, inputs, estimate, 3)!;
  assert.equal(solution.at, 6);
  assert.equal(solution.steps.length, 2);
  assert.equal(solution.steps[0]!.input, 'lift');
  assert.deepEqual(solution.steps[0]!.times, [6, 4, 6]);
  assert.equal(alignGroup(goal, inputs, estimate, 2), undefined);
  assert.equal(
    alignGroup(goal, inputs, estimate, 5, () => true),
    undefined,
  );
  assert.equal(
    alignGroup(goal, inputs, estimate, 5, () => false, 1),
    undefined,
  );
  assert.equal(
    alignGroup(goal, inputs, () => [6, 6, null], 4),
    undefined,
  );
  assert.equal(
    alignGroup(goal, inputs, () => [6, 6], 4),
    undefined,
  );
  assert.deepEqual(alignGroup(goal, [], () => [3, 3, 3], 1)?.steps, []);
});
test('each premise has a distinct scope and a conflict is not an alignment', () => {
  for (const id of ['C07', 'C14', 'C23'] as const) {
    const limited = jointArrival('first', 'entry', population(3), id);
    assert.equal(limited.complete, false);
    assert.equal(limited.scope.possible, id !== 'C14');
    assert.equal(alignGroup(limited, inputs, estimate, 3), undefined);
  }
  const ambiguous = population(4);
  ambiguous[2]!.contributor = ambiguous[3]!.contributor;
  assert.equal(jointArrival('seen', 'goal', ambiguous).complete, false);
  const fixed = population(4);
  fixed[3]!.variable = false;
  assert.equal(jointArrival('seen', 'goal', fixed).complete, false);
});
test('relabeling the operations and increasing the number of contributors do not change the shortest subset', () => {
  for (let size = 2; size <= 6; size++) {
    const need = jointArrival('new', 'door', population(size));
    const available = ['pause', 'back', 'jump', 'read', 'press'].slice(0, size - 1).reverse();
    const match = alignGroup(
      need,
      available,
      (keys) => [3, ...available.map((id) => (keys.includes(id) ? 3 : 2))],
      size,
    );
    assert.equal(match?.at, 3);
    assert.equal(match?.steps.length, size - 1);
  }
});
test('an order of movement predicts a different time on a directed diamond and retains no previous toggles', () => {
  const graph: Record<string, string[]> = {
    root: ['north', 'south'],
    north: ['end'],
    south: ['end'],
    end: [],
  };
  const active = new Set(Object.keys(graph));
  const forecast = routeOrders({
    sites: [...active],
    active,
    starts: ['root'],
    target: 'end',
    neighbors: (x) => graph[x]!,
    orders: [
      [0, 1],
      [1, 0],
    ],
    advance: (from, _to, t) => t + (from === 'north' ? 4 : 1),
  });
  assert.deepEqual(forecast([]), [[5], [2]]);
  assert.deepEqual(forecast(['south']), [[5], [5]]);
  assert.deepEqual(forecast(['south', 'north']), [[null], [null]]);
  assert.deepEqual(forecast(['south', 'south']), [[5], [2]]);
  assert.deepEqual(forecast(['missing']), [[null], [null]]);
});
const archive = JSON.parse(
  gunzipSync(
    readFileSync(
      new URL('../docs/diagnostics/sic-raisonnement-symbolique/rs10m/temoins.json.gz', import.meta.url),
    ),
  ).toString(),
)[0];
const scene = (i: number) => configuredScene(archive.frames[i])!;
const series = archive.decisions[3].series;
const ref = (i: number) => archive.records[i].ref;
const run = (excluded: string[] = [], withdraw?: string) =>
  arrangePassages(
    scene(3),
    jointArrival(ref(3), 'receiver', population(3)),
    series.role,
    undefined,
    excluded,
    4,
    () => false,
    withdraw,
  );
test('the credited application and the local change each require their own observations', () => {
  assert.deepEqual(run()?.plan, series.plan);
  for (const evidence of series.refs) assert.equal(run([], evidence), undefined);
  assert.equal(run([String(series.sites[0])]), undefined);
  const missing = scene(3);
  missing.candidates.push(series.sites[0]);
  assert.equal(relatePassage(ref(3), missing, series.sites[0], series.role), undefined);
  const altered = scene(3);
  altered.cells.get(String(series.sites[0]))!.patch = [
    [0, 1, 2],
    [0, 1, 2],
    [1, 1, 1],
  ];
  assert.equal(relatePassage(ref(3), altered, series.sites[0], series.role), undefined);
});
test('a stationary, coupled, misplaced or contradicted response cannot justify the next launch', () => {
  assert.ok(checkPassage(series, 0, scene(3), scene(4), ref(3), ref(4)));
  assert.equal(checkPassage(series, 0, scene(3), scene(3), ref(3), ref(4)), false);
  assert.equal(checkPassage(series, 0, scene(3), scene(5), ref(3), ref(5)), false);
  const altered = scene(4);
  altered.actors[0]![1]++;
  assert.equal(checkPassage(series, 0, scene(3), altered, ref(3), ref(4)), false);
  assert.equal(routeChange(scene(3), scene(4), series.sites[0], ref(3), ref(3)), undefined);
  const wrong = structuredClone(series);
  wrong.plan.steps[0].times[1]++;
  assert.equal(checkPassage(wrong, 0, scene(3), scene(4), ref(3), ref(4)), false);
  assert.deepEqual(routeSteps(scene(5)), series.plan.steps.at(-1).times);
});
test('the mixed prefix needs two real outcomes, an intermediate confirmation and a single final seal', () => {
  requireArrivalPrefix(archive.records);
  for (const change of ['matched', 'seal', 'count', 'detached', 'split']) {
    const tickets = structuredClone(archive.records);
    if (change === 'matched') tickets[4].actual.outcome.matched = false;
    if (change === 'seal') tickets[4].actual.sealCount = 1;
    if (change === 'count') tickets[5].actual.outcomeCount = 2;
    if (change === 'detached') tickets[5].ref = tickets[4].ref;
    if (change === 'split') tickets[5].decisionRevision++;
    assert.throws(() => requireArrivalPrefix(tickets));
  }
});
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { observedSharedArrivalReturn } from '../src/sic/shared-arrival-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

// The intermediate animation was not archived. Use a two-image witness
// to exercise the boundary and the attribution of every reported distance.
test('the measured route vector must agree with the control, response and previously bound projection', () => {
  for (const i of [3, 4]) {
    const d = archive.decisions[i],
      raw = d.steps[0].choice;
    const f = archive.outcomes.find((p: { at: string }) => p.at === d.at).physical.resolutionObservation;
    const receipt = {
      sessionId: ref(i).split(':epoch:')[0],
      fromLevel: 2,
      toLevel: 2,
      sequence: i + 1,
      frameCount: 2,
      command: 6,
      clickPosition: f.edit,
      nativeCheck: {
        ...archive.records[i].actual.outcome,
        observationRef: ref(i + 1),
        observationFacts: structuredClone(f),
      },
    };
    const choice = captureChoiceRationale(raw, {
      observationRef: ref(i),
      sequence: i,
      level: 2,
      stepIndex: 0,
    })!;
    const boards = {
      before: archive.frames[i],
      after: archive.frames[i + 1],
      frames: [archive.frames[i], archive.frames[i + 1]],
    };
    const read = () => observedSharedArrivalReturn(choice, receipt as never, false, boards);
    const confirmed = read();
    assert.ok(confirmed);
    assert.match(renderSentence(confirmed), /opened/);
    receipt.nativeCheck.observationFacts.distances[0]++;
    assert.equal(read(), undefined);
    receipt.nativeCheck.observationFacts.distances[0]--;
    boards.frames[1] = boards.before;
    assert.equal(read(), undefined);
  }
});
