import assert from 'node:assert/strict';
import test from 'node:test';
import {allocations,ResourcePool} from '../../src/gsa/factors/material-flow.mjs';
import {allChoices} from '../../src/gsa/factors/balance.mjs';
import {permutations} from '../../src/gsa/factors/programs.mjs';
import {assignments} from '../../src/gsa/factors/bindings.mjs';

test('a reservation can span several units and survive neither an abort nor an exception',()=>{
  const pool=new ResourcePool(['A','A','B',0]);
  const tickets=[{use:['A','B','B']},{use:['A','A','B']},{use:['A']}];
  let n=0;
  for(const t of pool.reservable(tickets,x=>x.use)){
    n++;
    assert.equal(t,tickets[1]);assert.equal(pool.remaining,1);
    assert.deepEqual([...pool.reservable(['A',0,'B'])],[0]);
    t.use.length=0;
    break;
  }
  assert.equal(n,1);assert.equal(pool.remaining,4);
  assert.throws(()=>{for(const k of pool.reservable(['A']))throw Error(k)},/A/);
  assert.equal(pool.available.get('A'),2);
  assert.equal(pool.available.get('B'),1);
  assert.equal(pool.remaining,4);
});
test('a compatible use shares equipment while two simultaneous reservations cannot exceed stock',()=>{
  const stock=['room','room','speaker','vehicle','interpreter'];
  const demand=x=>x.use;
  const onsite={use:['room','speaker']},remote={use:['interpreter']},shared={use:[]};
  const group={use:['room','room','vehicle']},trip={use:['vehicle']},repeat={use:['speaker']};
  const combos=[...allocations([[onsite,remote],[group,trip],[repeat,shared]],stock,{demand})];
  assert.deepEqual(combos,[[onsite,trip,shared],[remote,group,repeat],[remote,group,shared],
    [remote,trip,repeat],[remote,trip,shared]]);
});
test('indistinguishable supply keeps its multiplicity, including a value of zero',()=>{
  assert.deepEqual([...permutations([0,0,1])],[[0,0,1],[0,1,0],[1,0,0]]);
  assert.deepEqual([...allocations([],[])],[[]]);
  assert.deepEqual([...allocations([[0],[0]],[0])],[]);
  assert.deepEqual([...allocations([[0],[0]],[0,0])],[[0,0]]);
  assert.deepEqual([...allocations([[0],[0]],[],{demand:()=>[]})],[[0,0]]);
  assert.deepEqual(assignments([0,1],2,true,3),[]);
  assert.equal(assignments([0,1],2,true,4).length,4);
});
test('prove exhaustion separately from truncation at an answer cap, node cap, or consumer cancellation',()=>{
  for(const [settings,cut,count]of [[{limit:2},false,2],[{nodes:4},true,1],[{limit:0},true,0],[{limit:1},true,1]]){
    const report={};
    const out=[...allocations([[0,1],[0,1]],[0,1],{report,...settings})];
    assert.equal(report.cut,cut);assert.equal(out.length,count);assert.equal(report.emitted,count);
  }
  const report={};
  for(const a of allocations([[1,2]],[1,2],{report}))break;
  assert(report.cut);
});
test('incremental claims and full signed balance propagation agree on 1,024 independent finite problems',()=>{
  let state=684;
  const draw=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(n*state/4294967296)};
  const make=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  for(let i=0;i<1024;i++){
    const quantities=make(1+draw(4),()=>draw(4));
    const stock=quantities.flatMap((n,j)=>Array(n).fill(j));
    const domains=make(1+draw(5),()=>make(1+draw(3),id=>{
      const need=make(draw(4),()=>draw(quantities.length));
      return {id,need,terms:need.map(k=>[k,1])};
    }));
    const expected=allChoices(domains,quantities.map(n=>[0,n]));
    const report={};
    const actual=[...allocations(domains,stock,{demand:t=>t.need,report})];
    const normalized=rows=>rows.map(row=>row.map(t=>t.id).join('/')).sort();
    assert(!report.cut);
    assert.deepEqual(normalized(actual),normalized(expected.choices));
  }
});
