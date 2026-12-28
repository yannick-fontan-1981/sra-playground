// Offline only. Retrieve the intervening public images of a transition
// whose final still already depicts a different task. Validate both the
// prefix and the visible result of each alternative before using any image.
import assert from 'node:assert/strict';
import {read,save,digest} from './harness.mjs';
import {archive,reference} from './teaching-sources.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';

const file=code=>archive+'finishes/'+code+'.json.gz';
function select(w){
  return w.source.steps.flatMap((s,i)=>w.trace.events[i].credit?[{
    i,before:w.audit.rows[i].before.hash,after:s.after,film:s.film,action:s.action,
    forks:w.audit.rows[i].forks.filter(t=>t.result.won>=s.level)
      .map(t=>({kind:t.kind,after:t.result.hash,command:t.command}))
  }]:[]);
}
export async function acquire(w){
  const r=w.source,h=dispatcher(r.seed),b=bench(h,r);
  try{
    const transitions=[];
    await b.prefix(0);
    for(const [i]of r.steps.entries()){
      const o=await b.advance(i);
      if(w.trace.events[i].credit)transitions.push({frames:o.frames,alternatives:[]});
    }
    const requests=select(w);
    for(const [j,p]of requests.entries())for(const q of p.forks){
      await b.prefix(p.i);
      const x=await b.call(q.command);
      assert.equal(signature(x),q.after);
      transitions[j].alternatives.push({kind:q.kind,frames:x.frames});
    }
    return {source:r.hash,requests,transitions,costs:b.costs};
  }finally{h.close()}
}
export function checkFilms(w,data){
  assert.equal(w.source.hash,data.source);
  assert.deepEqual(select(w),data.requests);
  assert.equal(data.requests.length,data.transitions.length);
  for(const [j,t]of data.transitions.entries()){
    const p=data.requests[j];
    if(p.film)assert.equal(digest(t.frames),p.film);
    assert(t.frames?.length);
    assert.deepEqual(t.alternatives.map(a=>a.kind),p.forks.map(a=>a.kind));
    assert(t.alternatives.every(a=>a.frames?.length));
  }
  return data;
}
export function filmReader(code){
  let data;
  return function(before,after){
    if(!after.credit)return;
    data??=read(file(code));
    const j=data.requests.findIndex(t=>t.i+1===before.index),p=data.requests[j],t=data.transitions[j];
    assert.equal(p.before,before.before);
    assert.equal(p.after,after.after);
    if(after.film)assert.equal(digest(t.frames),after.film);
    for(const a of p.forks)assert.equal(after.alternatives.find(t=>t.kind===a.kind).hash,a.after);
    return t;
  };
}
if(import.meta.main){
  const [mode,...codes]=process.argv.slice(2);
  for(const code of codes){
    const w=reference(code);
    const data=checkFilms(w,mode==='--write'?await acquire(w):read(file(code)));
    if(mode==='--write')save(file(code),data);
    else assert.equal(mode,'--check');
    console.log(code,data.transitions.length,data.costs.paid);
  }
}
