import assert from 'node:assert/strict';
import test from 'node:test';
import {rivals, selectionQuestion, chooseInterpretation, transferTrial, reviewTransfer,
  dependencyTest, readDependencies} from '../../../src/gsa/knowledge/atlas/role-experiment.mjs';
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

const trialScene={...model,g:{...model.g,conditions:[],sites:[],gates:[]}};
const trial=(ledger=account(view),allow=true,budget=capacity(),seen=new Set())=>
  transferTrial(trialScene,cells.slice(0,3),-2,{missing:[8]},plan,ledger,seen,budget,32,allow);

test('A planned hand-off provides a measurement before expanding to unassigned signs',()=>{
  const budget=capacity();
  const t=trial(account(view),true,budget);
  assert.deepEqual(t,trial(directAccount({limit:32})));
  assert.deepEqual(t.members.map(x=>x.site),[2,1]);
  assert.deepEqual(budget,{probes:2,tests:1,edges:4});
  assert.equal(t.site,1);
  const measured=state=>reviewTransfer(model,t,{state},account(view));
  const no=measured(model.state),yes=measured({...model.state,turn:1});
  assert.deepEqual(no.next.options,[0,1]);
  assert.equal(no.event.contradicted,true);
  assert.equal(yes.event.contradicted,false);
  assert.equal(yes.next,undefined);
  assert.equal(measured({...model.state,crates:[3]}),undefined);
  assert.equal(measured({...model.state,turn:1,agents:[1,2]}),undefined);
  assert.equal(measured(undefined),undefined);
  assert.equal(trial(account(view),false),undefined);
  assert.equal(trial(account(view),true,capacity(),new Set([1])),undefined);
  assert.equal(trial(account(view),true,{edges:1,tests:30}),undefined);
  assert.equal(trial(account(view,{withdraw:['reasoning.analogy.agreement']})),undefined);
});

test('Receiver readings require independent visibility after a held condition changes',()=>{
  const gate={i:5,key:7,reversed:false,condition:{plates:[3],op:'all'}};
  const m={...model,g:{floor:8,barrier:{5:gate}},rebound:{site:3,targets:[5]}};
  const on={...m.state,crates:[3]};
  const forecast={indices:[0,1],projections:[{state:m.state},{state:on}]};
  const tests=dependencyTest(m,forecast);
  assert.deepEqual(tests[0].options,[{active:0,open:false},{active:1,open:true}]);
  assert.equal(dependencyTest(m,{...forecast,indices:[0]}),undefined);
  const check=(state,cell)=>readDependencies(m,tests,{state,map:{cells:{5:cell}}})[0].status;
  const visible={center:8,corner:7};
  assert.equal(check(on,visible),'consistent');
  assert.equal(check(on,{center:2,corner:7}),'contradicted');
  assert.equal(check(on,{...visible,corner:1}),'unmeasured');
  assert.equal(check(on,undefined),'unmeasured');
  assert.equal(check({...on,agents:[5,1]},visible),'unmeasured');
  assert.equal(check({...on,covered:[5]},visible),'unmeasured');
  assert.equal(check(model.state,{center:2,corner:7}),'unchanged');
});
