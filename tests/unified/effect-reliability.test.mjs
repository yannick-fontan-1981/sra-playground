import test from 'node:test';
import assert from 'node:assert/strict';
import {predictions,use} from '../../scripts/unified/effect-selection.mjs';
import {createReliability} from '../../src/gsa/knowledge/atlas/effect-reliability.mjs';
const proposal=(type,n,separate=false)=>({index:0,origin:'object',source:{type},preferred:true,
  hypothesis:{changes:Array.from({length:n},(_,i)=>[i,0,2]),separate}});
const message=(separate)=>({claims:[proposal('arrival',3,separate),proposal('transport',2,separate)],command:{d:6,p:[5,4]}});

function contrast(o){
  const selector=createReliability(o);
  for(let i=0;i<8;i++){
    const remote=!!(i%2);
    selector.predict(message(remote));
    selector.observe([!remote,remote]);
  }
  return selector.predict(message(true));
}
test('A context can reverse the decision even when aggregate support is identical',()=>{
  const r=contrast({});
  assert.equal(r.selected,1);
  assert.equal(r.estimates[1].j,3);
  assert.equal(r.estimates[1].n,4);
  assert.deepEqual(r.estimates,contrast({direct:true}).estimates);
  assert.equal(contrast({pooled:true}).selected,0);
  assert.equal(contrast({withdraw:['reasoning.induction.decision']}).selected,0);
});

test('Duplicate predictions do not multiply their own support',()=>{
  const selector=createReliability(),m=message(true);
  const [t]=m.claims;
  m.claims.push(t,t,t);
  const pre=selector.predict(m);
  assert.equal(pre.selected,0);
  assert.throws(()=>selector.predict(m));
  selector.observe([true,false,true,true,true]);
  const after=selector.predict(m);
  assert.equal(after.estimates[0].n,1);
  assert.equal(pre.estimates[0].n,0);
  selector.observe(m.claims.map(()=>undefined));
  selector.boundary();
  assert.deepEqual(selector.predict(m),pre);
});

test('No reader can evaluate a proposed effect using future fields or the task identity',()=>{
  const trial={predictions:[],selected:-1},first=message(false);
  const t=predictions(first.command,trial,{predictions:first.claims,selected:1});
  const second=predictions(first.command,trial,{predictions:first.claims,selected:1,
    state:'WIN',level:12,evaluation:{exact:true},credit:true});
  assert.deepEqual(t,second);
  assert.equal(use('fallback').predict(t).selected,1);
  const a=use('full'),b=use('full');
  const claim=a.predict(t),other=b.predict(second);
  a.observe([true,false]);b.observe([false,true]);
  assert.deepEqual(claim,other);
  assert.notEqual(a.predict(t).selected,b.predict(t).selected);
});
