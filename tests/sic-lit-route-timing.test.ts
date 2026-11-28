import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';
import { collectLightTiming, composeObservedLightAccess, exposureMask, searchLightTiming } from '../src/sic/lit-route-timing.ts';
import type { LightRoute, LightTiming } from '../src/sic/lit-route-timing.ts';
import { inferWitnessedSuffixCycle } from '../src/sic/witnessed-cycle.ts';

const actor: NativePoint = [2, 2], goal: NativePoint = [4, 2];
const view = { actor, goal, light: 1, guardInk: 3, walls: 4 };
const pitch = 2, width = 12, height = 8;
function frame(light?: NativePoint) {
  const rows = Array.from({ length: height + pitch }, () => Array<number>(width).fill(0));
  rows[1]![1] = view.walls;
  if (light) rows[light[1]]![light[0]] = view.light;
  return rows;
}

test('samples a repeat across waits without counting the duplicate idle frame', () => {
  let clock: LightTiming | null = null;
  const phase = (at: number) => frame([3 + at % 5, 5]);
  for (let at = 0; at < 12; at += 4) {
    const before = phase(at), after = phase(at + 4);
    const frames = [before, phase(at + 1), phase(at + 2), phase(at + 3), after, after];
    clock = collectLightTiming(clock, before, after, frames, view, pitch);
    assert.ok(clock);
    assert.equal(clock.waitTicks, 4);
    assert.equal(clock.elapsed, at + 4);
    assert.equal(clock.period, at < 8 ? 0 : 5);
  }
  assert.equal(clock?.samples.length, 5);
});

test('binds a witnessed light cycle to its actual phase after an initial transient', () => {
  const phase = (at: number) => at < 3 ? frame([8 + at, 6]) : frame([3 + (at - 3) % 3, 5]);
  let baseline: LightTiming | null = null;
  let active: LightTiming | null = null;
  for (let at = 0; at < 12; at += 4) {
    const before = phase(at), after = phase(at + 4);
    const frames = [before, phase(at + 1), phase(at + 2), phase(at + 3), after, after];
    baseline = collectLightTiming(baseline, before, after, frames, view, pitch);
    active = collectLightTiming(active, before, after, frames, view, pitch, true);
  }
  assert.equal(baseline?.period, 0);
  assert.equal(active?.period, 3);
  assert.deepEqual(active?.transientEvidence, { onset: 3, witnesses: [4, 3, 3] });
  assert.equal(active?.samples[(active?.elapsed ?? 0) % 3], exposureMask(phase(12), view, pitch));
});

test('withheld observations leave competing futures unresolved until an observed contrast', () => {
  const first = ['A', 'B', 'C'], second = ['A', 'A', 'B', 'C'];
  const common = ['Z', 'Z', 'Z', ...Array.from({ length: 36 }, (_, index) =>
    first[index % first.length] === second[index % second.length] ? first[index % first.length]! : null)];
  assert.equal(inferWitnessedSuffixCycle(common), undefined);
  const withContrast = [...common, ...first, ...first];
  const cycle = inferWitnessedSuffixCycle(withContrast);
  assert.equal(cycle?.onset, 3);
  assert.deepEqual(cycle?.phases, first);
});

test('the native timing learner dates a stable window after a longer transient', () => {
  const phase = (tick: number) => tick < 10 ? frame([1 + tick % 10, 6])
    : frame([3 + (tick - 10) % 5, 5]);
  let timing: LightTiming | null = null;
  for (let tick = 0; tick < 40; tick += 4) {
    timing = collectLightTiming(timing, phase(tick), phase(tick + 4),
      Array.from({ length: 6 }, (_, i) => phase(tick + Math.min(i, 4))), view, pitch, false, 'return:' + (tick + 4));
    assert.ok(timing);
    if (tick < 10) assert.equal(timing.period, 0);
  }
  assert.equal(timing?.period, 5);
  assert.equal(timing?.currentProof, 'return:40');
  assert.notEqual(timing?.phaseProof, timing?.waitProof);
  assert.equal(timing?.samples[timing.elapsed % timing.period], exposureMask(phase(40), view, pitch));
});

test('waits when an intermediate footprint is exposed even if the destination will be clear', () => {
  const dark = exposureMask(frame(), view, pitch), blocked = exposureMask(frame([4, 2]), view, pitch);
  const timing = { elapsed: 0, period: 6, waitTicks: 2, samples: [dark, blocked, dark, dark, dark, dark], stopped: false };
  const routes = (from: NativePoint) => from === actor
    ? new Map<string, LightRoute>([['4,2', { point: goal, route: [goal] }]])
    : new Map<string, LightRoute>([['4,2', { point: goal, route: [] }]]);
  assert.deepEqual(searchLightTiming(timing, view, pitch, width, height, routes, 2), { point: actor, route: [], wait: true });
  assert.deepEqual(searchLightTiming({ ...timing, elapsed: 2 }, view, pitch, width, height, routes, 2), { point: goal, route: [goal] });
});

test('P09 assembles the native patrol route only while its temporal proof is available', () => {
  const rows = (tick: number) => frame(tick % 6 === 1 ? [4, 2] : undefined);
  let clock: LightTiming | null = null;
  for (let tick = 0; tick < 18; tick += 2) {
    clock = collectLightTiming(clock, rows(tick), rows(tick + 2),
      [rows(tick), rows(tick + 1), rows(tick + 2), rows(tick + 2)], view, pitch, false, 'wait:' + (tick + 2));
    assert.ok(clock);
  }
  assert.equal(clock?.period, 6);
  const routes = () => new Map<string, LightRoute>([['4,2', { point: goal, route: [goal] }]]);
  const current = exposureMask(rows(18), view, pitch);
  const offer = composeObservedLightAccess(clock!, view, pitch, width, height, routes, 2, 'wait:18', current);
  assert.deepEqual(offer?.step, { point: actor, route: [], wait: true });
  assert.equal(offer?.commands, 2);
  assert.equal(offer?.inputs.control, 'wait:2');
  assert.equal(offer?.inputs.access, 'wait:18');
  assert.notEqual(offer?.inputs.phase, offer?.inputs.control);
  const { phaseProof, ...counterfactual } = clock!;
  assert.equal(composeObservedLightAccess(counterfactual, view, pitch, width, height, routes, 2, 'wait:18', current), null);
  assert.equal(composeObservedLightAccess(clock!, view, pitch, width, height, routes, 2, 'wait:20', current), null);
});
