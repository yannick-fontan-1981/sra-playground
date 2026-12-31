import assert from 'node:assert/strict';
import test from 'node:test';
import {compileAtlas,inventory} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {applyForm} from '../../../src/gsa/knowledge/atlas/contracts.mjs';
import {evaluateCases} from '../../../src/gsa/knowledge/atlas/scenarios.mjs';
import {inquire,follow} from '../../../src/gsa/knowledge/atlas/inquiry.mjs';
import {fixture,directValues,directPlan,certify,comparison} from '../../../scripts/knowledge/atlas/conditional.mjs';

const book=compileAtlas(),goal='team.retention';
const {cases,panels}=fixture();
const labels=directValues(cases).labels;

test('sharing uses canonical bindings with private supports, rechecking every guard',()=>{
  const a=evaluateCases(book,goal,cases);
  assert.equal(a.status,'found');
  assert.equal(a.cost.branches,14);
  assert.equal(a.cost.shared,18);
  assert.deepEqual(a.results.map(s=>s.answer.value[0]),labels);
  assert.notEqual(a.results[0].proof,a.results[1].proof);
  for (const h of a.results) {
    for (const [i,node] of h.proof.entries()) {
      assert.equal(node.index,i);
      if (node.source==='hypothesis') continue;
      assert.equal(node.id,a.calls[node.call].id);
      assert(node.parents.every(k=>k<i));
    }
  }
  const one=structuredClone(cases[0]);
  one['team.holders'].reverse();
  assert.equal(evaluateCases(book,goal,[cases[0],one]).cost.branches,4);
  one['model.stops']=false;
  assert.equal(evaluateCases(book,goal,[cases[0],one]).status,'incompatible');
  delete one['model.stops'];
  assert.equal(evaluateCases(book,goal,[cases[0],one]).status,'missing');
  assert.equal(evaluateCases(book,goal,cases,{limit:13}).status,'budget');
  assert.equal(evaluateCases(book,goal,cases,{reuse:false}).cost.branches,32);
  assert.equal(evaluateCases(book,goal,cases,{withdraw:['world.control.shield']}).status,'missing');
  assert.equal(evaluateCases(book,'kinematics.displacement',[{}]).status,'ambiguous');
  const partial=compileAtlas(inventory.filter(r=>r.id!=='world.motion.turns'&&r.id!=='world.motion.acceleration'));
  assert.equal(evaluateCases(partial,'kinematics.displacement',[
    {'kinematics.origin':[2,4],'model.straight':true}
  ]).status,'cycle');
  for (const term of ['rights.propose','public.fixed','game','future','team.projected',goal])
    assert.throws(()=>evaluateCases(book,goal,[{...cases[0],[term]:true}]));
  assert.throws(()=>evaluateCases(book,goal,cases,{reuse:'yes'}));
  assert.throws(()=>evaluateCases(book,goal,cases,{limit:33}));
});

test('one possible second reading depends on the first and never on a private scenario id',()=>{
  const result=inquire(book,panels,labels);
  assert.equal(result.simulation,true);
  assert.equal(result.cost.actions,0);
  assert.equal(result.cost.branches,10);
  assert.equal(result.witnesses.length,6);
  for (const {pair:[i,j],only} of result.witnesses) {
    assert.notEqual(labels[i],labels[j]);
    assert.deepEqual(panels[i].flatMap((x,q)=>panels[j][q]===x?[]:[q]),[only]);
  }
  assert.deepEqual(certify(book,panels,labels,result.tree),{depth:2,correct:8});
  assert.deepEqual(follow(result.tree,[]),{status:'missing',read:0});
  assert.deepEqual(follow(result.tree,[0]),{status:'missing',read:1});
  assert.deepEqual(follow(result.tree,[1]),{status:'missing',read:2});
  assert.deepEqual(follow(result.tree,[0,1]),{status:'found',value:1});
  assert.deepEqual(follow(result.tree,[1,0]),{status:'found',value:-1});
  assert.equal(follow(result.tree,[9]).reason,'unexpected-reading');
  assert.equal(follow(result.tree,[0,1,0]).reason,'extra-reading');
  assert.deepEqual(inquire(book,panels.toReversed(),labels.toReversed()).tree.outcomes.toReversed()
    .map(o=>[o.value,o.then.read]),[[0,1],[1,2]]);
  const aliased=panels.map(r=>r.map(v=>v===0?15:-5));
  assert.equal(certify(book,aliased,labels,inquire(book,aliased,labels).tree).correct,8);
});

