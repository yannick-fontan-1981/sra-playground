import assert from 'node:assert/strict';
import {isolateGroup,handover} from '../../src/gsa/factors/checkpoints.mjs';

// Replicated inspections. Include shared clocks, coupled controls,
// missing readout, silent local success, and disagreeing global tests.
export function branchTrials(){
  let total=0,separate=0,interference=0,missing=0,coupled=0,credits=0,refuted=0;
  for(let n=2;n<=7;n++)for(let j=0;j<n;j++)for(let mode=0;mode<6;mode++){
    for(const k of [0,1,2]){
      const before=Array.from({length:n},(_,id)=>({id,value:0,indicator:0,
        holds:k===1?id!==j:k===2&&id!==j&&id%2===0}));
      const after=before.map((t,i)=>{
        if(i===j)return {...t,holds:true,value:1,indicator:mode===4?0:1};
        if(mode===1)return {...t,indicator:1};
        if(mode===2&&i===(j+1)%n)return {...t,value:1,holds:!t.holds};
        if(mode===3&&i===(j+1)%n)return {...t,value:null};
        return t;
      });
      const all=after.every(t=>t.holds),p=isolateGroup(before,after,j,mode===5?!all:all);
      assert.equal(p.local,mode===0||mode===5);
      if(mode===3){assert.equal(p.consistent,undefined);missing++}
      else assert.equal(p.consistent,mode!==5);
      if(mode===1&&!p.isolated)interference++;
      if(mode===2&&p.changed.length===2)coupled++;
      if(p.local&&p.consistent)separate++;
      if(p.local&&p.consistent&&all)credits++;
      if(p.local&&!p.consistent)refuted++;
      total++;
    }
  }
  let sequences=0;
  for(let settle=0;settle<6;settle++)for(let reply=settle;reply<=settle+8;reply++){
    const frames=Array.from({length:reply+2},(_,at)=>({at,arrived:at>=settle,consequence:at>=reply}));
    assert.equal(handover(frames).order,reply===settle?'simultaneous':'successive');
    assert.equal(handover(frames.slice(0,settle)),undefined);
    if(settle<reply)assert.equal(handover(frames.slice(0,reply)).order,'no visible reply');
    sequences++;
  }
  return {total,separate,interference,missing,coupled,credits,refuted,sequences};
}
