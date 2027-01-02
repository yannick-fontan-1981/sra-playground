import assert from 'node:assert/strict';
import {digest} from '../harness.mjs';
import {machine} from './pulse-worlds.mjs';
import {empty} from '../../../src/gsa/knowledge/common/effect-consensus.mjs';
import {audit,totals,bundle,run,checkState} from './pulse-laboratory.mjs';

export function materials(seed,count=18){
  const series=(letter,law,base)=>Array.from({length:count},(_,j)=>
    machine([seed,letter,j],{laws:[law],signals:[base==null?6:base+2*(j%3)],
      extra:4,passive:j%2}));
  return {X:series('emitter','dial',0),Y:series('outlets','conduit',1),
    remedy:series('other','return',null)};
}
// Every arrow starts an isolated new process. The two orderings
// use identical examples within each block. No memory from a test.
export const curriculum={
  x:['cold','X'],xy:['x','Y'],amended:['xy','remedy'],
  y:['cold','Y'],yx:['y','X'],revised:['yx','remedy'],
  observedX:['cold','X',{passive:true}],observed:['observedX','Y',{passive:true}],
  singletonX:['cold','X',{menu:true}],singletons:['singletonX','Y',{menu:true}],
  firstX:['cold','X',{first:true}],first:['firstX','Y',{first:true}]
};
const resultOf=entry=>{
  const {memory,parent}=entry.result.at(-1).last;
  assert(parent);checkState({memory,parent});
  return {memory,parent};
};
export async function acquire(data){
  const school=bundle(true),blocks={},states={cold:{memory:empty()}};
  for(const [id,[prior,group,control]]of Object.entries(curriculum)){
    blocks[id]=await run(school,data[group],states[prior].memory,control,true);
    states[id]=resultOf(blocks[id]);
  }
  return {manifest:school.manifest,blocks,states};
}

export function checked(data,packet){
  assert.deepEqual(packet.manifest,bundle(true).manifest);
  assert.deepEqual(Object.keys(packet.blocks),Object.keys(curriculum));
  const known={cold:{memory:empty()}},report={};
  for(const [k,[prior,set,control]]of Object.entries(curriculum)){
    const block=packet.blocks[k];
    assert.equal(digest(known[prior].memory),block.seal);
    assert.equal(data[set].length,block.result.length);
    const details=block.result.map((r,i)=>audit(data[set][i],r,control,true));
    known[k]=resultOf(block);
    const records=block.result;
    report[k]={hash:digest(records),sizes:[known[k].memory,known[k].parent].map(
      t=>Buffer.byteLength(JSON.stringify(t))),totals:totals(details),
      waits:records.map(t=>t.moves.length-1),
      steps:details.map(r=>[r.won,r.correct,r.wrong,r.committed,r.claimed,r.peer,
        r.pre,r.preWrong,r.probes,r.edges,r.tests,r.search,r.elapsed,r.choices])};
  }
  assert.deepEqual(known,packet.states);
  return report;
}
