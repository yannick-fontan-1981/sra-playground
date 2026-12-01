import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

// The fixture is the public-only checkpoint after 75 exactly reconstructed
// received commands, including chronological acquisition in the earlier room.
// No evaluator state, rule map, physical role name or author's suffix is given
// to the component.
const source=JSON.parse(await readFile(new URL('./fixtures/sic-productive-release-checkpoint.json',import.meta.url),'utf8'));
const copy=()=>structuredClone(source.checkpoint);
const points=(cell:string)=>cell.split(',').map(Number);
const tile=(rows:number[][],memory:any,cell:string)=>{
  const [x,y]=points(cell),{pitch,phase}=memory.shape;
  return Array.from({length:pitch*pitch},(_,index)=>rows[phase[1]+y!*pitch+Math.floor(index/pitch)]![phase[0]+x!*pitch+index%pitch]!);
};
function paint(rows:number[][],memory:any,cell:string,pixels:number[]) {
  const [x,y]=points(cell),{pitch,phase}=memory.shape;
  for(const [index,value] of pixels.entries())rows[phase[1]+y!*pitch+Math.floor(index/pitch)]![phase[0]+x!*pitch+index%pitch]=value;
}
function serializable(value:unknown) {
  const graph=splitNativeState(value,'productive-release'),parts=new Map(graph.fragments.map(part=>[part.id,part.value]));
  assert.deepEqual(hydrateNativeState(graph.root,id=>parts.get(id)),value);
}
async function rig(data=copy()) {
  const family=createObservedActorComposition(undefined,true);family.restore(data.memory);
  const observe=async(side:'before'|'after')=>{
    const original=data[side],packet={...original.packet,frame_hash:await publicFrameHash(original.packet.frame_rows)};
    return {packet,observation:await measureNativeObservation(packet,original.observation.revision,'productive-release-contract')};
  };
  const before=await observe('before'),after=await observe('after'),p=data.proposal,index=data.index;
  const outcome=await family.after(p,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
  return {data,family,before,after,p,index,outcome,record:async()=>{
    await family.record(before.observation,after.observation,p.actions[index],before.packet.frame_rows,after.packet.frame_rows,p,index,[]);
    serializable(family.state());
  }};
}
function namedCells(data:any) {
  const step=data.proposal.steps[data.index],source=step.clearLinkedObstruction;
  const [x,y]=points(source),{pitch}=data.memory.shape;
  const after=data.after.packet.frame_rows,before=data.before.packet.frame_rows;
  const support=[[x!-1,y!],[x!+1,y!],[x!,y!-1],[x!,y!+1]].map(pair=>pair.join(','))
    .find(cell=>JSON.stringify(tile(after,data.memory,cell))===JSON.stringify(data.memory.transfer.support.pattern.map(Number)))!;
  const raw=sourceShapeCells(data.memory,before);
  const display=raw.find(cell=>{
    const initial=tile(before,data.memory,cell),returned=tile(after,data.memory,cell);
    return cell!==source&&initial[0]!==returned[0]&&initial[pitch*pitch>>1]===returned[0]
      &&returned.every(ink=>ink===returned[0])&&initial.every((ink,index)=>index===(pitch*pitch>>1)||ink===initial[0]);
  })!;
  return {source,support,display,step};
}
function sourceShapeCells(memory:any,rows:number[][]) {
  const {pitch,phase}=memory.shape,cells:string[]=[];
  for(let y=0;phase[1]+(y+1)*pitch<=rows.length;y++)for(let x=0;phase[0]+(x+1)*pitch<=rows[0]!.length;x++)cells.push([x,y].join(','));
  return cells;
}

test('a received productive release reuses the acquired material and support and keeps the prepared peers',async()=>{
  assert.equal(source.commandsReproduced,75);assert.equal(source.independentlyProposed,75);
  assert.equal(source.firstSupport.globalCommand,17);
  const run=await rig(),{source:origin,support,display}=namedCells(run.data);
  assert.equal((await run.family.before(run.p,run.index,run.before.packet,run.before.observation)).admitted,true);
  assert.deepEqual(run.outcome,{matched:true,seal_prefix:true,reason:'linked_obstruction_conversion_verified'});
  const roles=structuredClone(run.family.state().roles),law=structuredClone(run.family.state().transfer!.support);
  assert.ok(run.family.state().transfer!.materialBodies?.some(body=>body.evidence.some(ref=>ref.includes(':epoch:1:'))));
  await run.record();
  assert.equal(run.family.state().materialLoss,undefined);
  assert.deepEqual(run.family.state().roles,roles);
  assert.deepEqual(run.family.state().transfer!.support,law);
  assert.equal(run.family.state().supports[support],tile(run.after.packet.frame_rows,run.data.memory,support).join(','));
  const proof=run.family.state().linkedConversion!;
  assert.equal(proof.source,origin);assert.equal(proof.support,support);assert.deepEqual(proof.displayOnly,[display]);
  assert.ok(proof.evidence.includes(law!.evidence));
  assert.ok(proof.evidence.includes(run.after.observation.observation_ref));
  const next=await run.family.propose(run.after.observation,run.after.packet.frame_rows,[],92);
  assert.ok(next);serializable(next);
  assert.equal(next.actions.length,1);
  const direction=run.family.state().directions.find(dir=>dir.action===next.actions[0]!.action_ref)!;
  const [x,y]=points(run.data.proposal.steps[run.index].to),[u,v]=points(proof.control);
  assert.deepEqual([x!+direction.axis[0],y!+direction.axis[1]],[u,v],
    'The existing planner selects a learned return to the control; the test supplies no suffix');
});

test('a source contour that has never been physically acquired cannot discharge the material guard',async()=>{
  const data=copy();delete data.memory.transfer.materialBodies;
  const run=await rig(data);assert.equal(run.outcome.reason,'sic_observed_unplanned_material_loss');
  await run.record();assert.equal(run.family.state().linkedConversion,undefined);assert.ok(run.family.state().materialLoss);
});

test('an acquired second body is protected even if its footprint resembles the display',async()=>{
  const data=copy(),{display}=namedCells(data);
  data.memory.transfer.materialBodies.push({pattern:tile(data.before.packet.frame_rows,data.memory,display).map(String),
    evidence:['independent-public-contact-with-second-body']});
  const run=await rig(data);assert.equal(run.outcome.reason,'sic_observed_unplanned_material_loss');
  await run.record();assert.equal(run.family.state().linkedConversion,undefined);
  assert.ok(run.family.state().transfer!.materialBodies!.some(body=>body.evidence.includes('independent-public-contact-with-second-body')));
});

test('two incompatible preview pigments leave the disappearing outline unqualified',async()=>{
  const data=copy(),{display}=namedCells(data),displayInk=tile(data.before.packet.frame_rows,data.memory,display)[0];
  const goal=data.memory.goals.find((cell:string)=>!data.memory.shape.mask.every((index:number)=>
    tile(data.before.packet.frame_rows,data.memory,cell)[index]===displayInk))!;
  const pixels=tile(data.before.packet.frame_rows,data.memory,goal);
  const ink=Array.from({length:16},(_,i)=>i).find(value=>!data.memory.shape.inks.includes(value)
    &&value!==data.memory.shape.floor&&value!==pixels[0]&&value!==displayInk)!;
  for(const index of data.memory.shape.mask)pixels[index]=ink;
  paint(data.before.packet.frame_rows,data.memory,goal,pixels);
  const run=await rig(data);assert.equal(run.outcome.reason,'sic_observed_unplanned_material_loss');
});

test('a refuted control relation cannot justify reusing the productive-release exception',async()=>{
  const data=copy(),{source:origin}=namedCells(data),law=data.memory.arrivalGateLaws.laws[origin];
  delete data.memory.arrivalGateLaws.laws[origin];
  data.memory.arrivalGateLaws.refuted[origin]={law,reference:'public-contradictory-gate-return'};
  const run=await rig(data);assert.equal(run.outcome.reason,'sic_observed_unplanned_material_loss');
  const roles=structuredClone(run.family.state().roles);await run.record();
  assert.deepEqual(run.family.state().roles,roles);assert.equal(run.family.state().linkedConversion,undefined);
});

test('losing a prepared reflector remains a harmful conversion return',async()=>{
  const data=copy(),{source:origin}=namedCells(data),[x,y]=points(origin);
  // The source geometry supplies the adjacent prepared aperture; its observed
  // pixels are retained in the fixture, not inferred from the hidden rules.
  const mirror=[x!+1,y!].join(','),pixels=tile(data.after.packet.frame_rows,data.memory,mirror);
  assert.equal(new Set(pixels).size,3);
  paint(data.after.packet.frame_rows,data.memory,mirror,pixels.map(()=>data.memory.shape.floor));
  const run=await rig(data);assert.equal(run.outcome.reason,'sic_observed_unplanned_material_loss');
  await run.record();assert.equal(run.family.state().linkedConversion,undefined);
});

test('a second known material loss is not hidden by the useful support',async()=>{
  const data=copy(),{source:origin}=namedCells(data),sourcePixels=tile(data.before.packet.frame_rows,data.memory,origin);
  const empty=sourceShapeCells(data.memory,data.before.packet.frame_rows).find(cell=>
    !data.memory.goals.includes(cell)&&!data.memory.plates.includes(cell)
    &&tile(data.before.packet.frame_rows,data.memory,cell).every(ink=>ink===data.memory.shape.floor))!;
  paint(data.before.packet.frame_rows,data.memory,empty,sourcePixels);
  const run=await rig(data);assert.equal(run.outcome.reason,'sic_observed_unplanned_material_loss');
});

test('a support created away from the measured obstruction remains an unplanned loss',async()=>{
  const data=copy(),{source:origin,support}=namedCells(data),[x,y]=points(origin);
  const medium=Number(data.memory.transfer.support.medium),surface=tile(data.after.packet.frame_rows,data.memory,support);
  const distant=sourceShapeCells(data.memory,data.before.packet.frame_rows).find(cell=>{
    const [u,v]=points(cell);return Math.abs(u!-x!)+Math.abs(v!-y!)>2
      &&tile(data.before.packet.frame_rows,data.memory,cell).every(ink=>ink===medium);
  })!;
  paint(data.after.packet.frame_rows,data.memory,support,surface.map(()=>medium));
  paint(data.after.packet.frame_rows,data.memory,distant,surface);
  const run=await rig(data);assert.equal(run.outcome.reason,'sic_observed_unplanned_material_loss');
});
