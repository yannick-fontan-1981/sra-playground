import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseReflection, reconsider } from '../src/sic/motion-review.ts';
import { groupFor, agreedOpen, pressureRoute } from '../src/sic/pressure-hypotheses.ts';
import { routeCost } from '../src/sic/motion-passage.ts';
import type { RelayModel, RelayState } from '../src/sic/observed-relay-plan.ts';
import type { MotionStudy } from '../src/sic/motion-study.ts';
import type { NativeExecution } from '../src/logos-engine/v6-native-types.ts';

test('reflection counts completed continuations and includes the experiment in the horizon', () => {
  assert.equal(chooseReflection(10, 6, [4, undefined]).decision, 'common');
  assert.equal(chooseReflection(10, 6, [6, 6]).decision, 'common');
  assert.equal(chooseReflection(10, 7, [6, 5]).decision, 'invest');
  assert.equal(chooseReflection(10, undefined, [11, undefined]).decision, 'common');
  assert.equal(chooseReflection(11, undefined, [11, undefined]).decision, 'invest');
  assert.equal(chooseReflection(11, 7, [6, 12]).decision, 'common');
});

const controls = [1, -1, 64, -64].map((axis) => ({ axis, action: 'move/' + axis }));
test('a contact with no time to use the result is dropped, a useful one is kept', () => {
  const s: RelayState = { actors: [65], loads: [], reflectors: [], supports: [] };
  const group = groupFor([66, 70], s, false, 'initial')!;
  const model: RelayModel = {
    floor: new Set([65, 66, 67, 68, 69, 70]),
    water: new Set(),
    plate: null,
    goals: [69],
    gates: [{ cell: 68, opensWhen: (p) => agreedOpen(group, p) }],
    capacity: [0],
    activeActor: 0,
    arms: [],
    trigger: '',
    controls: [controls],
  };
  const stamp = {
    session: 'run',
    episodeNonce: 'a',
    revision: 2,
    frameDigest: 'digest',
    observationRef: 'before',
  };
  const ctx = {
    stamp,
    binding: 'test',
    guard: 'before',
    hypothesisSince: 2,
    sealedAt: 2,
    available: controls.map((c) => c.action),
  };
  const probe = (n: number) => pressureRoute([{ cell: 68, group }], model, s, ctx, n);
  assert.equal(probe(2), undefined);
  assert.equal(probe(3)?.[0]?.action, 'move/1');
});

function fixture(rotate: boolean, bypass: boolean) {
  const at = (x: number, y: number) => (rotate ? 8 + y + 64 * (8 + x) : 8 + x + 64 * (8 + y));
  const cell = at(2, 0),
    site = at(2, 1),
    control = at(4, 0),
    other = at(0, 3),
    exit = at(4, 2);
  const state: RelayState = { actors: [at(0, 0), control], loads: [at(1, 0)], reflectors: [], supports: [] };
  const group = groupFor([site, other], state, false, 'initial')!;
  const floor = new Set([at(0, 0), at(1, 0), cell, at(3, 0), control, at(4, 1), exit, at(4, 3), site, other]);
  if (bypass) for (let i = 0; i < 3; i++) floor.add(at(i, -1));
  for (let i = 0; i <= 4; i++) floor.add(at(i, -2));
  floor.add(at(0, -1));
  floor.add(at(4, -1));
  const model: RelayModel = {
    floor,
    water: new Set(),
    plate: null,
    goals: [at(4, 3), at(4, 1)],
    activeActor: 0,
    gates: [
      { cell, control, closedWhenPressed: false },
      { cell: exit, opensWhen: (p) => agreedOpen(group, p) },
    ],
    arms: [],
    trigger: '',
    controls: [controls, controls],
    capacity: [1, 0],
  };
  const m = {
    position: { state, active: 0 },
    goals: model.goals,
    controls,
    verified: controls.map((c) => c.action),
    latest: 'here',
    candidates: [['push'], ['walk']],
    proofs: [['a'], ['b']],
    gates: [
      { cell, control },
      { cell: exit, group },
    ],
    review: { evidence: { pixels: [], cells: [other], at: [other], refs: ['a', 'b'] } },
  } as unknown as MotionStudy;
  return { m, model, site };
}

for (const rotate of [false, true])
  test('review checks a downstream use before releasing a load, rotated ' + rotate, async () => {
    const { m, model, site } = fixture(rotate, false);
    const prior = structuredClone(m.position);
    const proposal = await reconsider(m, model, 50);
    assert.ok(proposal);
    assert.equal(m.review?.stop, 'experiment');
    assert.ok(proposal.route.at(-1)!.after.loads.includes(site));
    assert.deepEqual(m.position, prior);
    assert.equal(await reconsider(m, model, 50), undefined);
    const fresh = fixture(rotate, false);
    assert.equal(await reconsider(fresh.m, fresh.model, routeCost(proposal.route, 0) - 1), undefined);
    assert.equal(fresh.m.review?.stop, 'actions');
  });
test('direct access takes precedence, an interrupted search remains unknown', async () => {
  const { m, model } = fixture(false, true);
  assert.ok(await reconsider(m, model, 50));
  assert.equal(m.review?.stop, 'common');
  assert.equal(m.review?.intervention, undefined);
  const alt = fixture(false, false);
  const execution = { signal: AbortSignal.abort() } as NativeExecution;
  assert.equal(await reconsider(alt.m, alt.model, 50, execution), undefined);
  assert.equal(alt.m.review?.stop, 'cancelled');
});
