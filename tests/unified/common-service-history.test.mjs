import test from 'node:test';
import assert from 'node:assert/strict';
import {induction,parent,restriction} from '../../src/gsa/knowledge/common/service-history.mjs';
import {applies,buildLineage} from '../../src/gsa/knowledge/common/lineage.mjs';
import {access} from '../../src/gsa/knowledge/common/access-effects.mjs';
import {passageUse} from '../../src/gsa/knowledge/common/access-checks.mjs';

test('a practiced order requires lost work and both kinds of witnessed use',()=>{
  const sample={motion:1,completed:true,passage:[4,8],conversion:[1,2,3],lost:20};
  for(const change of [{motion:2},{completed:false},{passage:null},{conversion:null},{lost:0}])
    assert.equal(restriction({...sample,...change}),undefined);
  const guess=restriction({...sample,lost:0},true);
  assert(guess.scope.assumed.includes('early-analogy'));
  const rule=restriction(sample);
  assert.equal(rule.status,'tested');
  const values={need:{simultaneous:true},role:{appearance:true,direction:1,translation:true},
    contrast:{measured:true,disputed:false}};
  const q={effect:parent.effect,roles:Object.values(parent.roles),values};
  const graph=buildLineage([parent,rule]);
  assert(graph.request(q,{admit:true}).offers.some(t=>t.effect===rule.effect));
  for(const [role,change] of [['contrast',{disputed:true}],['role',{direction:-1}],
    ['role',{appearance:false}],['need',{simultaneous:false}]]){
    const v={...values,[role]:{...values[role],...change}};
    assert.notEqual(applies(rule,v).status,'true');
    assert(!graph.request({...q,values:v},{admit:true}).offers.some(t=>t.effect===rule.effect));
  }
});

const state=(actor,cargo,bridges=[2])=>({agents:[actor],crates:cargo,bridges,mirrors:[],threats:[]});
const tile=i=>[4,6,7,1,6,9,1,1,1,1,1,3][i];
function scene(){
  const m={stride:2,cells:Array.from({length:12},(_,i)=>{
    const p=[i%6,Math.floor(i/6)],n=tile(i);
    return {code:[n,n].join('.')+'/'+[n,n].join('.'),p,x:p[0]*2,y:p[1]*2};
  })};
  const g={m,water:{2:true},gates:[{i:11}],conditions:[{plates:[5],op:'all',linked:[{i:11}]}]};
  return {m:{g},report:{state:state(0,[1,4],[]),laws:[[{translation:true,axial:true,from:[1],to:[2]}]]}};
}
function image(s){
  const rows=Array.from({length:4},()=>[]);
  for(let i=0;i<12;i++){
    const color=s.agents.includes(i)?4:s.crates.includes(i)?6:i===11?
      (s.agents.includes(5)||s.crates.includes(5)?2:3):s.bridges.includes(i)?8:[0,1,4].includes(i)?1:tile(i);
    for(let j=0;j<2;j++)rows[2*Math.floor(i/6)+j].push(color,color);
  }
  return rows;
}
function rows(sequence){
  return sequence.slice(1).map((b,j)=>({before:image(sequence[j]),after:image(b),a:sequence[j],b}));
}
test('an earlier activation by the mobile can coexist with sustained use by a load',()=>{
  const history=rows([...[10,4,5,4,10,9,8,2].map(i=>state(i,[3])),
    state(3,[4]),state(4,[5]),state(10,[5]),state(11,[5])]);
  const g=scene().m.g;
  for(const read of [access,passageUse]){
    assert.equal(read(g,history,[5],11),undefined);
    assert.equal(read(g,history.slice(0,-1),[5],11,true),undefined);
    assert.deepEqual(read(g,history,[5],11,true),
      {before:'3.3/3.3',after:'2.2/2.2',changed:9,entered:11});
  }
});
const cost={available:32,assess:()=>true};
function episode(settings={},off=false){
  const memory=induction(settings),x=scene();
  memory.begin(x,cost);
  assert.equal(memory.preferred(),false);
  const samples=rows([x.report.state,state(1,[4]),state(2,[4]),state(3,[4]),state(4,[5]),
    state(10,[5]),state(11,[5])]);
  const stage={cut:'budget',expanded:15,approach:{found:true}};
  const plan={project:{steps:Array(7)},attempts:[{services:{length:7,stages:[stage]}}]};
  for(let i=0;i<=samples.length;i++){
    memory.choice(i?{project:{revalidated:true}}:plan);
    memory.commit(!(off&&i===samples.length));
    if(i===samples.length){memory.feedback({credit:true});break}
    const {before,after,a,b}=samples[i];
    memory.observe(x,{rows:before},{rows:after},{view:{from:a}},
      {status:'confirmed',actual:b,supports:i?[]:[{site:2}]},cost);
    memory.feedback({outcome:'confirmed',continued:true});
  }
  const receipt=memory.receipt().conclusion;
  memory.boundary();
  memory.begin(scene(),cost);
  return {memory,receipt};
}
test('read a past receipt in a later opening, suspend after a failed preferred approach',()=>{
  for(const settings of [{},{direct:true},{flatStudy:true}]){
    const {memory,receipt}=episode(settings);
    assert.deepEqual(receipt.conversion,[1,2,3]);
    assert.deepEqual(receipt.passage,[4,6]);
    assert.equal(receipt.learned,true);
    assert.equal(memory.preferred(),true);
    memory.choice({project:{steps:[1]},attempts:[{services:{length:1,stages:[{priority:'decomposed',recovered:true}]}}]});
    memory.feedback({credit:true});
    assert.equal(memory.receipt().conclusion.suspended,true);
    memory.boundary();
    memory.begin(scene(),cost);
    assert.equal(memory.preferred(),false);
  }
});
test('observation alone, unmeasured terminal step, missing premises and fresh learners do not reorder',()=>{
  for(const policy of [{ignorePayment:true},{ignorePassage:true},{forgetStudy:true},{observeOrder:true}])
    assert.equal(episode(policy).memory.preferred(),false);
  assert.equal(episode({},true).memory.preferred(),false);
  const a=induction();
  a.begin(scene(),cost);
  assert.equal(a.preferred(),false);
});
