import {test} from 'node:test';
import assert from 'node:assert/strict';
import {openings} from '../../scripts/unified/relational/anticipation-openings.mjs';
import {shape,repertoire} from '../../scripts/unified/relational/contract-sampling.mjs';
import {room as t0,before} from '../../scripts/unified/relational/contract-forecast.mjs';
import {room as t1} from '../../scripts/unified/relational/projection-initial.mjs';
import {room as t2} from '../../scripts/unified/relational/receipt-initial.mjs';
import {check} from '../../scripts/unified/relational/contract-decision.mjs';
import {assess} from '../../scripts/unified/relational/contract-verdict.mjs';

// Run the apparatus on U923 only. No draw from the prospective series.
test('the novelty check forgets names and costs but remembers linked origins',()=>{
  const [f]=openings();
  const [a,b]=[f.catalog[2],f.catalog[3]];
  const signature=shape([a,b]),fresh=structuredClone([b,a]);
  for(const x of fresh){
    x.duration+=20;
    for(const v of [...x.gives,...x.needs,...x.removes])v.origin+=100;
  }
  assert.equal(shape(fresh),signature);
  fresh[0].gives[0].origin=fresh[1].needs[0].origin;
  assert.notEqual(shape(fresh),signature);
  assert(repertoire().pairs.includes(signature));
});
test('a withdrawal shares the exact invoice, all three rooms refuse access to alternative histories',async()=>{
  const rows=openings().map(frame=>({frame,ids:frame.catalog.map(m=>m.id),given:[11,95]}));
  // The source auditor temporarily installs a process-wide module hook.
  const first=await t0(),second=await t1(),third=await t2();
  assert(!first.manifest.listing.some(([p])=>p.includes('service-projection')));
  for(const q of [first,second,third])assert(!q.manifest.listing.some(([p])=>
    p.startsWith('docs/')||p.includes('contract-sampling')||p.includes('realized-contracts')));
  const {answers}=await before(rows,first);
  const batch={rows,answers,vocabulary:repertoire()};
  const projected=await check(batch,second);
  const actual=await assess(batch,projected,third);
  assert.deepEqual(actual.observed.ranked.map(t=>t.actual.solved),[1,0,0,1]);
  assert.deepEqual(actual.observed.noReturn.map(t=>t.actual.solved),[0,0,0,0]);
  for(const [i,t] of answers.core.entries()){
    const f=t.forecast,ranked=projected.results.ranked[i],other=projected.results.withheld[i];
    assert.deepEqual(f.alternatives.guided,answers.direct[i].forecast.alternatives.guided);
    for(const r of [ranked,other]){
      const c=r.decision.charge;
      assert(c.branches+f.charge.branches<=32);
      for(const k of Object.keys(c.left))assert.equal(c.left[k]+c.spent[k],f.charge.left[k]);
    }
  }
  assert.equal(actual.measures.length,4);
  for(const m of actual.measures)assert.deepEqual(m.search.count,[1,6,30,120]);
});
