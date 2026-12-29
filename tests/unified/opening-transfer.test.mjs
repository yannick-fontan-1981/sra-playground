import assert from 'node:assert/strict';
import test from 'node:test';
import {pairs,attempt,score,policies,parent} from '../../scripts/unified/opening-transfer.mjs';
const c=(name,after,change='replaced')=>({name,history:[{after,credited:change==='credit',effect:{change}}],rollbacks:['undo']});
const packet={cases:[{i:0,base:'start',tests:[c('A','start','same'),c('B','next'),c('C','next')]},
  {i:4,base:'new',tests:[c('A','third'),c('B','third'),c('C','win','credit')]}]};
test('a change, a difference from an anchor and a real credit are three separate measurements',()=>{
  const visible=pairs(packet,'visible')[0],contrast=pairs(packet,'contrast')[0],credit=pairs(packet,'credit')[0];
  assert.deepEqual(visible.b.answers,{A:true,B:true,C:true});
  assert.deepEqual(contrast.b.answers,{A:false,B:false,C:true});
  assert.deepEqual(credit.b.answers,{A:false,B:false,C:true});
  assert.deepEqual(credit.a.answers,{A:false,B:false,C:false});
  assert(!parent(contrast,['A'],['B','C'],'contrast'));
  assert.deepEqual(parent(contrast,['A'],['A','C'],'contrast'),
    {survey:contrast.a.read,task:contrast.b.answers});
});
test('the target verdict cannot leak into the query and the cost of the query is retained',()=>{
  const x=pairs(packet,'contrast')[0];
  x.a.costs.A={route:'prefix',repeat:17};
  const family=[parent(x,x.a.menu,x.b.menu,'contrast'),{survey:{A:'resize'},task:{B:true,C:false}}];
  const calls=[];
  const choose=()=>attempt(family,x.a.menu,x.b.menu,'contrast',k=>{calls.push(k);return x.a.read[k]},policies.retain);
  const first=choose();assert.deepEqual(calls,['A']);
  assert.equal(score(first,x).right,1);assert.equal(score(first,x).replay,17);
  x.b.answers={B:true,C:false};
  assert.deepEqual(choose(),first);
  assert.equal(score(first,x).wrong,1);
});
test('without a compatible family the laboratory admits ignorance',()=>{
  const x=pairs(packet,'credit')[0];
  const r=attempt([],x.a.menu,x.b.menu,'credit',()=>assert.fail('unjustified trial'),policies.active);
  const s=score(r,x);
  assert.equal(s.eligible,2);assert.equal(s.tie,2);assert.equal(s.empty,1);
});

test('an unmet return condition forbids the next requested intervention',()=>{
  const x=pairs(packet,'contrast')[0],calls=[];
  const r=attempt([{survey:{},task:{}}],x.a.menu,x.b.menu,'contrast',k=>{
    calls.push(k);return x.a.read[k];
  },{strategy:'first',restored:k=>{
    assert.equal(k,calls.at(-1));
    return false;
  }});
  assert.deepEqual(calls,['A']);
  assert.equal(r.queries,1);
});