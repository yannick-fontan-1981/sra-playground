import assert from 'node:assert/strict';
import { test } from 'node:test';
import { revalidateSupport, usableSupport, type SupportProof } from '../src/sic/observed-support-ledger.ts';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';

function witnessed(): SupportProof {
  return { glyph: 'surface', evidence: 'created', phase: 'open', checked: 'seen', presence: 'visible' };
}

test('selection preserves a covered support under the same circuit phase', () => {
  const selected = revalidateSupport(witnessed(), 'actor', true, 'open', 'selected');
  assert.equal(selected.presence, 'covered');
  assert.ok(usableSupport(selected));
  assert.equal(selected.evidence, 'created');
});

test('a changed circuit withdraws authority for an occluded support', () => {
  const hidden = revalidateSupport(witnessed(), 'actor', true, 'closed', 'switched');
  assert.equal(hidden.presence, 'unknown');
  assert.ok(!usableSupport(revalidateSupport(hidden, 'actor', true, 'closed', 'second-actor')));
  const revealed = revalidateSupport(hidden, 'surface', false, 'closed', 'revealed');
  assert.ok(usableSupport(revealed));
  assert.equal(revealed.checked, 'revealed');
});

test('a restored support requires a matching view or an unchanged phase in its own checkpoint', () => {
  const checkpoint = witnessed();
  const removed = revalidateSupport(checkpoint, 'water', false, 'closed', 'fell');
  assert.equal(removed.presence, 'withdrawn');
  assert.ok(!usableSupport(revalidateSupport(removed, 'actor', true, 'open', 'reset-covered')));
  assert.ok(usableSupport(revalidateSupport(checkpoint, 'surface', false, 'open', 'undo')));
});

test('native family rechecks the restored view for undo and drops later supports on level reset', async () => {
  const family = createObservedActorComposition();
  const canvas = Array.from({ length: 21 }, () => Array<number>(21).fill(3));
  const mask = [1, 3, 4, 5, 7];
  const draw = (rows: number[][], x: number, y: number, sprite: readonly number[]) => {
    for (let i=0;i<9;i++) rows[y*3+Math.floor(i/3)]![x*3+i%3]=sprite[i]!;
  };
  const body=(ink:number,selected:boolean)=>Array.from({length:9},(_,i)=>mask.includes(i)?selected&&i===1?0:ink:3);
  draw(canvas, 1, 3, body(8,true));
  draw(canvas, 2, 3, body(14,false));
  const empty = structuredClone(canvas);
  draw(empty,3,3,Array<number>(9).fill(9));
  const footprint=[10,13,10,13,10,13,10,13,10];
  draw(canvas,3,3,footprint);
  const observe=async (frame_rows:number[][], revision:number)=>measureNativeObservation({
    frame_rows, frame_hash:await publicFrameHash(frame_rows), level:1, levels_completed:0,
    state:'NOT_FINISHED', available_action_refs:['ACTION1','ACTION2','ACTION3','ACTION4','ACTION5','ACTION6'],
  },revision,'support-recovery');
  const first=await observe(canvas,1);
  const levelEntry={epoch:first.level_epoch,shape:{pitch:3,phase:[0,0],mask,inks:[8,14],floor:3,backing:4}};
  family.restore(levelEntry);
  const checkpoint={...levelEntry,pixelTerrain:{'3,3':9},supports:{'3,3':footprint.join(',')},
    pixelRelays:{'3,3':{...witnessed(),glyph:footprint.join(','),checked:first.observation_ref}}};
  family.restore(checkpoint);
  const gone=await observe(empty,2);
  await family.propose(gone,empty,[],8);
  const proof=()=> (family.state().pixelRelays as Record<string,SupportProof>|undefined)?.['3,3'];
  assert.equal(proof()?.presence,'withdrawn');

  const undone=family.stateAfterActionUndo!(checkpoint)!;
  family.restore(undone);
  assert.equal(proof()?.checked,'');
  const restored=await observe(canvas,3);
  await family.propose(restored,canvas,[],8);
  assert.equal(proof()?.presence,'visible');
  assert.equal(proof()?.checked,restored.observation_ref);

  const reset=await observe(empty,4);
  family.restore(family.stateAfterLevelReset!(reset,empty,levelEntry)??levelEntry);
  await family.propose(reset,empty,[],8);
  assert.equal(proof(),undefined);
  assert.deepEqual(family.state().supports,{});
});
