import assert from 'node:assert/strict';
import test from 'node:test';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import type { NativeCommand } from '../src/logos-engine/v6-native-types.ts';
import { createGameDispatcher } from '../src/runtime/native-game-dispatcher.ts';
import { assessPressurePlan, choosePressureReserve, observePressureReserve, retainPressureReserve,
  type PressurePlan, type PressureReserve } from '../src/sic/observed-pressure-reserve.ts';
import { annotateTravelMarks, observedTravelActor, observeTravel, type ObservedTravel } from '../src/sic/observed-travel-frontier.ts';

test('a proved shortage restores a weight when the crossing is observed before gate closure', async () => {
  await verifyPressureRecovery({
    opening: [1, 2, 3, 4, 2, 4, 1, 1, 1, 1, 3, 3, 3],
    trigger: 2,
    gateClosedAt: 14,
    crossingAt: 6,
  });
});

test('a proved shortage restores a weight when gate closure is observed before the crossing', async () => {
  await verifyPressureRecovery({
    opening: [1, 3, 1, 1, 3, 2, 4, 2, 2, 2, 4],
    trigger: 4,
    gateClosedAt: 6,
    crossingAt: 12,
  });
});

async function verifyPressureRecovery({ opening, trigger, gateClosedAt, crossingAt }: {
  opening: readonly number[];
  trigger: number;
  gateClosedAt: number;
  crossingAt: number;
}) {
  const game = createGameDispatcher(async () => { throw new Error('Expected a native game'); });
  let board = await game.dispatch({ type: 'load', code: 'SS05', level: 1 });
  let travel: ObservedTravel | undefined, model: PressureReserve | undefined, sequence = 0;
  const picture = (rows: typeof board.frame) => rows.map(row => row.map(ink => (ink + 5) % 16));
  const input = (id: number): NativeCommand => ({ action_ref: `ACTION${id}`, data: {} });
  const inputs = board.availableActionIds.map(input);
  async function move(command: NativeCommand, plan?: PressurePlan) {
    const before = picture(board.frame), ref = `return:${++sequence}`;
    board = await game.dispatch({ type: 'action', actionId: Number(command.action_ref.slice(6)) });
    if (board.levelsCompleted) return;
    const after = picture(board.frame);
    if (plan && model && travel) assert.equal(assessPressurePlan(model, travel, after, plan), true);
    travel = annotateTravelMarks(observeTravel(travel, before, after, command, ref), before);
    model = observePressureReserve(model, travel, before, after, command, ref, plan, {
      before: 'return:' + (sequence-1), available: board.availableActionIds.map(id=>'ACTION'+id) });
    if (model && travel) {
      // A tentative dependence is persistable even without either verdict.
      assert.deepEqual(retainNativeJson(model), model);
      if (model.press || model.answer) {
        const blank = after.map(row => row.map(() => travel!.grid.floor));
        const unseen = observePressureReserve(model, travel, after, blank, command, ref + ':missing')!;
        assert.deepEqual(retainNativeJson(unseen), unseen);
        for (const key of ['questions', 'answer', 'press']) assert.equal(Object.hasOwn(unseen, key), false);
        assert.deepEqual(unseen.gate, model.gate);
        assert.deepEqual(unseen.refs, model.refs);
      }
    }
  }
  for (const action of opening) {
    await move(input(action));
    assert.equal(model?.shortage, undefined);
    if(sequence===1){
      assert.equal(model?.gate,undefined);
      const questions=model?.questions?.dependencies;
      assert.equal(questions?.length,1);
      assert.equal(questions?.[0]?.id,'C08');
      assert.equal(questions?.[0]?.source,'return:1');
      assert.equal(model?.questions?.releases.length,0);
    }
    if(sequence===gateClosedAt-1){
      assert.equal(model?.press?.forecast[0],'actifSousAppui');
      assert.equal(model?.press?.forecast[1],model?.gate?.cell);
      assert.equal(model?.press?.before,'return:'+(sequence-1));
      if(gateClosedAt<crossingAt)assert.deepEqual(model?.questions?.releases,[]);
    }
    if(sequence===gateClosedAt){
      assert.equal(model?.answer,undefined);
      assert.equal(model?.gate?.closedRef,'return:'+sequence);
    }
  }
  assert.ok(model?.gate && travel);
  const release = choosePressureReserve(model, travel, picture(board.frame), inputs, 'return:'+sequence);
  if (gateClosedAt > crossingAt) {
    assert.equal(release?.goal, 'verify_gate_release');
    assert.equal(release?.release?.question.id,'C25');
    assert.equal(release?.release?.question.source,'return:'+sequence);
    assert.equal(release?.release?.operation,release?.command.action_ref);
    assert.equal(choosePressureReserve(model,travel,picture(board.frame),inputs,'elsewhere'),undefined);
    assert.equal(choosePressureReserve({...model,questions:undefined},travel,picture(board.frame),inputs,'return:'+sequence),undefined);
    assert.equal(choosePressureReserve({...model,questions:{...model.questions!,releases:[]}},travel,picture(board.frame),inputs,'return:'+sequence),undefined);
    assert.equal(release?.command.action_ref, input(trigger).action_ref);
  } else {
    assert.equal(release, undefined);
  }
  await move(input(trigger), release);
  if(release){
    assert.deepEqual(model?.answer?.forecast,['désactivation',model?.gate?.cell]);
    assert.equal(model?.answer?.before,release.release?.question.source);
    assert.equal(model?.answer?.operation,release.command.action_ref);
  }
  assert.equal(model?.gate?.closedRef, `return:${gateClosedAt}`);
  assert.equal(model?.bridge?.ref, `return:${crossingAt}`);
  assert.equal(model?.shortage, `return:${sequence}`);

  board = await game.dispatch({ type: 'reset' });
  const closed=model?.gate?.closedRef;
  model = retainPressureReserve(model!);
  assert.equal(model.questions,undefined);
  assert.equal(model.press,undefined);
  assert.equal(model.answer,undefined);
  assert.equal(model.gate?.closedRef,closed);
  assert.equal(model.shortage, undefined);
  const actor = observedTravelActor(travel, picture(board.frame))!;
  travel = { ...travel, actor, visited: [actor], supports: [], tested: {}, altered: [], controls: [], completed: [], switches: {}, stalled: 0 };
  let crossed = false;
  for (let i = 0; i < 45 && !board.levelsCompleted; i++) {
    const plan = choosePressureReserve(model, travel, picture(board.frame), inputs, 'return:'+sequence);
    assert.ok(plan);
    if (plan.goal === 'cross_to_exit') {
      assert.ok(plan.expected.pieces.includes(model!.gate!.mark));
      crossed ||= plan.expected.supports.includes(plan.expected.actor);
    }
    await move(plan.command, plan);
    assert.equal(model?.shortage, undefined);
  }
  assert.ok(crossed);
  assert.equal(board.levelsCompleted, 1);
}
