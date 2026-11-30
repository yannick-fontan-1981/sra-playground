import assert from 'node:assert/strict';
import test from 'node:test';
import { measureDottedAura, measureSolidAura, projectAuraSubstrate } from '../src/sic/anchored-aura.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { loadNative, executePublicWorld } from '../scripts/sic-public-world-replay.mjs';
import { loadRosterPhysics, placementWorld, playRosterWorld } from '../scripts/sic-roster-worlds.mjs';

function perimeter({ center, radius, interval, ink, backing, clip=2 }) {
  const [x,y]=center;
  const view=Array.from({length:40},()=>Array(40).fill(backing));
  for(let d=-radius;d<=radius;d+=interval){
    for(const [u,v] of [[x+d,y-radius],[x+d,y+radius],[x-radius,y+d],[x+radius,y+d]]){
      if(u>=clip&&v>=clip&&u<view[0].length&&v<view.length)view[v][u]=ink;
    }
  }
  return view;
}

test('a dotted field survives palette, size, spacing and partial observations',()=>{
  for(const [center,radius,interval,ink,backing] of [
    [[17,17],7,2,6,3], [[7,9],6,3,12,5], [[6,12],7,2,2,9], [[19,15],8,2,10,4],
  ]){
    const view=perimeter({center,radius,interval,ink,backing});
    const aura=measureDottedAura(view,center,3,[2,2]);
    assert.equal(aura?.ink,ink);
    assert.equal(measureDottedAura(view,[center[0]+1,center[1]+1],3,[2,2]),undefined);
  }
});

test('a solid field attests its radius; a dotted observation does not attest that same range',()=>{
  const center=[17,17], radius=7, ink=12, backing=4;
  const solid=perimeter({center,radius,interval:1,ink,backing});
  const dotted=perimeter({center,radius,interval:2,ink,backing});
  for(let x=11;x<24;x++)solid[17][x]=ink+1;
  assert.equal(measureSolidAura(solid,center,4),radius);
  assert.equal(measureSolidAura(dotted,center,4),null);
  assert.equal(measureDottedAura(solid,center,3,[2,2]),undefined);
  solid[10][16]=backing;
  assert.equal(measureSolidAura(solid,center,4),null);
});

test('a projection restores evidenced terrain and preserves an independent body or device',()=>{
  const view=perimeter({center:[17,17],radius:7,interval:2,ink:6,backing:3});
  const aura=measureDottedAura(view,[17,17],3,[2,2]);
  assert.ok(aura);
  const ground=[6,3,6,3,3,3,3,3,3];
  assert.deepEqual(projectAuraSubstrate(ground,12,10,3,aura),Array(9).fill(3));
  assert.deepEqual(ground,[6,3,6,3,3,3,3,3,3]);
  const device=[6,11,6,11,3,11,11,11,11];
  assert.equal(projectAuraSubstrate(device,12,10,3,aura),device);
  const body=[6,15,6,15,15,15,3,15,3];
  assert.deepEqual(projectAuraSubstrate(body,12,10,3,aura,{mask:[1,3,4,5,7],floor:3}),
    [3,15,3,15,15,15,3,15,3]);
});

test('the real Barde finishes the turn through the native service at equal budget', async ()=>{
  const [core,native]=await Promise.all([loadRosterPhysics(),loadNative()]);
  const result=await executePublicWorld(playRosterWorld(core,placementWorld(['B'],'turn')),native,
    {actions:64,activeTimeMs:180000,source:'matched_comparison'});
  assert.equal(result.won,true);
  assert.equal(result.actions,12);
});

test('changing the selected actor retires the field and moving its owner reanchors it',async()=>{
  const core=await loadRosterPhysics();
  const spec={id:'lab-aura-owner',title:'Laboratory',
    rows:['############','#..........#','#...B.W.gg.#','#..........#','############'],facing:'E'};
  const model=core.compileLevel(spec), game=playRosterWorld(core,spec);
  const state=core.initialState(model);
  const bard=core.cellToPixel(state.heroes[1].at);
  const center=[bard.x+1,bard.y+1];
  const at=([x,y],view)=>measureDottedAura(view.frame,[x,y],3,[2,2]);
  const first=game.observe();
  assert.equal(at(center,first),undefined);
  const family=createObservedActorComposition();
  const propose=async(board,revision)=>{
    const observation=await measureNativeObservation({
      frame_rows:board.frame,frame_hash:await publicFrameHash(board.frame),
      level:1,levels_completed:0,state:'NOT_FINISHED',
      available_action_refs:board.availableActionIds.map(id=>'ACTION'+id),
    },revision,'aura-owner');
    return family.propose(observation,board.frame,[],36);
  };
  assert.ok(await propose(first,0));
  assert.equal(family.state().shape.inks.length,2);
  const selected=game.step(6,{x:center[0],y:center[1]});
  assert.ok(at(center,selected));
  assert.ok(await propose(selected,1));
  assert.equal(family.state().shape.inks.length,2);
  assert.equal(family.state().shape.dottedAura,true);
  const moved=game.step(4);
  assert.equal(at(center,moved),undefined);
  assert.ok(at([center[0]+3,center[1]],moved));
  const warrior=core.cellToPixel(state.heroes[0].at);
  const changed=game.step(6,{x:warrior.x+4,y:warrior.y+1});
  assert.equal(at([center[0]+3,center[1]],changed),undefined);
});
