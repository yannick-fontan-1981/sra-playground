import test from 'node:test';
import assert from 'node:assert/strict';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {explainFunctions,reasoning,closure,reviewFunction} from '../../../src/gsa/knowledge/atlas/function-relations.mjs';
import {discover} from '../../../src/gsa/knowledge/atlas/function-projects.mjs';
import {providers,binding} from '../../../src/gsa/knowledge/atlas/function-holders.mjs';
import {bindVisits,updateVisits} from '../../../src/gsa/knowledge/atlas/function-duration.mjs';
import {routeTasks,accomplished} from '../../../src/gsa/knowledge/atlas/pledges.mjs';

const book=compileAtlas(),q=()=>account(book),direct=()=>directAccount({limit:32});

function world(n=6,reverse=false){
  const place=(x,y=0)=>y*n+(reverse?n-1-x:x);
  const cells=Array.from({length:n*2},(_,i)=>({p:[i%n,Math.floor(i/n)]}));
  const step=[[0,0],[0,-1],[0,1],[-1,0],[1,0]].map(([a,b])=>cells.map(({p:[x,y]})=>
    x+a<0||x+a>=n||y+b<0||y+b>=2?-1:x+a+(y+b)*n));
  const owners=Array(n*2).fill(-1);
  for(let x=0;x<n;x++)owners[place(x)]=x===2?1:0;
  for(let x=0;x<3;x++)owners[place(x,1)]=1;
  const g={w:n,h:2,cells,step,owners,ties:[{site:place(2,1),receivers:[place(3)]}],
    destinations:[place(n-1),null],cargo:[{sites:[]},{sites:[place(2,1)]}]};
  return {g,state:{turn:0,agents:[place(1),place(0,1)],boxes:[[],[place(1,1)]]},
    rules:{supports:[[{role:'agent',layer:1}],[{role:'agent',layer:0}]]}};
}
test('The library retains 900 identities and cannot take a question from the examiner',()=>{
  assert.equal(book.size,900);
  assert.equal(explainFunctions(book).length,8);
  assert.throws(()=>createLearner({functional:true,question:'substitute'}));
  assert.throws(()=>createLearner({functional:true,silhouettes:true,detach:['receiveGoal']}));
  const x=reasoning(q(),{detach:['shortage']});
  x.infer('imaginary',new Set(),{},'test');
  x.infer('shortage',new Set(),{},'test');
  x.infer('compatible',new Set(),{},'test');
  x.infer('compatible',new Set(['permitted','exclusive']),{'coupling.domains':[[1],[1]]},'test');
  assert.deepEqual(x.events.map(e=>e.status),['absent','unretrieved','unbound','unsuccessful']);
  const a=reasoning(q(),{limit:1});
  a.infer('shortage',new Set(['simultaneous','holders']),{domains:[[0]]},'test');
  assert.equal(a.events[0].status,'declined');
});

test('An independent output or a permutation of declarations cannot select the ordering',()=>{
  const rules=[
    {output:'offered',needs:['empty'],evaluate:()=>1},
    {output:'combined',needs:['base','gain'],evaluate:(a,b)=>a*b},
    {output:'gain',needs:['base'],evaluate:n=>n-1}
  ];
  const a=closure({base:4},rules),b=closure({base:4},rules.toReversed());
  assert.deepEqual(a,b);
  assert.equal(b.values.get('combined'),12);assert.deepEqual(b.unreached,['offered']);
});

test('Two different functions from one observation recover an executable substitute after reflection and extension',()=>{
  for(const n of [5,6,8,11])for(const reflect of [false,true]){
    const m=world(n,reflect),budget=initialEffort();
    const p=discover(m,q(),budget);
    assert.deepEqual(discover(m,direct(),initialEffort()),p);
    assert.equal(p.schedule[0].shortage,1);
    assert.deepEqual(p.schedule[0].requirements.map(r=>r.holder),['agent','cargo']);
    const step=routeTasks(m.g,m.state,p.schedule,[1,2,3,4,6],32,budget,m.rules);
    assert(step);
    const visits=bindVisits(m,p,step,1,0,budget);
    assert.equal(visits.length,2);
    const last=step.program.at(-1).state;
    assert(last.agents.every((_,i)=>accomplished(m.g,last,{i,kind:'finish'},m.rules)));
    assert.equal(discover(m,q(),initialEffort(),{detach:['substitute']}).schedule,undefined);
  }
});

test('One holder is sufficient on a shared site, cargo cannot replace the wrong effect',()=>{
  const m=world();
  m.g.ties[0].site=2;
  const p=discover(m,q(),initialEffort());
  assert.equal(p.report.allocations.length,1);
  const [group]=p.report.allocations;
  assert.equal(group.shortage,0);
  assert.equal(group.requirements.length,1);
  assert.deepEqual(group.requirements[0].provides,[0,1]);
  assert.equal(group.requirements[0].holder,'agent');
  assert.equal(p.report.claims[0].excluded[0].cause,'insufficient');
  const wrong=discover(m,q(),initialEffort(),{detach:['samePlacement']});
  assert.equal(wrong.report.allocations[0].requirements.length,2);
});

test('Moving a support under a passenger is harmful even if it would supply a different contact',()=>{
  const m=world();
  m.state.agents[0]=m.state.agents[1];
  m.state.boxes[1]=[];
  const demands=[{from:1,to:0,mode:'occupant',site:m.g.ties[0].site,via:[3]}];
  const a=reasoning(q());
  const h=providers(m,demands,initialEffort(),a);
  assert.deepEqual(h[0].allowed,[]);
  assert.equal(h[0].excluded[0].cause,'in-use');
  assert.equal(binding(h,a),undefined);
  const b=reasoning(q(),{detach:['protect']});
  assert(binding(providers(m,demands,initialEffort(),b),b));
  const budget=initialEffort();budget.tests=0;
  assert.equal(providers(m,demands,budget,a),undefined);
});

test('A repeated place requires a separate visit before release, even across two identical projections',()=>{
  const visits=[0,2].map((entry,channel)=>({channel,generation:1,actor:0,approach:1,
    entrance:2,outlet:3,entry,until:entry+1,start:0,since:0,from:1,site:2,holder:'agent'}));
  const plan={visits,generation:1},m={};
  const state=x=>({agents:[x,2],boxes:[[],[]]});
  function observe(turn,from,to){
    m.state=state(to);
    return updateVisits(m,plan,turn,{actual:m.state,continued:true},state(from));
  }
  observe(0,1,2);
  assert.equal(visits[1].entered,undefined);
  const first=observe(1,2,3);
  assert.equal(first[0].status,'used');assert.notEqual(first[1].status,'released');
  observe(2,1,2);
  assert.equal(observe(3,2,3)[0].status,'released');
  const expired={...visits[1],entered:true};
  const reading={channel:1,generation:1,actor:0,location:3,date:3};
  for(const patch of [{date:4},{credit:true},{actor:1},{generation:0},{location:undefined}])
    assert.notEqual(reviewFunction(expired,{...reading,...patch}),'released');
});
