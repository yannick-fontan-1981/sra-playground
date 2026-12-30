import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {identifyReceiver,refresh,places,consequence,reach} from '../../src/gsa/factors/intervention-field.mjs';
import {Prerequisites} from '../../src/gsa/factors/prerequisites.mjs';

// A corridor with two mutually exclusive doors and a spurious remote
// readout. Commands below the corridor. Re-encode, turn and magnify it.
function sample({at=2,invert=false,visual=false,scale=1,turn=false,recode=false,ambiguous=false}={}){
  const rows=Array.from({length:20},(_,i)=>Array(24).fill(i<14?0:6));
  rows[6].fill(3,1,20);
  rows[6][18]=4;rows[6][at]=2;
  rows[6][8]=invert?0:1;rows[6][14]=invert?1:0;
  rows[6][11]=5;
  if(ambiguous)rows[5][18]=7;
  for(const y of [16,17])for(const x of [4,5,6,13,14,15])rows[y][x]=x<9?1:5;
  if(visual)rows[18][16]=9;
  const enlarged=rows.flatMap(row=>Array.from({length:scale},()=>row.flatMap(t=>
    Array(scale).fill(recode?(5*t+3)%16:t))));
  return scan(turn?enlarged[0].map((_,x)=>enlarged.map(r=>r[x]).reverse()):enlarged);
}
test('the intervention can occur only after leaving the first dependent place',()=>{
  for(const scale of [1,2,3])for(const turn of [false,true])for(const recode of [false,true]){
    const context={scale,turn,recode};
    const start=sample(context),moved=sample({...context,at:3}),next=sample({...context,at:3,invert:true});
    const d=turn?2:4;
    const w=identifyReceiver(start,moved,{d});
    assert(w);assert.equal(w.stride,scale);
    const before=places(moved,w),after=places(next,refresh(next,w));
    const delta=consequence(before,after);
    assert.equal(delta.length,2);
    const menu=[1,2,3,4,6];
    assert.equal(reach(before,menu,new Map(),new Set(),32).status,'impossible');
    const path=reach(before,menu,new Map([['control',delta]]),new Set(),32);
    assert.equal(path.status,'found');assert.equal(path.steps.length,16);
    assert(path.steps.indexOf('control')>5&&path.steps.indexOf('control')<=10);
    assert.equal(path.steps.filter(t=>t===d).length,15);
  }
});
test('stationarity, the wrong direction and indistinguishable destinations supply no unique binding',()=>{
  const s=sample(),n=sample({at:3});
  assert(!identifyReceiver(s,s,{d:4}));assert(!identifyReceiver(s,n,{d:2}));
  assert(!identifyReceiver(sample({ambiguous:true}),sample({ambiguous:true,at:3}),{d:4}));
});
test('a purely local display response must not train a permission change',()=>{
  const s=sample(),n=sample({at:3}),control=sample({at:3,visual:true});
  const w=identifyReceiver(s,n,{d:4});
  assert.deepEqual(consequence(places(n,w),places(control,refresh(control,w))),[]);
});
test('an alternative selected by another organ is not credited to the proposed inquiry',()=>{
  const s=sample(),n=sample({at:3}),menu=[1,2,3,4,6],a=new Prerequisites();
  const options=menu.filter(d=>d!==6).map(d=>({command:{d}}));
  a.observe(s,{d:4},n,false,false,menu);
  for(const {subject}of a.binding.signatures)options.push({command:{d:6,p:subject.point}});
  const graph=representation(n,'scene',0);
  const decision=a.decide(n,menu,options[0],options,30,c=>c,graph);
  assert.equal(decision.proof.question,'probe');
  assert(graph.models.some(t=>t.schema==='enablesResponse'));
  a.observe(n,{d:4},sample({at:4}),false,false,menu);
  assert.equal(a.counts.predicted,0);assert.equal(a.links.size,0);
  a.boundary();assert(!a.binding);
});
test('unused locally effective commands do not justify directing the agent',()=>{
  const a=new Prerequisites({probe:false}),menu=[1,2,3,4,6];
  const s=sample(),n=sample({at:3});
  a.observe(s,{d:4},n,false,false,menu);
  const plans=menu.map(d=>({command:d===6?{d,p:a.binding.signatures[0].subject.point}:{d}}));
  assert.equal(a.decide(n,menu,plans[0],plans,33,c=>c),undefined);
});

test('the same persistence claim is checked on an earlier image excluded from fitting, and may be revised',()=>{
  for(const scale of [1,2])for(const turn of [false,true]){
    const menu=[1,2,3,4,6],d=turn?2:4,mover={d};
    const opt={scale,turn,recode:turn},old=sample({...opt,at:18});
    const s=sample(opt),n=sample({...opt,at:3});
    const model=new Prerequisites({checkPersistence:true});
    model.observe(old,{d:5},s,false,false,menu);
    model.observe(s,mover,n,false,false,menu);
    assert.equal(model.counts.bindings,1);
    assert.equal(model.counts.invalidated,1);
    assert(!model.binding);
    model.observe(n,{d:turn?1:3},s,false,false,menu);
    model.observe(s,mover,n,false,false,menu);
    assert(model.binding);
    assert(!model.earlier);
    model.boundary();assert(!model.earlier);
    model.observe(s,mover,n,false,false,menu);
    assert(model.binding);
    assert.equal(model.counts.invalidated,1);
    const original=new Prerequisites();
    original.observe(old,{d:5},s,false,false,menu);
    original.observe(s,mover,n,false,false,menu);
    assert(original.binding);
  }
});
