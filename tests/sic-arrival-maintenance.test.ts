import assert from 'node:assert/strict';
import test from 'node:test';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { DuoPuzzleSession } from '../experiments/sinking-star-ss10/src/core.ts';
import { generateF4Cases } from '../scripts/sic-f4/generator.mjs';

// The evaluator alone has the original synthetic map. The component receives
// pixels, public observations and commands; this is not a timed native receipt.
async function componentAt(id: string, stop: number, recolor = 0) {
  const fixture = generateF4Cases().find((entry: {id:string}) => entry.id === id)!;
  const session = new DuoPuzzleSession([fixture.spec], 'LAB0');
  const family = createObservedActorComposition(undefined, true);
  let operation = 0;
  const turns: {operation:number; kind:string; action:string; matched:boolean|null; reason:string}[] = [];
  const observe = async () => {
    const board = session.observe();
    const rows = board.frame.map(row => row.map(ink => (ink + recolor) % 16));
    const palette = board.palette.map((_, index) => board.palette[(index - recolor + 16) % 16]!);
    const packet = {frame_rows:rows, frame_hash:await publicFrameHash(rows), level:1,
      levels_completed:board.levelsCompleted, state:board.state, palette,
      available_action_refs:board.availableActionIds.map(id => 'ACTION' + id)};
    return {packet, observation:await measureNativeObservation(packet, operation, 'arrival-maintenance')};
  };
  const initial=await observe();
  const act=async (action:{action_ref:string;data:Readonly<Record<string,number>>})=>{
    session.action(Number(action.action_ref.slice(6)), action.data as {x:number;y:number});
    operation++;
    return observe();
  };
  const advance = async (limit:number) => {
    while (operation < limit && session.observe().state === 'NOT_FINISHED') {
      const first = await observe();
      const p = await family.propose(first.observation, first.packet.frame_rows, [], 96 - operation);
      if (!p) return;
      let executed = 0;
      for (const [index, action] of p.actions.entries()) {
        const before = await observe();
        if (!(await family.before(p, index, before.packet, before.observation)).admitted) break;
        const after = await act(action); executed++;
        const result = await family.after(p, index, before.observation, after.observation,
          before.packet.frame_rows, after.packet.frame_rows);
        await family.record(before.observation, after.observation, action, before.packet.frame_rows,
          after.packet.frame_rows, p, index, []);
        turns.push({operation, kind:p.offer.kind, action:action.action_ref, matched:result.matched, reason:result.reason});
        if (result.seal_prefix || operation >= limit || session.observe().state !== 'NOT_FINISHED') break;
      }
      assert.ok(executed > 0, 'A rejected prefix must not be proposed indefinitely');
    }
  };
  await advance(stop);
  return {family, session, observe, advance, act, initial, turns};
}

test('an arrival arrangement cannot spend its only terminal holder before both arrivals', async () => {
  const run = await componentAt('f4-resource-first-public-refusal', 14);
  assert.equal(run.turns.at(-1)?.kind, 'test_reachable_pressure_composition');
  const now = await run.observe();
  const next = await run.family.propose(now.observation, now.packet.frame_rows, [], 82);
  assert.ok(next);
  assert.notEqual(next.offer.kind, 'test_complete_destination_arrangement',
    'Both goals lie beyond the held gate; an actor-only arrival plan must not assume it stays open after release');
  assert.equal(next.actions[0]?.action_ref,'ACTION6',
    'The waiting actor, rather than the only terminal holder, is selected for the next goal attempt');
});

for(const recolor of [0,5])test('maintains a measured opening, crosses it, then releases the holder; palette '+recolor, async()=>{
  const run=await componentAt('f4-local-pairs-compatible',32,recolor);
  assert.equal(run.session.observe().state,'WIN');
  assert.equal(run.turns.length,18);
  assert.equal(run.turns[9]?.action,'ACTION6','The waiting actor is selected at the first changed decision');
  assert.equal(run.turns.at(-1)?.reason,'official_boundary');
  assert.ok(run.turns.some(turn=>turn.reason==='arrival_gate_outcome_unobserved'),
    'Crossing an occluded gate is not reported as a visible gate confirmation');
});

