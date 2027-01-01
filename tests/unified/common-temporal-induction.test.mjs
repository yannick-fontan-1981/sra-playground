import test from 'node:test';
import assert from 'node:assert/strict';
import {profile} from '../../src/gsa/knowledge/common/service-interval.mjs';
import {compile,induce,relationKeys,startingRule,testWindow} from '../../src/gsa/knowledge/common/temporal-induction.mjs';
import {blank,reconstruct,update,withoutBatch} from '../../src/gsa/knowledge/common/temporal-records.mjs';
import {seal,open} from '../../scripts/unified/continuity-seals.mjs';
import {session} from '../../scripts/unified/continuity-session.mjs';
import {alternative,opening} from '../../scripts/unified/continuity-examples.mjs';

const keys={ring:true,bar:false,dot:false};
const row=(series,success,k=keys)=>({features:profile(series),keys:k,
  cost:3,structure:'2.0.0',predicted:true,success});
const gap=[[2],[],[3]],overlap=[[2],[2,3],[3]],swap=[[2],[3],[3]];
const pair=(t,opposite=false)=>[row(gap,opposite,t),row(overlap,!opposite,t)];
const lookup=(m,k=keys,opts)=>compile(m,opts).seek('2.0.0',k);

test('the choice of relationships uses no absolute marks or native identities',()=>{
  assert.deepEqual(relationKeys([4,5,6],[4,7,8]),keys);
  assert.deepEqual(relationKeys([8,0,1],[8,4,0]),keys);
  assert.throws(()=>relationKeys([4,2],[4,2]));
  assert.throws(()=>relationKeys([4,2,null],[4,2,null]));
  for(const value of [true,false,null])assert.equal(testWindow(['available','!constant'],
    {available:true,constant:value}),value===null?null:!value);
  assert.equal(testWindow(['available','!constant'],{available:false}),false);
  assert.throws(()=>testWindow(['unknown'],{}));
});
test('a repeated success alone does not specialize the base rule',()=>{
  const positive=Array(64).fill(row(overlap,true));
  const {parent}=update(blank,[positive]);
  assert.equal(parent.entries[0].missed,64);
  assert.equal(parent.entries[0].counts.successful,1);
  assert.deepEqual(lookup(parent).terms,startingRule.operation.terms);
  assert.equal(lookup(parent).learned,false);
  assert.throws(()=>induce([{...positive[0],predicted:null,group:0}],1));
  assert.throws(()=>induce([],0));
  assert.throws(()=>update(blank,[]));
});
test('a measured contrast and a new probe split the compatible rules in two different ways',()=>{
  const {log,parent}=update(blank,[pair()]);
  assert.equal(parent.entries[0].counts.groups,1);
  assert.deepEqual(lookup(parent).terms,['available','continuous']);
  assert.deepEqual(lookup(parent).alternatives,[['available','linked'],['available','shared']]);
  const positive=update(log,[[row(swap,true)]]).parent;
  const negative=update(log,[[row(swap,false)]]).parent;
  assert.deepEqual(lookup(positive).alternatives,[]);
  assert.deepEqual(lookup(negative).terms,['available','linked']);
  assert.deepEqual(lookup(negative).alternatives,[['available','shared']]);
  for(const direct of [{direct:true},{flat:true}])
    assert.deepEqual(lookup(negative,keys,direct),lookup(negative));
  assert.equal(lookup(update(log,[[row(overlap,false)]]).parent).learned,false);
});
test('a conjunction is learned only when single literals fail',()=>{
  const x=update(blank,[[row(gap,false),row(swap,true),
    row([[2],[2],[2]],false),row(overlap,true),row([[2],[2,3],[2,3]],false)]]);
  const partial=lookup(x.parent);
  assert.deepEqual(partial.terms,['available','continuous','!constant']);
  assert.deepEqual(partial.alternatives,[['available','continuous','!returns']]);
  // A bearer that temporarily leaves and comes back separates the two.
  const y=update(x.log,[[row([[2],[3],[2]],false)]]);
  assert.deepEqual(lookup(y.parent).terms,['available','continuous','!returns']);
  assert.deepEqual(lookup(y.parent).alternatives,[]);
});
test('a conflicting lineage revises the relevant premise and restoration is reversible',()=>{
  const different={...keys,bar:true};
  const a=update(blank,[pair()]);
  const revision=update(a.log,[pair(different,true)]);
  const b=revision.parent;
  assert.deepEqual(lookup(b).terms,['available','continuous']);
  assert.deepEqual(lookup(b,different).terms,['available','!continuous']);
  assert.equal(lookup(b,{}).learned,false);
  assert.equal(lookup(reconstruct(revision.log,{noGuards:true}).parent).learned,false);
  assert.deepEqual(reconstruct(withoutBatch(revision.log,1)).parent,a.parent);
  assert.deepEqual(reconstruct(open(seal(revision.log))).parent,b);
  assert.deepEqual(update(update(blank,[pair(different,true)]).log,[pair()]).parent,b);
  assert.throws(()=>withoutBatch(a.log,2));
  const packet=JSON.parse(JSON.stringify(seal(b)));
  packet.data.entries[0].cards[0].operation.terms[1]='shared';
  assert.throws(()=>open(packet),/fingerprint/);
});
test('only an anonymous forecast rule reaches the other realization after a restart',async()=>{
  const first=await session([{view:opening,law:'steady'}],seal(reconstruct(blank).parent));
  assert.deepEqual(first.episodes[0].actions,[0,1,2,'reset',1,0,2]);
  const lesson=update(blank,[first.episodes[0].report.receipts.map(t=>({...t,foreign:'not-allowed'}))]);
  assert.doesNotMatch(JSON.stringify(lesson.log),/not-allowed/);
  assert.doesNotMatch(JSON.stringify(lesson.parent),/2\.0\.0|contacts|pattern|moves|actions|initial|trajectory/);
  const examples=['steady','overlap'].map(law=>({view:alternative,law}));
  const packet=JSON.parse(JSON.stringify(seal(lesson.parent)));
  const probes=await session(examples,packet,{challenge:true});
  assert.deepEqual(probes.episodes.map(t=>t.actions),[[2,3,4],[2,3,4,'reset',0,1,4]]);
  for(const attempt of probes.episodes){
    assert.deepEqual(attempt.report.proposals[0].forecast,{predicted:true,rivals:[false,false]});
    assert.equal(attempt.report.stop,'credit');
  }
  const local=await session(examples.slice(0,1),seal(lesson.local),{challenge:true});
  assert.deepEqual(local.episodes[0].actions,[0,1,4]);
  assert.equal(local.episodes[0].report.proposals[0].learned,false);
});
