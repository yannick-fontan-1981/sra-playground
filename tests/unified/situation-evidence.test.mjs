import {test} from 'node:test';
import assert from 'node:assert/strict';
import {declared,inventory,persistence,readBack} from '../../scripts/unified/relational/situation-evidence.mjs';
import {read} from '../../scripts/unified/harness.mjs';
const data=k=>read('docs/unified/evidence/U915b-'+k+'.json.gz');
const {current:{records,total,scope},paired}=data('circumstances');
const {runs,summary}=data('continuations');
const by=code=>records.find(v=>v.code===code);

test('the projection remains a function of what was offered; outcomes are separate',()=>{
  const b=Object.freeze({values:[1,1],alternatives:[
    {rule:'x',expected:[1,1],affected:[0]},
    {rule:'y',expected:[2,1],affected:[0]}]});
  const p={acquisition:{planned:{expected:b}}},[plan]=declared(p,true);
  assert.equal(plan.classes,2);
  assert.equal(readBack(plan).status,'missing');
  assert.deepEqual(readBack(plan,{reads:[{relation:'registration',status:'contradicted',
    actual:{values:[2,1],changed:[0],live:['y']}}]}).retained,['y']);
  assert.deepEqual(declared(p,true),[plan]);
  assert.equal(inventory({proof:p}).offerCount,null);
  assert.equal(inventory({proof:p}).certified,null);
});
test('all starts, including empty decisions and equal first commands',()=>{
  assert.equal(new Set(records.map(v=>v.code)).size,40);
  assert.equal(records.reduce((s,t)=>s+t.won,0),241);
  assert.equal(total.single+total.multiple,6082);
  assert.equal(total.multiple-total.different,33);
  assert.equal(total.stopped,6);
  assert.equal(total.exhausted,4);
  assert.equal(records.filter(v=>v.counts.refuted).length,24);
  assert.equal(by('SKBN').exceptions.at(-1).stop,'no-reachable-difference');
  assert.equal(by('DICO').exceptions.at(-1).stop,'no-admissible-project');
});
test('a recorded conditional and a prepared fallback are different claims',()=>{
  assert.equal(total.withConditional,42);
  assert.equal(total.multipleReadings,1);
  const a=by('SB26').conditional.find(t=>t.at===108);
  assert.equal(a.before.alternatives.length,2);
  assert.equal(a.before.distinctNext,1);
  assert.equal(a.after.next,a.before.alternatives[0].next);
  assert.equal(a.after.continued,false);
  assert.equal(a.before.certified,null);
});
test('prospective contrast precedes the applied observation',()=>{
  const {tree,used,chosen,receipt}=paired[864];
  assert.deepEqual(scope.forks,[56]);
  assert.deepEqual(tree.map(t=>t.plan.classes),[0,1,0,3]);
  assert.deepEqual(tree[0].plan.opportunity.counts,[1,7,5]);
  assert.equal(tree[1].response.retained.length,3);
  assert.deepEqual(tree[3].response.retained,['compatible']);
  assert.equal(receipt.resumed,false);
  assert.equal(receipt.spent.search,18);
  assert.equal(chosen.at,53);assert.equal(chosen.comparable,true);
  assert.equal(used.at,57);assert.equal(used.comparable,false);
});
test('both sides of an overbroad affinity are preserved',()=>{
  const {scarce,apparent}=paired[912],{contact,premature}=paired[913];
  assert.deepEqual([scarce,apparent,contact,premature].map(v=>[
    v.at,v.comparable,v.current.levels-v.previous.levels]),
    [[60,true,4],[58,true,-4],[60,true,4],[58,true,6]]);
  assert.equal(contact.current.entries[0].availability.ordinary,1);
  assert.equal(premature.previous.entries[0].availability.ordinary,null);
  assert.equal(premature.previous.remaining.edges,0);
});
test('same physical prefix can leave different intellectual budgets',()=>{
  const {calculation:v}=paired[914];
  assert.deepEqual([v.common,v.atCalculation,v.atBudget,v.at],[390,331,332,391]);
  assert.equal(v.comparable,false);
  assert.equal(v.previous.remaining.edges,659);
  assert.equal(v.current.atChoice.edges,3084);
});
test('one expressly continued suffix, improvised recovery, and unique finishes',()=>{
  const all=runs.flatMap(r=>r.broken);
  assert.equal(summary.cases,total.refuted);
  assert.equal(summary.committed,66);
  assert.equal(summary.same,31);
  assert.equal(summary.full,29);
  assert.equal(summary.credited,28);
  assert.equal(new Set(runs.flatMap(v=>v.broken.filter(q=>q.credited)
    .map(q=>v.origin+'-'+(q.at+q.matched)))).size,21);
  const [q]=all.filter(t=>t.continued);
  assert.equal(summary.continued,1);
  assert.equal(q.promised,23);
  assert.equal(q.credited,true);
  const r=paired[908];
  assert.deepEqual([r.at,r.offer.alternatives.length,r.newLength,r.spent.search],[283,0,13,254]);
});
test('a coincident first command cannot reach across a credit boundary',()=>{
  const steps=[{d:1},{d:2}];
  const events=[{proof:{project:{steps}},review:{credit:true,reads:[{status:'contradicted'}],
    cost:{spent:{}}}},{proof:{command:{d:2}}}];
  const r=persistence(events,0);
  assert.deepEqual([r.promised,r.matched,r.replanned],[null,null,null]);
});
