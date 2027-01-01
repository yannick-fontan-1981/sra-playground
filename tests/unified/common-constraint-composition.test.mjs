import test from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {compose} from '../../src/gsa/knowledge/common/constraint-composition.mjs';
import {repetitions,increments} from '../../src/gsa/knowledge/common/repetitions.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/constraint-inquiry.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

const meter=()=>measure(initialEffort(),{direct:true});
const total=xs=>xs.reduce((s,x)=>s+x,0);
function valid(counts,masks,wants,n){
  return wants.every((terms,i)=>terms===null||
    terms.includes(total(counts.map((k,j)=>masks[j].includes(i)?k:0))%n));
}
test('compare every two-contact incidence matrix with direct enumeration over arbitrary cycles',()=>{
  const masks=[[],[0],[1],[0,1]];
  let cases=0;
  for(const n of [2,3,4]){
    const terms=Array.from({length:1<<n},(_,i)=>Array.from({length:n},(_,j)=>j).filter(j=>i&(1<<j)));
    for(const a of masks)for(const b of masks)for(const u of terms)for(const v of terms){
      const cols=[a,b],allowed=[u,v],limit=2*n;
      const cost=meter();
      const r=repetitions(cols,allowed,n,limit,cost);
      let best=Infinity;
      for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(valid([i,j],cols,allowed,n))best=Math.min(best,i+j);
      assert.equal(r.complete,true);
      assert.equal(r.counts?total(r.counts):Infinity,best);
      if(r.counts)assert(valid(r.counts,cols,allowed,n));
      assert(cost.report().branches<=32);
      cases++;
    }
  }
  assert.equal(cases,5376);
});
test('unknowns, irreconcilable effects and lack of budget are distinct',()=>{
  assert.deepEqual(increments([3,4,5],[[4],[3,5],null],[3,4,5],-1),[[2],[1,2],null]);
  assert.deepEqual(repetitions([[0,1],[1]],[[1],null],2,1,meter()).counts,[1,0]);
  assert.equal(repetitions([[0,1],[1]],[[1],[0]],2,1,meter()).counts,undefined);
  const low=measure({...initialEffort(),walks:0});
  assert.equal(repetitions([[0]],[[1]],2,1,low).cut,'incidence-limit');
  const c=meter();c.assess(29);
  const unknown=repetitions([[0,1],[0,1]],[[1],[1]],2,3,c);
  assert(!unknown.complete);
  assert.equal(unknown.cut,'free-coefficient');
  assert.throws(()=>repetitions([[0,0]],[[1]],2,5,meter()));
  assert.throws(()=>repetitions([[2]],[[0]],4,5,meter()));
});
const relation=()=>({relation:'constraint',places:[[0,0],[1,0],[2,0]],values:[2,2,2],vocabulary:[2,3],
  permitted:[[3],[2],[2]],footprints:[[[0],[0,1,2],[1,2]],[[1]],[[2]]],orders:[1]});
const input={menu:[6],remaining:4,frame:[[2,2,2]]};
function requests(raw){
  const t=agenda(input,[raw]);
  return t.requests.map(r=>resolve(t.book,r));
}
test('only the unsatisfied membership makes a goal, preserved sites must also be satisfied at the end',()=>{
  const x=relation();
  const rs=requests(x);
  assert.deepEqual(rs[0].condition.condition,[0]);
  assert.deepEqual(rs[0].measure.unknown,[0]);
  const options={...input,cost:meter()};
  const t=compose(rs,options);
  assert.equal(t.offers.length,2);
  assert.deepEqual(t.offers[0].basis[0].projected,[3,2,2]);
  assert.deepEqual(t.offers[0].basis[0].disagreements,[2,1,0]);
  assert.equal(compose(rs,{...options,cost:meter()},{descent:true}).offers.length,0);
  x.values=[3,2,2];
  assert.equal(requests(x).length,0);
});
test('the same residual steps must pass the current effects before re-use',()=>{
  const x=relation(),r=requests(x);
  const prev=compose(r,{...input,cost:meter()}).offers[0];
  const continued={...input,previous:{steps:prev.steps},cost:meter()};
  assert(compose(r,continued).offers[0].revalidated);
  assert.equal(continued.cost.budget.walks,initialEffort().walks);
  x.footprints[0]=[[0]];
  const fresh=compose(requests(x),{...continued,cost:meter()});
  assert(!fresh.offers[0].revalidated);
  assert.equal(fresh.offers[0].steps.length,1);
});
test('unordered effects and acceptable values carry no nomination or hidden name',()=>{
  const x=relation(),rev=structuredClone(x);
  rev.footprints[0].reverse();rev.footprints[0][1].reverse();
  assert.deepEqual(packet([x]),packet([rev,x]));
  for(const k of ['code','task','order','first','steps','score','donor'])
    assert.throws(()=>packet([{...x,[k]:1}]));
  assert.throws(()=>packet([{...x,permitted:[[],[2],[2]]}]));
  assert.throws(()=>packet([{...x,orders:[0]}]));
  assert.throws(()=>packet([{...x,footprints:[[[3]],[[0]],[[1]]]}]));
  assert.throws(()=>createInquiry({reference:{method:'inferred'}}));
  assert.throws(()=>createInquiry({reference:{absolute:true,relative:true}}));
});
test('the detached route keeps measurements only and excludes the historical planner',async()=>{
  const {receipt,createCommon}=await detached('constraint-inquiry');
  assert.deepEqual(receipt['gsa/factors/insets.mjs'].parts,[[9,12],[19,78],[146,168]]);
  assert.deepEqual(receipt['gsa/factors/symbols.mjs'].parts,[[5,21]]);
  for(const f of ['interventions','scope-study','inventory','agent','response-patterns'])
    assert(!receipt['gsa/factors/'+f+'.mjs'],f);
  assert.equal(typeof createCommon().consider,'function');
});
