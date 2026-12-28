import assert from 'node:assert/strict';
import {orderWitnesses,varySequence} from '../../src/gsa/factors/ordered-interventions.mjs';
import {programmeControls} from '../../src/gsa/factors/register-contrasts.mjs';
import {initialState} from '../../src/gsa/factors/instructions.mjs';
import {at,key} from '../../src/gsa/factors/scene.mjs';

// Alternate geometries, gaps, step vectors and labels. Sites are
// intentionally not in neighbour order. Negative sites are outside.
export function arena(points,occupants,records,{steps=[[1,0],[-1,0]],ink=0,risks=[],out=[0,1],
  along=[1,0],render=p=>p,pads=[occupants[0]]}={}){
  const index=new Map(points.map((p,i)=>[key(p),i]));
  const site=p=>index.get(key(p))??-1;
  const symbols=new Map(steps.map((d,i)=>[ink+i,{role:'step',d,to:points.map(p=>site(at(p,d)))}]));
  symbols.set(ink+steps.length,{role:'shorten'});symbols.set(ink+steps.length+1,{role:'repel'});
  const radial=points.map(p=>points.map(q=>{
    const d=[q[0]-p[0],q[1]-p[1]];
    return Math.max(...d.map(Math.abs))===1?site(at(q,d)):-2;
  }));
  return {symbols,records,radial,site,positions:points,source:{out,along},alphabet:[...symbols.keys()],
    initial:{actors:occupants.map((p,i)=>({site:site(p),ink:ink-i-1}))},risks:new Set(risks.map(site)),
    pads:new Set(pads.map(site)),board:{field:points.map(p=>({p:render(p)}))}};
}

export function timingTrials(){
  let cases=0,blocked=0,changing=0,delayed=0,ambiguous=0,exchanges=0;
  // Outside the spatial domain, a saturating quantity followed by
  // conversion and debiting. Compare the same repetitions in different
  // orders, with long holds and with timestamps removed.
  for(const max of [5,11,17])for(const start of [0,2,max])for(const increment of [1,2,4])
    for(const n of [2,3,5,8])for(const hold of [1,4,7]){
      const add=v=>Math.min(max,v+increment),convert=v=>Math.floor(v/2),debit=v=>Math.max(0,v-1);
      const values=[...Array(n).fill(add),convert,debit];
      const run=w=>w.reduce((v,f)=>f(v),start);
      let x=start;
      const steps=values.map(value=>({value,before:x,after:x=value(x)}));
      const trace=steps.flatMap(t=>Array(hold).fill(t.after));
      const [first]=orderWitnesses(steps,trace,(a,b)=>a===b);
      assert.equal(first.hits.length,Math.min(n,Math.ceil((max-start)/increment)));
      blocked+=n-first.hits.length;changing+=first.hits.length;cases++;
      const [blank]=orderWitnesses(steps,trace.map(()=>null),()=>undefined);
      assert(!blank.hits.length);
      for(const v of varySequence(values)){
        const different=run(v.values)!==x;
        if(v.kind==='swap'){exchanges++;delayed+=+different}
        else if(!different)ambiguous++;
      }
    }
  let reachable=0,tooSoon=0,withHeld=0;
  for(const d of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1]])
    for(const n of [2,3,4,6])for(const ink of [3,10,42])for(const extra of [0,1]){
      const p=k=>d.map(v=>v*k),row=Array.from({length:n+2},(_,i)=>p(i)).reverse();
      const chosen=[...Array(n).fill(ink),ink+1];
      if(extra)chosen.unshift(ink+1);
      const f=arena(row,[p(0),p(n+1)],[chosen,[ink]],{steps:[d],ink});
      const {reference,trials}=programmeControls(f,initialState(f),1);
      assert.deepEqual(reference.path,[['credit']]);reachable++;
      for(const t of trials){
        if(t.kind==='swap'&&t.to===chosen.length-1&&!extra){assert(!t.path[0].includes('credit'));tooSoon++}
        if(t.kind==='omit'&&extra&&t.at===0){assert.deepEqual(t.path,reference.path);withHeld++}
      }
    }
  return {cases,changing,blocked,exchanges,delayed,ambiguous,reachable,tooSoon,withHeld};
}
