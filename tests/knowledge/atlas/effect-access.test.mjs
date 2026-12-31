import test from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {composeObligations,remainingEffects} from '../../../src/gsa/knowledge/atlas/causal-order.mjs';
import {accessible,locate,requirements,frontierFor,realizeTransfer} from '../../../src/gsa/knowledge/atlas/effect-access.mjs';

const atlas=compileAtlas();
function puzzle(){
  const w=7,h=7,count=w*h,each=f=>Array.from({length:count},(_,i)=>f(i));
  const step=[null,...[-w,w,-1,1].map(d=>each(i=>{
    const j=i+d;
    return j>=0&&j<count&&Math.abs(i%w-j%w)<=1?j:-1;
  }))];
  const g={count,w,h,step,wall:each(i=>+![14,15,16,17,18,19,23,30,37].includes(i)),
    water:each(i=>+[17,18,23].includes(i)),barrier:each(()=>0),
    sites:[19],reflectors:[{directions:[4,2]}]};
  return {g,state:{agents:[15],turn:0,mirrors:[16],crates:[14],bridges:[]}};
}
const goal={role:'agents',missing:[19]};
const resource=()=>({walks:3,search:60,edges:160,tests:10});
const key={j:0,target:19,pivot:16,source:37,need:[23],stock:1};

test('Regress through a projected effect only when walking lacks supplies',()=>{
  const m=puzzle(),before=structuredClone(m),budget=resource();
  assert.deepEqual(locate(m,goal,[1,3,5],budget),[key]);
  assert.ok(budget.tests<10);
  assert.deepEqual(m,before);
  assert.equal(accessible(m.g,m.state).home[37],0);
  m.state.bridges=[23];
  assert.equal(accessible(m.g,m.state).home[37],1);
  assert.deepEqual(locate(m,goal,[5],budget),[{...key,need:[]}]);
  m.state.bridges=[17];
  assert.deepEqual(locate(m,goal,[5],budget),[]);
  m.state.bridges=[17,18];
  assert.equal(locate(m,goal,[5],budget),undefined);
});

test('No invented source across a wall, missing means, or unoffered control',()=>{
  const m=puzzle();
  assert.ok(!locate(m,goal,[1,2,3,4],resource()));
  assert.ok(!locate(m,{...goal,role:'cargo'},[5],resource()));
  m.g.wall[23]=1;
  assert.deepEqual(locate(m,goal,[5],resource()),[]);
  m.g.wall[23]=0;
  m.state.crates=[];
  assert.deepEqual(locate(m,goal,[5],resource()),[]);
  m.state.crates=[14,15];
  assert.deepEqual(locate(m,goal,[5],resource()),[]);
});

test('An open gate must not be manufactured into evidence of scarcity',()=>{
  const m=puzzle();
  m.g.water.fill(0);
  m.g.barrier[17]=1;
  assert.equal(accessible(m.g,m.state).home[19],1);
  assert.equal(locate(m,goal,[5],resource()),undefined);
});

test('A present subject can discharge one delivery. A second needs a fresh arrival',()=>{
  const {g,state:s}=puzzle();
  g.sites.push(18);
  s.agents.push(14);
  s.mirrors=[15];
  const spec=requirements(g,s,key);
  const plan=q=>composeObligations(q,spec.initial,spec.operators,spec.goal);
  const outline=plan(account(atlas));
  assert.deepEqual(outline,plan(directAccount({limit:32})));
  const at=t=>frontierFor(g,{...s,...t},key,spec,outline);
  const names=a=>a.map(p=>p.name);
  assert.deepEqual(names(at({}).ready).sort(),['connect','direct']);
  const linked={bridges:[23],mirrors:[16]};
  assert.deepEqual(names(at(linked).pending),['arrive','cover','arrive','cover']);
  assert.deepEqual(names(at({...linked,agents:[37,15]}).pending),['cover','arrive','cover']);
  assert.deepEqual(names(at({...linked,agents:[19,15]}).pending),['arrive','cover']);
  assert.deepEqual(names(at({...linked,agents:[19,37]}).pending),['cover']);
  assert.deepEqual(names(at({agents:[19,18]}).pending),[]);
  assert.deepEqual(names(at({agents:[15,18]}).ready).sort(),['connect','direct']);
});

test('Consumption and persistent facts are separated in a domain without geometry',()=>{
  const operators=[
    {name:'request',needs:[],takes:[],gives:['token']},
    {name:'stamp',needs:['token','power'],takes:['token'],gives:['signed']},
    {name:'seal',needs:['token','power','signed'],takes:['token'],gives:['closed']}
  ];
  const spec={operators,initial:['power'],goal:['closed']};
  const outline=composeObligations(account(atlas),spec.initial,operators,spec.goal);
  const pending=(...facts)=>remainingEffects(new Set(['power',...facts]),spec,outline).pending.map(x=>x.name);
  assert.deepEqual(pending(),['request','stamp','request','seal']);
  assert.deepEqual(pending('token'),['stamp','request','seal']);
  assert.deepEqual(pending('signed'),['request','seal']);
  assert.deepEqual(pending('closed'),[]);
});

test('Never call a search without steps, edge credit, or tests',()=>{
  for(const k of ['walks','search','edges','tests']){
    const budget={...resource(),[k]:0};
    const report={};
    assert.equal(realizeTransfer(puzzle(),goal,[],6,[5],null,budget,account(atlas),{},report),undefined);
    assert.equal(budget[k],0);
    assert.ok(!report.work);
  }
});
