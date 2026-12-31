import {test} from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {restrictAtlas,compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {compareColumns,attachComparison,contradictions} from '../../../src/gsa/knowledge/atlas/pair-composition.mjs';
import {signatures} from '../../../src/gsa/knowledge/atlas/pair-signatures.mjs';
import {discover} from '../../../scripts/unified/discover-pairs.mjs';

const singles=['world.histories.equality','reasoning.experiment.substitution','mobilization.relevance.ambiguity'];
const left=['world.concurrency.serial','mobilization.protection.overlap'];
const right=['mobilization.relevance.partition','reasoning.projection.actionTree'];
const join=['world.concurrency.handshake','reasoning.deduction.equality'];
const generated=left.flatMap(a=>right.flatMap(b=>join.map(c=>[a,b,c])));
const choices=[...singles.map(s=>[s]),...generated];
const metered=()=>({budget:{tests:5000},limit:32});
function direct(eq,ne){
  const pairs=[],n=(eq[0]??ne[0]).length;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)
    if(eq.every(c=>c[i]===c[j])&&ne.every(c=>c[i]!==c[j]))pairs.push([i,j]);
  return pairs;
}
test('Offline discovery is reproducible without any opening or withdrawal',()=>{
  assert.deepEqual(discover(),signatures);
  assert.equal(signatures.pairs.length,10);
  assert.equal(signatures.joins.length,2);
});
test('Every single method and every three-part method agrees on held-out labellings',()=>{
  for(const keys of choices){
    const library=restrictAtlas(keys);
    for(let k=0;k<68;k++){
      const n=6+(k*23)%27;
      const make=f=>Array.from({length:n},(_,j)=>f(j));
      const eq=[make(i=>Math.floor(i/3)-210)];
      for(let r=0;r<k%4;r++)eq.push(make(i=>(i*r+k)%2));
      const ne=[make(i=>i%3===0?-1:Number.MAX_SAFE_INTEGER-i%5)];
      const q=account(library);
      const result=compareColumns(q,eq,ne,metered());
      assert.equal(result.status,'found');
      assert.deepEqual(result.pairs,direct(eq,ne));
      assert.deepEqual(q.records.flatMap(x=>x.used),keys);
      assert.equal(q.cost.branches,keys.length);
    }
  }
});
test('All partitions of two binary columns on four rows, including empty and complete answers',()=>{
  for(const keys of [generated[0],generated.at(-1)]){
    const library=restrictAtlas(keys);
    for(let b=0;b<256;b++){
      const col=d=>Array.from({length:4},(_,i)=>(b>>(i+d))&1);
      const eq=[col(0)],ne=[col(4)];
      const r=compareColumns(account(library),eq,ne,metered());
      assert.deepEqual(r.pairs,direct(eq,ne));
    }
  }
});
test('A second disagreement is conjunctive, an unknown binding never becomes an empty answer',()=>{
  const eq=[[0,0,0,1]],ne=[[1,2,3,4],[0,1,1,2]];
  const library=restrictAtlas(generated[0]);
  const r=compareColumns(account(library),eq,ne,metered());
  assert.deepEqual(r.pairs,[[0,1],[0,2]]);
  const all=compileAtlas();
  for(const [a,b] of [[[],[]],[[Array(4)],ne],[eq,[[1]]],[eq,[Array(4).fill(null)]],[[Array(33).fill(1)],[]]])
    assert.equal(compareColumns(account(all),a,b,metered()).status,'outside');
  assert.equal(compareColumns(account(library),eq,ne,metered(),{flatRelations:true}).status,'missing');
  assert.equal(compareColumns(account(library,{withdraw:[left[0]]}),eq,ne,metered()).status,'missing');
  const q=account(all,{withdraw:singles});
  assert.deepEqual(compareColumns(q,eq,ne,metered()).pairs,[[0,1],[0,2]]);
  assert.deepEqual(q.records.flatMap(r=>r.used),generated[0]);
});
test('No partial yes on exhaustion before execution or during multi-block revision',()=>{
  const library=restrictAtlas(generated[0]),q=account(library);
  const low={budget:{tests:1},limit:32};
  assert.equal(compareColumns(q,[[1,1]],[[1,2]],low).status,'budget');
  assert.equal(q.cost.branches,0);
  const short={...metered(),limit:2};
  assert.equal(compareColumns(q,[[1,1]],[[1,2]],short).status,'budget');
  assert.equal(q.cost.branches,0);
  attachComparison(q,{relateReadings:true},metered().budget,()=>3);
  const actual=Array(33).fill(1),seen=actual.map((_,i)=>i);
  assert.deepEqual(contradictions(q,[actual],actual,seen,'measure'),{status:'budget'});
  assert.equal(q.cost.branches,3);
});
test('Revision inspects measured columns only, in increasing order, across chunks',()=>{
  const actual=Array.from({length:34},(_,i)=>i%2);
  const rows=[actual.slice(),actual.slice(),actual.slice(),actual.slice()];
  rows[0][1]=rows[1][1]=rows[3][1]=17;
  rows[1][21]=rows[1][32]=19;
  rows[2][33]=0;
  rows[3][4]=20;
  const seen=actual.map((_,i)=>i).filter(i=>i!==1).reverse().concat([33,2]);
  for(const keys of choices){
    const q=account(restrictAtlas(keys));
    attachComparison(q,{relateReadings:true},metered().budget,()=>32);
    assert.deepEqual(contradictions(q,rows,actual,seen,'measure'),{status:'found',value:[-1,21,33,4]});
    assert.deepEqual(contradictions(q,rows,actual,[],'measure'),{status:'found',value:[-1,-1,-1,-1]});
    assert.equal(contradictions(q,rows,actual,[34],'measure').status,'outside');
  }
});
