import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {checkRetry,readStatement,evaluateIntent,primary} from '../../scripts/unified/intent-comparison.mjs';

test('The held effect can disagree with a placement forecast, and is never inferred from a missing claim',()=>{
  const q={hypotheses:[{id:'x',intended:true},{id:'y'}],intentStudy:{stated:['x']}};
  const receipts=[{id:'x',matched:true},{id:'y',matched:false}];
  assert.equal(readStatement(q,receipts),'held');
  assert.equal(readStatement(q,[{id:'x',matched:null},receipts[1]]),'unmeasured');
  assert.throws(()=>readStatement(q,receipts.slice().reverse()));
  q.hypotheses[1].intended=true;
  assert.throws(()=>readStatement(q,receipts));
  q.intentStudy.stated.push('y');
  assert.equal(readStatement(q,receipts),'mixed');
});

test('Attribution of a recheck requires the immediately preceding silent observation and the issued input',()=>{
  const retry={prior:'p',input:'2',opponent:'4',relation:'apply',predictions:{inert:false,prepared:true},
    cost:1,authorized:true,issued:true,selected:'2'};
  const ds=[{source:'p',modelReceipt:{intentReading:{status:'refuted',complete:true,changed:false}}},
    {modeling:{question:{relation:'apply',intentStudy:{retry}}},modelReceipt:{intentReading:{status:'held'}}}];
  const steps=[{level:1,action:2,changed:false},{level:1,action:2,changed:true}];
  assert.equal(checkRetry(ds,steps,1).issued,true);
  assert.throws(()=>checkRetry(ds,[{...steps[0],changed:true},steps[1]],1));
  assert.throws(()=>checkRetry(ds,[steps[0],{...steps[1],action:4}],1));
  assert.throws(()=>checkRetry(ds,[steps[0],{...steps[1],level:2}],1));
  assert.throws(()=>checkRetry(ds,[steps[0],{...steps[1],level:2}],0));
  retry.prior='q';
  assert.throws(()=>checkRetry(ds,steps,1));
  assert.throws(()=>evaluateIntent([],['unavailable','another']));
});

test('The mechanism restores a lost development completion and changes no course relative to the incumbent',()=>{
  const {summaries:s,pairs}=read('docs/unified/evidence/U605e-intent.json.gz');
  assert.equal(s.length,3);
  assert.deepEqual(s.map(a=>a.won),[42,36,42]);
  assert.deepEqual(s.map(a=>a.gestures),[446,341,446]);
  for(const a of s){
    assert.deepEqual(a.results.map(x=>x.code).sort(),primary.slice().sort());
    assert.equal(a.gestures,a.results.reduce((n,r)=>n+r.steps,0));
    assert.match(a.proof,/^[0-9a-f]{64}$/);
  }
  assert.equal(pairs[1].changes.length,0);
  assert.equal(pairs[2].changes.length,1);
  const [x]=pairs[2].changes;
  assert.equal(x.divergence,2);assert(x.protected);
  assert.equal(x.net,6);
  const t=s[2].results.find(t=>t.code===x.code);
  const [w]=t.log;
  assert.equal(w.history,'split');
  assert.equal(w.outcome,'held');
  assert.equal(s[2].counts.paid,1);
  assert.equal(s[2].counts.live,0);
});
