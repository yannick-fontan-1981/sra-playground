import test from 'node:test';
import assert from 'node:assert/strict';
import { regularNetwork } from '../../src/gsa/regular-network.mjs';
import { routeNetwork, region } from '../../src/gsa/network-plan.mjs';
import { Conduits } from '../../src/gsa/conduits.mjs';
import { separate } from '../../src/gsa/separate.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

function field(s=4,colour=x=>x,n=4) {
  const rows=Array.from({length:64},()=>Array(64).fill(colour(1)));
  function stamp(i,j,c,ink,positions){
    for(let a=0;a<s;a++)for(let b=0;b<s;b++)
      rows[7+s*j+a][8+s*i+b]=colour(positions.includes(a*s+b)?ink:c);
  }
  for(const [j,c]of [[0,6],[4,9]]){
    stamp(0,j,c,3,[1,s]);
    stamp(n,j,2,c,[s-1,s*(s-1)]);
    for(let i=1;i<n;i++)stamp(i,j,13,4,[s+1]);
  }
  for(let j=1;j<4;j++)stamp(2,j,13,4,[s+1]);
  return rows;
}
const rotate=rows=>rows[0].map((_,i)=>rows.map(r=>r[i]).reverse());
const board=(rows,ref='before')=>({rows,left:20,o:{observation_ref:ref,available_action_refs:['ACTION6']}});
const agent=()=>new Conduits({knowledge:new Knowledge(),options:{completeMark:true,retainMixtures:true}});

test('find the complementary marks on unfamiliar networks and prove terminal separation',()=>{
  for(const [s,n]of [[3,5],[4,4],[6,6]]){
    const original=field(s,x=>(5*x+3)%16,n);
    for(const rows of [original,rotate(original)]){
      const m=regularNetwork(rows);
      assert.equal(m.s,s);
      const {steps}=routeNetwork(m,new Map(),{all:true,isolate:true,mix:true},20);
      assert.equal(steps.length,2*(n-1));
      const opened=new Set(steps.map(x=>x.p));
      for(const src of m.sources){
        const connected=region(m,opened,src.p);
        const included=m.goals.filter(g=>connected.has(g.p));
        assert.deepEqual(included.map(g=>g.ink),[src.body]);
      }
    }
  }
});

test('a complete matching can generate predicted tests without importing a teacher rule',()=>{
  const knowledge=new Knowledge();
  const lab=new Conduits({knowledge,options:{completeMark:true,teachers:[],abduce:true}});
  const b=board(field(3,n=>(n+4)%16,5));
  const p=lab.propose(b);
  const v=p.induction.intent.inference;
  assert(v.assumptions.length>0);
  assert(v.assumptions.every(q=>q.origin==='inferred'&&q.prior.state==='open'));
  assert.equal(lab.lessons.rules.length,0);
  assert.equal(v.derivation.possible,1);
  assert.equal(v.derivation.classes,2);
  assert.equal(v.derivation.surplus,0);
  assert.equal(v.assignments.length,2);
  assert(!knowledge.beliefs.proofs.size);
});

test('two independent paths may conflict through an unused surface',()=>{
  const m={floor:new Set([65,67,193,195,130]),gates:new Set([66,194])};
  const groups=[[65,67],[193,195]];
  assert.equal(separate(m,groups,3),undefined);
  assert.deepEqual(separate(m,groups,3,100,false).paths,[[66],[194]]);
  m.floor.delete(130);
  assert.deepEqual(separate(m,groups,2).paths,[[66],[194]]);
  assert.equal(separate(m,groups,1),undefined);
});

test('unrelated motion and the wrong result refute an opening, a different author can support it',()=>{
  for(const mode of ['match','wrong','foreign']){
    const lab=agent(),b=board(field()),p=lab.propose(b);
    const {p:gate,expected,others}=p.induction.intent.inference.forecast.expected;
    const {s,cells}=lab.field;
    const rows=structuredClone(b.rows);
    const {x,y}=cells.get(gate);
    for(let i=y;i<y+s;i++)rows[i].fill(mode==='wrong'?10:expected,x,x+s);
    if(mode==='foreign'){
      const a=cells.get(others[0]);
      rows[a.y][a.x]=10;
    }
    const after=board(rows,'after');
    assert.equal(p.test(after),mode==='match');
    const r=lab.observe({trial:{source:'before',action:p.command,author:'observer'},before:b,after});
    assert.equal(r.agrees,mode==='match');
    assert.equal(!!lab.propose(after),mode==='match');
    assert.equal(lab.laws().size,0);
  }
});
