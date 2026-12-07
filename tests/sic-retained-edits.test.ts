import test from 'node:test';
import assert from 'node:assert/strict';
import { observedEdit, projectEdit, imageKey } from '../src/sic/relative-edits.ts';
import { transferDisplacement } from '../src/sic/instrument-sites.ts';
import { compareSiteArms } from '../src/sic/instrument-experiment.ts';
import { newRetainedMemory, recordRetained, type RetainedTrial } from '../src/sic/retained-edits.ts';
import { explainPreparedControl, reviewPreparedControl, showPreparedControlReturn } from '../src/sic/prepared-control-explanation.ts';
import { continuePreparedControl, sceneKey, type Memory, type Outcome } from '../src/sic/preparation-experiments.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import type { XY } from '../src/sic/access-terrain.ts';

test('retaining a preparation-independent edit predicts the return before the inverse is executed', () => {
  const root = [[1, 0, 0, 0]],
    site = [[0, 1, 0, 0]],
    operand = [[0, 1, 0, 2]],
    destination = [[1, 0, 0, 2]];
  const m = {
    epoch: 1,
    retained: newRetainedMemory(),
    turns: 15,
    edges: [
      { ref: 2, s: 0, t: 1, cmd: 'ACTION4', stable: true, manipulation: { edit: observedEdit(root, site) } },
      { ref: 3, s: 0, t: 0, cmd: 'ACTION6:3,0', stable: true },
      { ref: 4, s: 1, t: 0, cmd: 'ACTION3', stable: true },
      { ref: 5, s: 0, t: 0, cmd: 'ACTION1', stable: true },
    ],
  } as unknown as Memory;
  const start: RetainedTrial = {
    entry: {
      origin: 0,
      site: 1,
      a: { cmd: 'ACTION4', ref: 2 },
      b: { cmd: 'ACTION6:3,0', ref: 3 },
      undo: [{ cmd: 'ACTION3', ref: 4 }],
    },
    index: 0,
    prediction: null,
  };
  const at = (revision: number) =>
    ({ level_epoch: 1, state: 'PLAYING', levels_completed: 0, revision, frame_hash: 'prepared',
      observation_ref: `trial:${revision}`, available_action_refs: ['ACTION3'] }) as NativeObservation;
  const explanation = explainPreparedControl({ b: start.entry.b.cmd, retained: start }, at(6));
  assert.match(explanation?.why ?? '', /stayed the same after Click at row 1, column 4.*Right changed the arrangement/);
  const probe = recordRetained(m, start, at(6), at(7), site, operand, 2);
  assert.equal(probe.detail.forecast?.image, imageKey(destination));
  const returning = m.retained!.active!;
  m.scenes = [sceneKey(at(7))];
  const inputs = [{ action_ref: 'ACTION3', data: {} }];
  assert.equal(continuePreparedControl(m, at(7), operand, inputs)?.b, 'ACTION3');
  assert.equal(continuePreparedControl(m, at(8), operand, inputs), null);
  assert.equal(continuePreparedControl(m, at(7), operand, []), null);
  assert.match(explainPreparedControl({ b: 'ACTION3', retained: returning }, at(7))?.expected ?? '',
    /starting arrangement returns with the added change still in place/);
  const returned = recordRetained(m, returning, at(7), at(8), operand, destination, 3);
  assert.equal(returned.result, 'retained_landing_verified');
  const review = reviewPreparedControl({ ...returned, retained: returned.detail }, { before: operand, after: destination });
  assert.equal(review?.verdict, 'supported');
  assert.match(review?.observed ?? '', /2 connected pixels changed.*added change still in place/);
  assert.equal(m.retained!.active!.prediction!.use, 'ACTION1');
  assert.equal(
    recordRetained(m, returning, at(7), at(8), operand, root, 0).result,
    'retained_landing_refuted'
  );
  assert.equal(m.retained!.active, null);
});

test('shows both pieces and the measured difference from an expected return position', async () => {
  const rows = Array.from({ length: 8 }, () => Array<number>(8).fill(0));
  rows[2]![2] = rows[2]![3] = 9;
  rows[5]![5] = rows[6]![5] = 10;
  const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: 'comparison-return',
    level: 1, levels_completed: 0, state: 'NOT_FINISHED', available_action_refs: ['ACTION2'] }, 3);
  const first = observation.entities.find(entity => entity.palette_value === 9)!;
  const other = observation.entities.find(entity => entity.palette_value === 10)!;
  const target: XY = [other.position[0] - 2, other.position[1]];
  const transport = { observed: [first.position, other.position], matched: false, won: false, stage: 'return',
    plan: { placed: [first.position, target], roles: [first, other].map(entity => ({ signature: entity.signature, fixed: [] })) } } as Outcome['transport'];
  const animation = showPreparedControlReturn(transport, observation, rows, [rows]);
  assert.deepEqual(animation?.focus?.map(region => region.label), ['First piece in the return', 'Other piece in the return', 'Other piece’s expected center']);
  assert.deepEqual(animation?.focus?.at(-1)?.box, [Math.floor(target[0] / 2), Math.floor(target[1] / 2),
    Math.ceil(target[0] / 2), Math.ceil(target[1] / 2)]);
  assert.equal(showPreparedControlReturn(transport, observation, rows, []), undefined);
  const unconfirmed = { ...observation, entities: [first] };
  assert.equal(showPreparedControlReturn(transport, unconfirmed, rows, [rows]), undefined);
});
test('strict inversion rejects a foreign image and calibrated displacements rotate with the control', () => {
  const change = observedEdit([[0, 1]], [[1, 0]])!;
  assert.equal(projectEdit([[1, 4]], change, { reverse: true, strict: true }), null);
  const fact = { ref: 9, driver: true, control: [2, 0] as XY, delta: [0, 4] as XY, setup: [0, 0] as XY };
  assert.deepEqual(transferDisplacement(fact, [0, 2]), [-4, 0]);
});
test('a new endpoint after binding is only a capacity if the exercise itself moves the tracked role', () => {
  const origin: XY = [2, 1],
    site: XY = [4, 1],
    end: XY = [8, 1],
    target: XY = [0, 3];
  const arm = (a: XY, b: XY) => ({
    ref: 8,
    scene: 2,
    from: [a, target] as [XY, XY],
    to: [b, target] as [XY, XY],
  });
  const bare = arm(origin, origin);
  assert.equal(compareSiteArms(bare, arm(site, site)).displacedDriver, false);
  assert.equal(compareSiteArms(bare, arm(site, end)).displacedDriver, true);
  assert.equal(compareSiteArms(bare, arm(origin, end)).driver, true);
});
