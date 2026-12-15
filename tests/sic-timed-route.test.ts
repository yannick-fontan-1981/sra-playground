import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSicLitRoute } from '../src/sic/lit-route.ts';
import {
  measureNativeObservation,
  ObservedInputDomain,
  publicFrameHash,
} from '../src/logos-engine/v6-native-observer.ts';
import { temporalReading } from '../src/sic/temporal-reading.ts';
import { compareTimedReturn } from '../src/sic/inner-voice-scheduled-route.ts';
import { planLightTiming, exposureMask, type LightRoute } from '../src/sic/lit-route-timing.ts';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';

const examples = JSON.parse(
  gunzipSync(readFileSync('public/sic-lot-1-review/campaign-2/EVAS-source-proof.json.gz')).toString(),
).examples;
const sample = async (g: number) => {
  const e = examples[g - 1],
    frame_rows = e.publicBefore.frame;
  const packet = {
    frame_rows,
    frame_packet: [],
    level: e.level,
    levels_completed: e.level - 1,
    state: 'NOT_FINISHED',
    available_action_refs: ['ACTION5', 'ACTION6'],
    step_index: g - 1,
    frame_hash: await publicFrameHash(frame_rows),
  };
  const observation = await measureNativeObservation(packet, g, 'review');
  return { e, packet, observation };
};
async function prepare(g: number, limit = 16) {
  const { e, packet, observation } = await sample(g),
    family = createSicLitRoute();
  const { scene, timing } = e.choice.facts;
  family.restore({
    memory: { epoch: e.level, steps: 1, refs: ['source'], cycleEvidence: 'source', rejected: [] },
    observation: scene,
    timing,
  });
  const plan = await family.propose(observation, packet.frame_rows, [], limit);
  assert.ok(plan?.plan.window?.length);
  return { family, plan };
}
test('P21 separates a timed crossing within a click from a place to choose again', () => {
  const input = {
    departure: 'x',
    now: 4,
    period: 6,
    steps: [['y'], ['x', 'z']],
    direct: ['z'],
    tickPerStep: 2,
    remaining: 4,
    waitTicks: 2,
    interrupted: () => null,
  };
  const possible = compareTimedReturn(input);
  assert.equal(possible?.alternative, 'possible');
  assert.equal(possible?.inside, true);
  assert.equal(possible?.crossing, 2);
  assert.equal(possible?.elapsed, 4);
  assert.equal(compareTimedReturn({ ...input, steps: [['y'], ['x/spent', 'z']] }), undefined);
  assert.equal(compareTimedReturn({ ...input, direct: ['other'] }), undefined);
  assert.equal(compareTimedReturn({ ...input, waitTicks: 3 })?.alternative, 'unavailable');
  assert.equal(compareTimedReturn({ ...input, remaining: 2 })?.alternative, 'over-budget');
  assert.equal(compareTimedReturn({ ...input, interrupted: () => 7 })?.alternative, 'interrupted');
  assert.equal(compareTimedReturn({ ...input, interrupted: () => 9 }), undefined);
});
test('all fourteen planned legs preserve actual command, measured start, and evidence for temporal reading', async () => {
  const interrupted = [];
  for (const [g, n] of [
    [18, 3],
    [34, 3],
    [60, 4],
    [83, 4],
  ] as const) {
    const { family, plan } = await prepare(g);
    assert.equal(plan.actions.length, n);
    for (let i = 0; i < n; i++) {
      const { e, packet, observation } = await sample(g + i);
      const step = plan.steps![i]!,
        leg = plan.plan.window![i]!;
      const guard = await family.before(plan, i, packet, observation);
      assert.ok(guard.admitted);
      const command = plan.actions[i]!;
      assert.deepEqual(command, { action_ref: 'ACTION' + e.command.id, data: e.command.data });
      if (!(await ObservedInputDomain.pointGuard(packet, command, step))) interrupted.push(g + i);
      assert.equal(leg.at, e.choice.facts.timing.elapsed);
      assert.equal(leg.through, leg.at + e.choice.facts.transitFrames);
      const choice = step.resolutionExplanation?.choice;
      assert.ok(choice);
      const projected = temporalReading(choice, e.command, packet.frame_rows);
      const measured = temporalReading(e.choice, e.command, packet.frame_rows);
      assert.ok(projected?.reason && measured?.reason);
      assert.deepEqual(projected.expectation, measured.expectation);
      assert.equal(!!projected.expectation, g + i !== 36);
      if (g + i === 35 || g + i === 61) {
        assert.equal(leg.comparison?.elapsed, 80);
        assert.equal(leg.comparison?.alternative, g + i === 35 ? 'interrupted' : 'possible');
        assert.equal(leg.comparison?.inside, true);
      }
    }
  }
  assert.deepEqual(interrupted, [36, 61]);
});
test('only a matching phase and endpoint can continue a prefix, a level boundary always seals', async () => {
  const { family, plan } = await prepare(18);
  const { packet, observation } = await sample(18),
    next = await sample(19);
  const before = packet.frame_rows,
    after = next.packet.frame_rows;
  const valid = await family.after(plan, 0, observation, next.observation, before, after);
  assert.equal(valid.matched, true);
  assert.equal(valid.seal_prefix, false);
  const changed = structuredClone(after);
  const { light } = plan.scene;
  changed[2][2] = changed[2][2] === light ? plan.scene.walls : light;
  const invalid = await family.after(plan, 0, observation, next.observation, before, changed);
  assert.equal(invalid.matched, false);
  assert.equal(invalid.seal_prefix, true);
  assert.ok(
    !(await family.before(plan, 1, { ...next.packet, frame_rows: changed }, next.observation)).admitted,
  );
  assert.ok(
    !(await family.before(plan, 1, next.packet, { ...next.observation, available_action_refs: [] })).admitted,
  );
  const finished = await family.after(
    plan,
    0,
    observation,
    { ...next.observation, levels_completed: observation.levels_completed + 1 },
    before,
    after,
  );
  assert.equal(finished.seal_prefix, true);
  await family.record(observation, next.observation, plan.actions[0]!, before, changed, plan, 0, []);
  assert.equal(family.state().timing, null);
});
test('reject incomplete coverage and non-adjacent movement even when the final site is clear', () => {
  const actor: NativePoint = [1, 1],
    goal: NativePoint = [5, 1],
    view = { actor, goal, light: 3, guardInk: 5, walls: 9 };
  const clear = exposureMask(
    Array.from({ length: 10 }, () => Array(8).fill(0)),
    view,
    2,
  );
  const input = { period: 2, samples: [clear, clear], elapsed: 0, waitTicks: 0, stopped: false };
  const routes = (from: NativePoint) =>
    new Map<string, LightRoute>([['5,1', { point: goal, route: from === actor ? [goal] : [] }]]);
  assert.equal(planLightTiming(input, view, 2, 8, 8, routes, 1), null);
  assert.equal(planLightTiming({ ...input, samples: [clear] }, view, 2, 8, 8, routes, 1), null);
  assert.equal(planLightTiming({ ...input, samples: [clear, ''] }, view, 2, 8, 8, routes, 1), null);
});
