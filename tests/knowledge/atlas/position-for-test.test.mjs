import assert from 'node:assert/strict';
import {test} from 'node:test';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {initialEffort,retainedLaws,positionForTest} from '../../../src/gsa/knowledge/atlas/projects.mjs';
const book=compileAtlas();

function fixture(){
  const w=7,h=7,count=w*h;
  const g={w,h,count,water:Array.from({length:count},(_,i)=>![13,22,24,38,45].includes(i)),
    wall:[],barrier:[],conditions:[{plates:[45],op:'all',linked:[]}],
    sites:[5,9],reflectors:[{directions:[3,2]}]};
  g.step=[[0,0],[0,-1],[0,1],[-1,0],[1,0]].map(([x,y])=>
    Array.from({length:count},(_,i)=>{
      const u=i%w+x,v=Math.floor(i/w)+y;
      return u>=0&&u<w&&v>=0&&v<h?u+w*v:-1;
    }));
  const state={agents:[13,22],turn:0,crates:[],mirrors:[24],threats:[],bridges:[]};
  const candidates=[[{},{}],[{},{}]];
  const m={g,state,candidates,live:candidates.map(t=>t.slice())};
  const subject={i:0,sites:[45],receivers:[],from:false};
  const probe=(options={},q=account(book),budget=initialEffort(),menu=[5,6],avoid=new Set())=>
    positionForTest(m,[subject],9,menu,avoid,budget,q,32,options);
  return {g,state,m,probe,subject};
}
test('Distinguish arriving, controlling a participant and successfully taking a measurement',()=>{
  const {probe,m}=fixture(),before=structuredClone(m.state);
  const budget=initialEffort();
  const a=probe({},account(book),budget),d=probe({},directAccount({limit:32}));
  assert.deepEqual(a,d);
  assert.deepEqual(m.state,before);
  assert.equal(a.intent,'stage');
  assert.equal(a.uncertain,false);
  assert.equal(a.readout,undefined);
  assert.equal(a.path.length,2);
  assert.deepEqual(a.path.slice().sort(),[-2,5]);
  const {change,work}=a.phases.enableMeasurement;
  assert.deepEqual(change[0].points,[45]);
  assert.deepEqual(change[0].after,[13,38]);
  assert.equal(change[0].turn,1);
  assert.equal(budget.walks,7);
  assert.equal(budget.investigations,3);
  assert.equal(initialEffort().search-budget.search,work.expanded);
  assert.equal(initialEffort().edges-budget.edges,work.steps);
  assert.deepEqual(probe({unattended:true}).path,[5]);
  assert.equal(probe({requireExact:true}),undefined);
  assert.equal(probe({},account(book),initialEffort(),[5]),undefined);
  assert.equal(probe({},account(book),initialEffort(),[5,6],new Set([5,-2])),undefined);
});
test('No speculative approach to a linked, occupied or unreachable region',()=>{
  const {g,subject,probe,m}=fixture();
  assert.equal(probe({},account(book,{withdraw:['world.network.component']})),undefined);
  for(const k of ['walks','edges','search','investigations','tests'])
    assert.equal(probe({},account(book),{...initialEffort(),[k]:0}),undefined);
  subject.receivers=[3];
  assert.equal(probe(),undefined);
  subject.receivers=[];
  g.water[38]=true;
  assert.equal(probe(),undefined);
  g.water[38]=false;
  m.state.agents[1]=38;
  assert.equal(probe(),undefined);
});
test('A discovered side effect can preserve a law assignment but never the route',()=>{
  const {m}=fixture();
  const prior={model:m,role:'agents',places:[5,9],laws:[m.live[0][0],m.live[1][1]]};
  const goal={role:'agents',sites:[9,5]};
  const reading={status:'consistent',learned:true,invalid:['crates'],newLinks:[{receiver:2,condition:0}]};
  const apply=(q={},g={},p={})=>retainedLaws(m,{...prior,...p},{...goal,...g},{...reading,...q});
  assert.deepEqual(apply().proof.assignment,[0,1]);
  assert.equal(apply().path,undefined);
  assert.equal(apply({}, {sites:[9,8]}),undefined);
  assert.equal(apply({}, {role:'crates'}),undefined);
  assert.equal(apply({}, {},{model:{...m}}),undefined);
  for(const q of [{learned:false},{explained:true},{scope:true},{revised:true},{status:'reference'},
    {status:'unexplained'}])assert.equal(apply(q),undefined);
  m.live[1].pop();
  assert.equal(apply(),undefined);
});
