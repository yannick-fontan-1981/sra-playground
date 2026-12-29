import test from 'node:test';
import assert from 'node:assert/strict';
import {family,specialize,reassign,contrastPlans,experiment} from '../../src/gsa/factors/plan-contrast.mjs';
import {verify} from '../../src/gsa/factors/inquiry-methods.mjs';

const parent=family(['actor','C16','follows','traveller','movement'],{a:0,b:1,c:2,cost:3});
const alias=x=>({plan:x[0],reply:x.slice(1)});
const cases=(rows,options=rows[0].slice(1).map((_,input)=>({input})))=>
  contrastPlans({children:rows.map(alias),choices:options,recommend:t=>t.plan,forecast:(t,i)=>t.reply[i]});
test('changing the uncertain relation preserves independent beliefs and the unedited ancestor',()=>{
  const child=specialize(parent,{a:1,b:0,c:2});
  assert.deepEqual(child.delta,{a:1,b:0});
  assert.equal(child.parent,parent);assert.equal(child.bindings.cost,3);
  assert.throws(()=>{child.bindings.a=0});
  assert.equal(parent.bindings.a,0);
  assert.throws(()=>specialize(parent,{target:3}));
  assert.throws(()=>specialize(parent,{b:null}));
  assert.throws(()=>family(['actor','C21','follows','traveller','movement'],{}));
  assert.throws(()=>family(['actor','C16'],{}));
});
test('reallocation preserves the conjunction and explicitly refuses to decide on a truncated search',()=>{
  const t=reassign(parent,['a','b','c'],[0,1,2]);
  assert.equal(t.children.length,6);assert.deepEqual(t.children[0].delta,{});
  assert(t.children.every(t=>new Set([t.bindings.a,t.bindings.b,t.bindings.c]).size===3));
  assert.deepEqual(reassign(parent,['a','b','c'],[0,1,2],{limit:3}),{truncated:true,children:[]});
  assert.equal(reassign(parent,['a','b'],[1,2,3],{permits:(k,d)=>k!=='b'||d===2}).children.length,2);
  assert.throws(()=>reassign(parent,['a','a'],[1,2]));
  assert.throws(()=>reassign(parent,['a','b'],[1,1]));
});
test('retraction recomputes only the situated contrast, retains objections and separates censored evidence',()=>{
  const children=reassign(parent,['a','b','c'],[0,1,2]).children;
  const options={children,choices:['a','b','c'].map(input=>({input})),
    recommend:t=>['a','b','c'].find(k=>t.bindings[k]===0),forecast:(t,k)=>t.bindings[k]};
  const log=[{input:'b',observed:0},{input:'c',observed:null}];
  const x=contrastPlans({...options,record:log});
  assert(x.unanimous);assert.equal(x.agreed,'b');assert.equal(x.worlds.length,2);
  assert.equal(x.rejected.length,4);assert(x.rejected.every(t=>t.against[0]===0));
  assert(x.worlds.every(t=>t.members[0].positive[0]===0&&t.members[0].absent[0]===1));
  assert.equal(experiment(x),undefined);
  const dispute=contrastPlans({...options,record:[...log,{input:'b',observed:2}]});
  assert(!dispute.unanimous);assert.equal(dispute.worlds.length,0);
  assert.equal(contrastPlans(options).worlds.length,6);
});
test('identical futures share a single weight and keep every derivation, even with several parents',()=>{
  const a=[0,1,2,2],b=[1,1,2,2],c=[1,2,1,2];
  const small=cases([a,b,c]),big=cases([a,b,c,...Array(64).fill(a)]);
  assert.equal(big.worlds.length,3);assert.equal(big.worlds[0].members.length,65);
  assert.equal(big.unanimous,false);
  assert.deepEqual(experiment(small),experiment(big));
  assert.equal(experiment(cases([a,b])),undefined);
});
test('prefer the contrast deciding the plan over one identifying many witnesses to the same plan',()=>{
  const s=cases([[0,0,1],[0,1,1],[0,2,1],[1,0,2]]);
  const a=experiment(s);
  assert.equal(a.index,1);assert.equal(a.separated,3);assert.equal(a.total,3);assert.equal(a.worst,0);
  assert.equal(experiment(cases([[0,0],[0,1]])),undefined);
  assert.equal(experiment(cases([[undefined,0],[1,1]])),undefined);
});
test('an identical first gesture may require a visible continuation, priced recovery and a safe reserve',()=>{
  const rows=[[1,'ready','open',2],[2,'ready','closed',3]];
  const s=cases(rows,[{input:0},{input:1,cost:2,restore:1},{input:2,cost:1,risk:6}]);
  assert.equal(experiment(s,{remaining:6,reserve:3}).index,1);
  assert.equal(experiment(s,{remaining:5,reserve:3}).index,2);
  s.choices[2].available=false;
  assert(!experiment(s,{remaining:5,reserve:3}));
  assert.throws(()=>experiment(s,{reserve:-1}));
  assert.equal(experiment(cases([[1,'ready',null],[2,'ready','open']])),undefined);
});
test('counting distinct decision pairs agrees with a separate quadratic calculation under missing values',()=>{
  let seed=185;
  const draw=n=>(seed=seed*48271%2147483647)%n;
  for(let trial=0;trial<360;trial++){
    const n=2+draw(25);
    const rows=Array.from({length:n},()=>[draw(4),...Array.from({length:6},()=>draw(5)||null)]);
    const s=cases(rows),q=experiment(s);
    const scores=s.choices.map((_,k)=>{
      let split=0;
      for(const [i,x]of s.worlds.entries())for(const y of s.worlds.slice(i+1))
        if(x.plan!==y.plan&&verify({predicted:x.replies[k],observed:y.replies[k]})===false)split++;
      return split;
    });
    assert.equal(q?.separated??0,Math.max(...scores));
    if(q)assert.equal(scores[q.index],q.separated);
  }
});
