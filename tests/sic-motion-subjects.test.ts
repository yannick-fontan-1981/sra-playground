import test from 'node:test';
import assert from 'node:assert/strict';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import { subjectAccess, subjectChange, singleBridge, compareSubject } from '../src/sic/motion-subjects.ts';
import { relaySingleSteps, type RelayModel, type RelayState } from '../src/sic/observed-relay-plan.ts';

for (const rotated of [true, false])
  test('infers a movable body at the missing bridge approach, rotated=' + rotated, () => {
    const cell = (i: number, j: number) => (rotated ? 7 - j + 64 * (i + 1) : i + 64 * j);
    const pitch = rotated ? 5 : 3,
      axis = rotated ? 64 : 1,
      command = rotated ? 'cross' : 'east';
    const floor = [
      cell(1, 3),
      cell(2, 3),
      cell(1, 1),
      cell(2, 1),
      cell(3, 1),
      cell(1, 2),
      cell(2, 2),
      cell(5, 3),
      cell(6, 3),
      cell(1, 6),
    ];
    const bridge = cell(4, 3),
      water = [cell(4, 2), bridge],
      carrier = cell(2, 1);
    const model: RelayModel = {
      floor: new Set(floor),
      water: new Set(water),
      goals: [cell(5, 3), cell(6, 3)],
      controls: [0, 1].map(() => [{ action: command, axis }]),
      capacity: [0, 0],
      arms: [],
      plate: null,
      trigger: '',
      gates: [],
      exchanges: [{ cargo: 'ray' }, undefined],
      jointMotion: [undefined, { peerReach: 2, pieceReach: 2 }],
      mobileSupports: [undefined, 2],
    };
    const state: RelayState = {
      actors: [cell(1, 3), carrier],
      loads: [cell(1, 6)],
      reflectors: [],
      supports: [cell(4, 2)],
    };
    const pixels = Array.from({ length: pitch * pitch }, (_, i) => (rotated ? (i % 3) + 4 : (i % 2) + 1));
    const cargo = pixels.map((_, i) => (i === (pixels.length - 1) / 2 ? 8 : 9));
    const samples = [cell(3, 3), cell(3, 6)].map((n) => ({ cell: n, pixels }));
    const o = { observation_ref: 'scene', available_action_refs: [command] } as unknown as NativeObservation;
    const access = subjectAccess(model, state, o, samples, cargo, [0, 12])!;
    assert.equal(access.study.target, bridge);
    assert.equal(singleBridge(model, state), undefined);
    assert.equal(subjectAccess(model, state, o, samples, pixels, [0, 12]), undefined);
    assert.equal(
      subjectAccess(model, state, o, [samples[0]!, { ...samples[1]!, pixels: cargo }], cargo, [0, 12]),
      undefined,
    );
    assert.equal(subjectAccess(model, state, o, [samples[0]!], cargo, [0, 12]), undefined);
    const ambiguous = {
      ...access.extended,
      floor: new Set([...access.extended.floor, cell(5, 2), cell(3, 2)]),
    };
    assert.equal(singleBridge(ambiguous, state), undefined);
    const swap = relaySingleSteps(access.extended, access.state).find((t) => t.actor === 0)!;
    assert.equal(subjectChange(swap), 'exchange');
    const ask = compareSubject(access.extended, access.study, 'scene', 'exchange', swap);
    assert.ok(ask);
    assert.equal(ask.input, command);
    assert.deepEqual(ask.alternative, access.state.subjects);
    assert.equal(swap.after.actors[0], cell(3, 3));
    assert.ok(ask.prediction.includes(cell(1, 3)));
    const prior = {
      appearance: access.study.appearance,
      proofs: [{ kind: ask.kind, input: command, role: 'exchange', before: 'one', after: 'two' }],
    };
    const rebound = subjectAccess(model, state, o, samples, cargo, [0, 12], prior)!;
    assert.equal(compareSubject(access.extended, rebound.study, 'again', 'exchange', swap), undefined);
    const other = subjectAccess(model, state, o, samples, cargo, [0, 12], {
      ...prior,
      appearance: 'different',
    })!;
    assert.ok(compareSubject(access.extended, other.study, 'again', 'exchange', swap));
    const drift = { ...access.state, actors: [cell(5, 3), carrier], subjects: [cell(1, 3)] };
    const motion = relaySingleSteps(access.extended, drift).find((t) => t.actor === 1)!;
    assert.equal(subjectChange(motion), 'joint');
    assert.ok(compareSubject(access.extended, rebound.study, 'third', 'collective', motion));
    const still = { ...access.extended, trialSubjectMotion: false };
    const hazardous = { ...drift, actors: [cell(5, 3), cell(1, 2)], subjects: [cell(2, 3)] };
    assert.ok(!relaySingleSteps(still, hazardous).some((t) => t.actor === 1));
  });