test('lack of means, conflicting forecasts, insufficient horizon and budget stay distinct',()=>{
  for(const id of ['mobilization.relevance.partition','mobilization.attention.bottleneck','reasoning.deduction.intersection']) {
    const r=inquire(book,panels,labels,{withdraw:[id]});
    assert.equal(r.status,'missing');
    assert(!r.tree);
  }
  for (const q of [0,1,2]) {
    const r=inquire(book,panels.map(row=>row.filter((_,i)=>i!==q)),labels);
    assert.equal(r.status,'incompatible');
    assert.equal(r.reason,'indistinguishable');
    const [i,j]=r.pair;
    assert.notEqual(labels[i],labels[j]);
  }
  assert.equal(inquire(book,panels,labels,{horizon:1}).reason,'horizon');
  assert.equal(inquire(book,panels,labels,{horizon:0}).reason,'no-reading');
  const repeated=inquire(book,[[0],[0]],[1,1],{limit:0});
  assert.deepEqual(repeated.tree,{value:1});
  for(let i=0;i<10;i++) {
    const stopped=inquire(book,panels,labels,{limit:i});
    assert.equal(stopped.cost.branches,i);
    assert.equal(stopped.status,'budget');
    assert(!stopped.tree);
  }
  for(const options of [{horizon:-1},{given:0},{limit:33},{withdraw:['unknown']}])
    assert.throws(()=>inquire(book,panels,labels,options));
  assert.throws(()=>inquire(book,[[1],[1,0]],[1,0]));
});

test('every binary choice on a three bit cube agrees with independent minimum depth',()=>{
  const depth=book.find('id','mobilization.inquiry.decisionTree')[0];
  const probes=panels[0].map((_,q)=>panels.map(r=>r[q]));
  const totals=[0,0,0,0];
  for (let mask=0;mask<256;mask++) {
    const decisions=panels.map((_,i)=>(mask>>i)&1);
    const minimum=applyForm(depth,[probes,decisions]).value;
    totals[minimum]++;
    for (let horizon=0;horizon<4;horizon++) {
      const answer=inquire(book,panels,decisions,{horizon});
      const direct=directPlan(panels,decisions,{horizon});
      assert.equal(answer.status,horizon>=minimum?'found':'incompatible');
      assert.equal(answer.status,direct.status);
      if (answer.tree) certify(book,panels,decisions,answer.tree,horizon);
    }
  }
  assert.deepEqual(totals,[2,6,54,194]);
});

test('permutation sweep, one common envelope, strong direct reimplementation and withdrawals',()=>{
  const {basic,optical}=comparison();
  assert.deepEqual(basic.immediate,[0,0.25,0.25]);
  assert.equal(basic.strategies.direct.found,6);
  assert.equal(basic.strategies.inverse.found,6);
  assert.equal(basic.fixed.coverage,4);
  assert.equal(basic.greedy[4],6);
  assert.equal(optical.fixed.coverage,8);
  assert.equal(optical.greedy[8],720);
  assert.equal(optical.strategies.direct.found,288);
  assert.equal(optical.strategies.ranked.found,0);
  assert.equal(optical.strategies.inverse.found,720);
  assert.deepEqual(optical.strategies.inverse,optical.strategies.shortcut);
  assert.equal(optical.unshared.status,'budget');
  assert.equal(optical.unshared.complete,8);
});
