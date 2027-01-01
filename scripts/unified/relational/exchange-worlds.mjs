// Finite interventions in C. Symmetric changes and directional changes
// have different dynamics even with the same visible and latent features.
// Only the public input and the requested readout cross the boundary.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const families=['blank','direction','anchored','ordinary','short','wait',
  'too-late','indistinguishable','unnecessary'];
export function panel(seed,count=24){
  let seq=0;
  const rand=n=>createHash('sha256').update(seed+'/'+seq++).digest().readUInt32BE()%n;
  function permute(a){
    for(let i=a.length-1;i>0;i--){
      const j=rand(i+1);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const groups=[];
  for(let index=0;index<count;index++){
    const width=3+index%2,axis=Array.from({length:width},(_,i)=>i);
    const rows=4+rand(2);
    const k=2+rand(3),row=()=>axis.map(()=>rand(k));
    const target=row(),stations=Array.from({length:rows},row);
    // One possible replacement per omitted property. Every hidden subset
    // admits a solution. No single replacement covers all subsets.
    const choices=permute(axis.map(i=>target.map((a,j)=>j===i?(a+1+rand(k-1))%k:a)));
    const worlds=[];
    for(let mask=1;mask<(1<<width);mask++){
      const members=axis.filter(i=>mask&(1<<i));
      if(members.length<=2)worlds.push(members);
    }
    for(const family of families){
      const collapsed=family==='indistinguishable',directed=family==='direction';
      const pads=collapsed?stations.map(()=>stations[0]):stations;
      const offers=family==='unnecessary'?[...choices,target]:choices;
      const history=family==='ordinary'?pads.slice(0,3):[];
      const anchor=history.at(-1)??(family==='anchored'?row():null);
      const latency=Number(['wait','too-late'].includes(family));
      const remaining=family==='short'?2:family==='wait'?4:3;
      const visible={stations:pads,offers,target,anchor,directed,latency,remaining};
      for(const hidden of worlds){
        const observed=history.slice(1).map((b,i)=>({a:history[i],b,
          signal:transduce({hidden,input:visible},history[i],b)}));
        groups.push({index,family,hidden,input:{...visible,observed}});
      }
    }
  }
  return groups;
}
export function transduce({hidden,input},a,b){
  if(a===null)return 0;
  const marks=z=>hidden.map(i=>z[i]);
  const old=marks(a);
  return marks(b).filter((now,j)=>input.directed?now-old[j]>0:now!==old[j]).length;
}
export function readback(game,pulse){
  const {input}=game;
  if(!pulse.length||pulse.length+input.latency>input.remaining)return null;
  let prev=input.anchor;
  return pulse.map(i=>{
    const current=input.stations[i];
    const out=transduce(game,prev,current);
    prev=current;
    return out;
  });
}
export function accept({input,hidden},i){
  if(i==null)return false;
  const key=r=>hidden.map(k=>r[k]).join('/');
  return key(input.target)===key(input.offers[i]);
}

// Direct comparison outside the reader. Enumerate allowed latent masks,
// partitions of observable replies, and achievable conditional decisions
// without the learner's composition or ordering code.
export function census(input){
  const legal=[];
  for(let mask=1;mask<2**input.target.length;mask++){
    const hidden=Array.from(input.target.keys()).filter(i=>mask&(1<<i));
    if(hidden.length>2)continue;
    const w={hidden,input};
    if(input.observed.every(t=>transduce(w,t.a,t.b)===t.signal))legal.push(w);
  }
  const choices=Array.from(input.offers.keys());
  const opt=worlds=>Math.max(...choices.map(i=>worlds.filter(w=>accept(w,i)).length));
  const initial=opt(legal),pulses=[];
  const sticks=Array.from(input.stations.keys());
  for(const i of sticks){
    pulses.push([i]);
    for(const j of sticks)if(i!==j)pulses.push([i,j]);
  }
  const profiles=[];
  for(const pulse of pulses){
    const groups=Map.groupBy(legal,w=>JSON.stringify(readback(w,pulse)));
    const covered=[...groups.values()].reduce((v,g)=>v+opt(g),0);
    profiles.push({pulse,covered,safe:pulse.length+input.latency<input.remaining});
  }
  const best=(size,guard)=>Math.max(initial,...profiles.filter(v=>
    v.pulse.length<=size&&(!guard||v.safe)).map(t=>t.covered));
  return {worlds:legal.length,initial,immediate:best(1,true),achievable:best(2,true),
    unrestricted:best(2,false),profiles};
}
export function verify(game,t,direct){
  const {input:x,hidden}=game,{proof,reply,answer}=t;
  assert.equal(proof.prior,direct.initial);
  assert.equal(proof.laws.length,direct.worlds);
  const i=proof.laws.findIndex(h=>String(h)===String(hidden));
  assert(i>=0);
  assert.deepEqual(proof.rows[i],x.offers.map((_,j)=>accept(game,j)));
  assert.deepEqual(reply,readback(game,proof.pulse));
  if(reply)assert.equal(proof.analysis.chosen.possibility[i],reply.join('/'));
  if(answer.kept)assert(answer.kept.includes(i));
  if(answer.stop)assert.equal(answer.stop,'too-late');
  const elapsed=Math.min(x.remaining,proof.pulse.length?proof.pulse.length+x.latency:0);
  assert.equal(t.steps,elapsed+Number(answer.choice!=null));
  assert(t.steps<=x.remaining);
  assert.equal(t.accepted,accept(game,answer.choice));
}
