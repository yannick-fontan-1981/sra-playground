import assert from 'node:assert/strict';
import test from 'node:test';
import {rivals, selectionQuestion, chooseInterpretation} from '../../../src/gsa/knowledge/atlas/role-experiment.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';

const marked=(a,b)=>({source:[3,7],center:a,rim:b,lines:[[a,a],[b,b]]});
const cells=[{tip:1},marked(8,4),marked(24,63),marked(63,24),{...marked(9,2),lines:[[2,2],[2,9]]}];
const model={state:{turn:0,agents:[0,1],crates:[],mirrors:[],bridges:[],threats:[]},g:{tones:[3,8]}};
const domain=(...choices)=>choices.map((i,k)=>({i:k,sites:[i],receivers:[],from:false}));
const view=compileAtlas();
const plan={intent:'expose',path:[1,1],conditions:[0,1]};
const capacity=()=>({probes:2,tests:5,edges:6});
function challenge(ledger,patch={}){
  return selectionQuestion(model,cells,domain(2,3),{missing:[8]},patch.plan??plan,
    patch.menu??[1,6],patch.left??5,ledger,patch.tried??new Set(),patch.budget??capacity(),32);
}

test('A mark is reconsidered by matching colour partitions, with controls preserved',()=>{
  const cases=domain(2,3,4);
  const a=account(view);
  assert.deepEqual(rivals(model,cells,cases,a,new Set()).map(t=>t.site),[2,3]);
  assert.deepEqual(rivals(model,cells,cases,a,new Set([2])).map(t=>t.site),[3]);
  assert.equal(rivals(model,cells,[{...cases[0],receivers:[1]}],a,new Set()).length,0);
  assert.equal(rivals(model,cells,[{...cases[0],from:true}],a,new Set()).length,0);
  assert.equal(rivals({...model,state:{...model.state,crates:[2]}},cells,[cases[0]],a,new Set()).length,0);
  assert.equal(rivals(model,[{},...cells.slice(1)],cases,a,new Set()).length,0);
  assert.equal(rivals(model,cells,cases,account(view,{withdraw:['reasoning.analogy.agreement']}),new Set()).length,0);
});

test('An informative selection spends a probe, reserves the next move and never replaces a completion',()=>{
  const budget=capacity(), a=account(view);
  const question=challenge(a,{budget});
  assert.deepEqual(question,challenge(directAccount({limit:32})));
  assert.deepEqual(question.options,[0,2,3]);
  assert.deepEqual(question.readings,[0,2,0]);
  assert.deepEqual(budget,{probes:1,tests:3,edges:4});
  assert.equal(a.cost.branches,2);
  for (const patch of [{left:1},{menu:[1]},{tried:new Set([2,3])},{plan:{...plan,intent:'complete'}},
    {budget:{...capacity(),edges:1}},{plan:{...plan,conditions:[9]}}])
    assert(!challenge(account(view),patch));
  assert(!challenge(account(view,{withdraw:['mobilization.inquiry.worst']})));
});

test('One signal discriminates one membership without deciding unrelated memberships',()=>{
  const q=challenge(account(view));
  assert.deepEqual(chooseInterpretation(q,2,account(view)),{active:2,left:1,excluded:[0,3]});
  assert.deepEqual(chooseInterpretation(q,0,account(view)),{active:0,left:2,excluded:[2]});
  for(const x of [undefined,3,72])assert(!chooseInterpretation(q,x,account(view)));
  assert(!chooseInterpretation(q,2,account(view,{withdraw:['reasoning.revision.disprove']})));
});

test('A transfer confirms the selected subject and leaves the membership of its match undecided',async()=>{
  const {alternativesFor,bindings}=await import('../../../src/gsa/knowledge/atlas/role-experiment.mjs');
  const first=alternativesFor([{site:2,condition:0,similar:1}],{missing:[9]},plan);
  assert.deepEqual(first.options,[0,1,2,3]);
  const q=account(view);
  assert(!bindings(model,cells,first,q,new Set(),capacity(),32));
  const candidate=bindings(model,cells,first,q,new Set(),{...capacity(),tests:8},32);
  assert.deepEqual(candidate.readings,[0,2,0,2]);
  const found=chooseInterpretation(candidate,2,q);
  assert.equal(found.left,2);
  const current={...first,options:first.options.filter(k=>!found.excluded.includes(k))};
  const m={...model,state:{...model.state,turn:2,agents:[0,1,2]}};
  const second=bindings(m,cells,current,q,new Set([2]),capacity(),32);
  assert.equal(second.site,1);
  assert.deepEqual(second.readings,[2,1]);
  assert.deepEqual(chooseInterpretation(second,2,q).excluded,[3]);
  assert.deepEqual(chooseInterpretation(second,1,q).excluded,[1]);
  assert(!bindings(m,cells,current,q,new Set([1,2]),capacity(),32));
  assert(!bindings(m,cells,current,q,new Set([2]),capacity(),q.cost.branches+1));
});