test('a remote gate contradiction closes an arrival prefix even when local movement succeeds', async()=>{
  const run=await componentAt('f4-local-pairs-compatible',10);
  const before=await run.observe();
  const p=await run.family.propose(before.observation,before.packet.frame_rows,[],86);
  assert.ok(p);
  assert.equal(p.offer.kind,'test_complete_destination_arrangement');
  const expectations=p.steps[0]!.arrivalGates;
  assert.ok(expectations?.length);
  const actual=await run.act(p.actions[0]!);
  const rows=actual.packet.frame_rows.map(row=>[...row]);
  const gate=expectations.find(gate=>gate.after===true)!;
  const [x,y]=gate.gate.split(',').map(Number), shape=run.family.state().shape!;
  const left=shape.phase[0]+x!*shape.pitch, top=shape.phase[1]+y!*shape.pitch;
  for(let dy=0;dy<shape.pitch;dy++)for(let dx=0;dx<shape.pitch;dx++)
    rows[top+dy]![left+dx]=run.initial.packet.frame_rows[top+dy]![left+dx]!;
  const packet={...actual.packet,frame_rows:rows,frame_hash:await publicFrameHash(rows)};
  const changed=await measureNativeObservation(packet,actual.observation.revision,'arrival-maintenance');
  const verified=await run.family.after(p,0,before.observation,changed,before.packet.frame_rows,rows);
  assert.deepEqual(verified,{matched:false,seal_prefix:true,reason:'arrival_gate_outcome_contradicted'});
  const roles=structuredClone(run.family.state().roles);
  await run.family.record(before.observation,changed,p.actions[0]!,before.packet.frame_rows,rows,p,0,[]);
  const memory=run.family.state().arrivalGateLaws!;
  assert.equal(memory.laws[gate.gate],undefined);
  assert.equal(memory.refuted[gate.gate]?.reference,changed.observation_ref);
  assert.deepEqual(run.family.state().roles,roles,'Refuting one gate law must retain actor abilities');
});

test('an ordinary release cannot close the learned gate on the actor still crossing',async()=>{
  const run=await componentAt('f4-local-pairs-compatible',14);
  const history=run.family.state(), [gate,law]=Object.entries(history.arrivalGateLaws!.laws)[0]!;
  const [x,y]=law.control.split(',').map(Number), shape=history.shape!;
  const point={x:shape.phase[0]+x!*shape.pitch+(shape.pitch-1)/2,
    y:shape.phase[1]+y!*shape.pitch+(shape.pitch-1)/2};
  const before=await run.act({action_ref:'ACTION6',data:point});
  const holder=before.packet.frame_rows[point.y]![point.x]!;
  const p=await run.family.propose(before.observation,before.packet.frame_rows,[],81);
  assert.ok(p);
  const west=history.directions.find(direction=>direction.axis[0]===-1&&direction.axis[1]===0)!;
  const release={action:{action_ref:west.action,data:{}},actor:holder,from:law.control,to:[x!-1,y].join(',')};
  const attempt={...p,steps:[release],actions:[release.action]};
  const guard=await run.family.before(attempt,0,before.packet,before.observation);
  assert.equal(history.gates[gate]?.open,true);
  assert.deepEqual(guard,{admitted:false,reason:'observed_gate_would_close_on_occupant'});
  const unmeasured=createObservedActorComposition(undefined,true), withoutLaw=structuredClone(run.family.state());
  delete withoutLaw.arrivalGateLaws;
  unmeasured.restore(withoutLaw);
  const comparison=await unmeasured.before(attempt,0,before.packet,before.observation);
  assert.deepEqual(comparison,{admitted:false,reason:'unmeasured_gate_control_with_occupant'},
    'An unmeasured release is postponed until the peer leaves the simple passage; it is not credited as a learned law');
});
