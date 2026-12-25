import assert from 'node:assert/strict';
import test from 'node:test';
import {Appraisal,priorOf,clauses} from '../../src/gsa/factors/appraisal.mjs';
import {replayAppraisal} from '../../scripts/unified/appraisal-results.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const fact={relation:'next',expect:4,basis:{rule:'translation',last:3,confidence:.72}};
const ask=b=>b.ask(fact,3,'movement');

test('calibration estimates agreement, independently of the sign of the expectation',()=>{
  const t={expect:false,estimate:{value:.25}};
  assert.equal(priorOf(t),.75);
  assert.equal(priorOf({...t,expect:true}),.25);
  assert.equal(priorOf({...t,expect:[1,2]}),undefined);
  assert.equal(priorOf(fact),.72);
  assert.equal(priorOf({basis:{confidence:3}}),undefined);
  assert.deepEqual(clauses(fact,3,'movement'),clauses({...fact,subject:'another',expect:55},1,'movement'));
  assert(!configuration('factoredcompletion').appraisal);
  assert(!configuration('factoredcalibratedwithoutappraisal').appraisal);
  assert(configuration('factoredcalibrated').appraisal);
});

test('an observation accepts at most one sign of each kind for repeated witnesses',()=>{
  const book=new Appraisal(),same=ask(book),batch=[];
  for(let i=0;i<43;i++)batch.push({forecast:ask(book),truth:true});
  batch.push({forecast:same,truth:false});
  book.resolveTogether(batch,'t');
  assert.equal(ask(book).proof.observations,2);
  assert.equal(ask(book).proof.frequency,.5);
  assert.throws(()=>book.resolveTogether(batch,'t'));
  const p=ask(book);
  book.resolveTogether([{forecast:p,truth:null}],'next');
  assert.deepEqual(p.proof,ask(book).proof);
});

test('a fallible physical hypothesis is corrected without changing its initial claim',()=>{
  const b=new Appraisal(),opening=ask(b).proof;
  for(let i=0;i<15;i++)b.resolveTogether([{forecast:ask(b),truth:false}],i);
  const after=ask(b).proof;
  assert(after.expected<.15&&after.expected<opening.expected);
  assert.equal(after.prior,opening.prior);
  assert.equal(after.previous,14);
  assert.equal(b.ask({...fact,relation:'other'},3,'movement').proof.observations,0);
});

test('the independent check rejects future evidence and corrupted judgements',()=>{
  const row={code:'anonymous',steps:[{action:3}]};
  const claim={id:'claim',...fact,appraisal:ask(new Appraisal()).proof};
  const ds=[{modeling:{question:{relation:'movement',hypotheses:[claim]}},
    modelReceipt:{observed:[{id:'claim',actual:4,matched:true}]},after:'t'}];
  assert.equal(replayAppraisal(row,ds,true).data[0].values.n,1);
  claim.appraisal.previous='t';
  assert.throws(()=>replayAppraisal(row,ds,true));
  ds[0].modelReceipt.observed[0].matched=false;
  assert.throws(()=>replayAppraisal(row,ds,false));
});
