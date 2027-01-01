import assert from 'node:assert/strict';
import test from 'node:test';
import {anticipate,receive,candidate} from '../../src/gsa/knowledge/common/conditional-field.mjs';
import {createInquiry,facts} from '../../src/gsa/knowledge/common/constraint-inquiry.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';

const meter=()=>measure(initialEffort(),{direct:true});
function context(options={},n=2){
  const places=[0,1,2,3].map(i=>[i,0]);
  const slots=places.map(()=>0);
  return {x:{places,anchors:[],domain:Array.from({length:n},(_,i)=>i),boxes:places.map(p=>[...p,...p]),
    signals:[{shape:[[-1,0]],linked:[]},{shape:[[-1,0]],linked:[0]},
      {shape:[[-1,0]],linked:[1]},{shape:[[1,0]],linked:[]}]},
    model:{targets:[[0],[1],[0],[0]]},values:slots,order:n>2?[1,-1]:[1],
    options:{contrast:true,...options},checks:{verified:0,misread:0},live:new Map(),seen:0};
}
const commit=(v,i,c)=>anticipate(v,{d:6,p:[i,0]},c);
const names=(v,i)=>candidate(v,i).flatMap(t=>t.labels??[t.label]).sort();

test('an observation at the boundary has one visible impact and two live explanations',()=>{
  const v=context(),cost=meter(),t=commit(v,0,cost);
  assert.equal(t.variants.length,1);
  assert.deepEqual(t.view.possible[0].compatible,['both','contact']);
  const review=receive(v,[[1,0,0,0]],t,cost);
  assert.equal(review.revision,undefined);
  assert(!review.narrowedDespiteTie);
  assert.deepEqual(names(v,1),['both','contact']);
  const next=commit(v,1,cost);
  assert.equal(next.variants.length,2);
  assert.equal(receive(v,[[0,1,0,0]],next,cost).revision,'effect-scope');
  assert.deepEqual(names(v,2),['both']);
  assert.deepEqual(names(v,3),['both','contact']);
});
test('the same early evidence is consistent with a later purely local effect',()=>{
  const v=context(),c=meter();
  receive(v,[[1,0,0,0]],commit(v,0,c),c);
  const q=receive(v,[[1,1,0,0]],commit(v,1,c),c);
  assert.equal(q.status,'contradicted');
  assert(!q.stop);
  assert.equal(q.revision,'effect-scope');
  assert.deepEqual(names(v,2),['contact']);
});
test('the retirement of alternatives changes neither the initiating move nor its measurement cost',()=>{
  const run=discard=>{
    const v=context({discard}),c=meter(),t=commit(v,0,c);
    const observation=receive(v,[[1,0,0,0]],t,c);
    const paid=c.report();
    return {projection:t.view,observation,paid,next:receive(v,[[0,1,0,0]],commit(v,1,c),c)};
  };
  const a=run(false),b=run(true);
  assert.deepEqual(a.projection,b.projection);
  assert.deepEqual(a.paid,b.paid);
  assert(b.observation.narrowedDespiteTie&&!a.observation.narrowedDespiteTie);
  assert(!a.next.stop);
  assert.equal(b.next.stop,'unexplained-change');
});
test('a shared rotation can be learned even if the footprint cannot yet be separated',()=>{
  for(const n of [3,4,5,7]){
    const v=context({},n),c=meter(),t=commit(v,0,c);
    assert.equal(t.variants.length,2);
    const review=receive(v,[[n-1,0,0,0]],t,c);
    assert.deepEqual(review.order,[-1]);
    assert.equal(review.revision,'effect-order');
    assert.deepEqual(names(v,2),['both','contact']);
  }
});
test('a zero footprint can be predicted before a silent event and remain useful elsewhere',()=>{
  const v=context({silent:true},3),c=meter();
  const s=commit(v,0,c);
  assert(s.variants.some(t=>!t.parts.length));
  const r=receive(v,[[0,0,0,0]],s,c);
  assert.equal(r.revision,'effect-scope');
  assert.deepEqual(r.order,[1,-1]);
  assert.deepEqual(names(v,1),['remote']);
  assert.deepEqual(packet([facts(v)])[0].footprints[0],[[]]);
  const t=commit(v,1,c);
  assert.deepEqual(t.variants.map(x=>x.parts),[[0],[0]]);
  assert.deepEqual(receive(v,[[1,0,0,0]],t,c).order,[1]);
});
test('a new observation cannot overwrite a missing response or refund an inquiry',()=>{
  const v=context(),c=meter(),t=commit(v,1,c);
  assert.equal(receive(v,[[1,0,0]],t,c).status,'unmeasured');
  assert.equal(v.seen,0);
  assert.equal(v.live.size,0);
  assert(c.report().spent.edges>0);
  assert.throws(()=>createInquiry({reference:{discard:true}}));
  assert.throws(()=>createInquiry({reference:{silent:true}}));
});
