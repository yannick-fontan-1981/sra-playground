import assert from 'node:assert/strict';
import test from 'node:test';
import { createDim2Backend } from '../src/games/dim2/backend.ts';
import { createDim3Backend } from '../src/games/dim3/backend.ts';
import { createDim4Backend } from '../src/games/dim4/backend.ts';
import { sourceInterface } from '../scripts/sic-study-source-interface.mjs';
import { advance, confirms, readBoard } from '../src/sic/context-board.ts';
import { planStances, supportBindings } from '../src/sic/context-support.ts';
import { stanceRequirements } from '../src/sic/stance-requirements.ts';

test('keep both possible carriers, exclude shared access and self-support', () => {
  const roles = [
    { ink: 1, floor: 4, surfaces: [4, 7] },
    { ink: 7, floor: 4, surfaces: [4, 8] },
    { ink: 7, floor: 4, surfaces: [4, 9] },
  ];
  const support = supportBindings(roles);
  assert(support);
  const b = readBoard(createDim4Backend().dispatch({ type: 'load', code: 'DIM4', level: 1 }).frame)!;
  const model = { ...b, grid: { ...b.grid, roles: roles.map(r => ({ ...b.grid.roles[0]!, pass: undefined, ...r })) },
    delivery: { ...b.delivery!, support } };
  assert.deepEqual(stanceRequirements(model)?.map(w => w.values), [
    { rider: 0, carrier: 1, surface: 8 },
    { rider: 0, carrier: 2, surface: 9 },
  ]);
  assert.deepEqual(stanceRequirements({ ...model, delivery: undefined }), []);
});

// Known test interface only. The player must infer its controls on its own.
for (const [code, backend, variation] of [
  ['DIM4', createDim4Backend, undefined],
  ['DIM2', createDim2Backend, 'palette-controls'],
  ['DIM3', createDim3Backend, 'reflection'],
] as const) {
  test(code + ' checks the simulated contacts against each public return', async () => {
    const game = sourceInterface(backend(), variation);
    const start = game.dispatch({ type: 'load', code, level: 1 });
    const initial = readBoard(start.frame);
    assert(initial);
    assert.equal(await planStances(initial, advance, { signal: AbortSignal.abort() }), undefined);
    const plan = await planStances(initial, advance);
    assert(plan);
    let state = initial, count = 0, credits = 0;
    for (const step of plan.steps) {
      if (step.actor !== state.active) {
        const change = game.dispatch({ type: 'action', actionId: 5 });
        count++;
        state = { ...state, active: step.actor };
        assert(confirms(state, change.frame));
      }
      const after = advance(state, step);
      assert(after);
      if (state === initial) assert(!confirms(after, start.frame));
      let actionId = [-64, 64, -1, 1].indexOf(step.axis) + 1;
      assert(actionId);
      if (variation === 'palette-controls') actionId = 5 - actionId;
      if (variation === 'reflection' && actionId >= 3) actionId = 7 - actionId;
      const actual = game.dispatch({ type: 'action', actionId });
      count++;
      credits = actual.levelsCompleted;
      if (credits) break;
      assert(confirms(after, actual.frame), 'diverged at ' + count);
      state = after;
    }
    assert.equal(credits, 1);
    assert.equal(count, plan.stance.cost);
    if (code === 'DIM4') assert.equal(count, 82);
  });
}
