import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import assert from 'node:assert/strict';
import {comparator,suffix,summarize} from '../../scripts/unified/effect-suffix.mjs';
import {signature} from '../../scripts/unified/interventions.mjs';

test('A rival is a different public command from the same episode and modality',()=>{
  const steps=[{action:2,level:1},{action:6,level:1,point:{x:1,y:1}},
    {action:1,level:1},{action:1,level:1},{action:2,level:2},{action:'undo',level:2},
    {action:3,level:2}];
  assert.equal(comparator(steps,3),0);
  assert.equal(comparator(steps,4),undefined);
  assert.equal(comparator(steps,6),undefined);
});

test('Reaching the same picture does not establish that a later command will work',async()=>{
  const original={frame:[[0]],level:1,levelsCompleted:0,state:'NOT_FINISHED',availableActionIds:[1,2,3]};
  const proof=signature(original);
  let latent=false;
  const r={steps:[{action:3},{action:1,after:proof},{action:2}]};
  const t={index:1,stop:3,predicted:false,actual:false,ref:0};
  const b={expected:()=>proof,prefix:()=>{latent=false;return original},
    advance:i=>b.call(r.steps[i]),call:({action})=>{
      if(action===1)latent=true;
      return action===2&&latent?{...original,state:'WIN',levelsCompleted:1}:original;
    }};
  for(const k of ['original','omit','repeat'])t[k]=await suffix(b,r,t,k);
  assert.equal(t.original.reason,'credit');
  assert.equal(t.original.first.changed,false);
  assert.equal(t.omit.reason,'open');assert.equal(t.repeat.reason,'open');
  assert.equal(t.repeat.aligned,0);
  assert.equal(summarize([t]).false.samePictureLost,1);
  t.repeat.proof='mismatch';assert.throws(()=>summarize([t]));
});

test('An inapplicable intervention stays separate from a failed action',async()=>{
  const original={frame:[[1]],level:1,levelsCompleted:0,state:'NOT_FINISHED',availableActionIds:[2]};
  const b={expected:()=>signature(original),prefix:()=>original};
  const r={steps:[{action:1},{action:2}]};
  const t={index:1,stop:2,ref:0};
  assert.equal((await suffix(b,r,t,'repeat')).reason,'unlicensed');
});

test('Independent suffix interventions and cumulative replay are distinct experiments',()=>{
  const a=read('docs/unified/evidence/U598a-suffix.json.gz');
  const b=read('docs/unified/evidence/U598b-batch.json.gz');
  assert.equal(b.anchor,a.input);
  assert.equal(a.out.length,134);
  assert.deepEqual(summarize(a.out),a.summary);
  assert.equal(a.summary.false.omitWon,17);
  assert.equal(a.summary.true.omitWon,1);
  assert.equal(a.summary.true.missing,11);
  assert.equal(a.summary.false.repeatWon,15);
  assert.equal(a.summary.true.repeatWon,5);
  assert.equal(a.proof.length,4);
  const expected=a.out.filter(t=>!t.predicted);
  assert.equal(b.log.reduce((s,t)=>s+t.indices.length,0),expected.length);
  for(const t of b.log){
    assert(t.won&&t.same);
    assert.equal(t.control-t.spent,t.indices.length);
    assert.deepEqual(t.indices,expected.filter(q=>t.code===q.code).map(x=>x.index));
    assert(t.checks.every(c=>c.identical&&c.prefix));
    assert.equal(t.checks.length,t.indices.length);
    assert.equal(t.hash,a.proof.find(p=>p.code===t.code).hash);
  }
});
