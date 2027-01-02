import assert from 'node:assert/strict';
import test from 'node:test';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {buildLineage} from '../../src/gsa/knowledge/common/lineage.mjs';
import {coherent,specialize} from '../../src/gsa/knowledge/common/service-domains.mjs';
import {indexServices,profile,request,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {prospect,demand} from '../../scripts/unified/relational/prospective-contracts.mjs';

const book=()=>measure(initialEffort(),{direct:true});
const allow=entry=>Object.fromEntries(entry.assumptions.map(k=>[k,'established']));
const domains=[['allocate',24,0],['maintain',28,8]];

test('two parameterized families, conditions inherited through all four projections',()=>{
  for(const [name,n,m]of domains){
    const {catalog,conjunctions,excluded}=prospect(name);
    assert.equal(n,conjunctions.length);
    assert.equal(m,excluded.length);
    assert.equal(new Set(conjunctions.map(t=>request(name,t.terms).meaning)).size,n);
    for(const x of excluded)assert(!coherent(name,x.values));
    for(const t of conjunctions){
      const c=demand(name,t.terms);
      assert.equal(c.status,'candidate');assert.equal(c.links.length,4);
      const registry=buildLineage([...catalog,c]);
      assert.equal(registry.inspect(c).depth,2);
      const weakened=structuredClone(c);weakened.conditions.necessary.pop();
      assert.throws(()=>buildLineage([...catalog,weakened]));
      assert.deepEqual(specialize(name,t.terms).candidates,[t.terms]);
    }
    const r=specialize(name,{},n-1);
    assert(r.incomplete);assert(!r.candidates.length);
    assert.throws(()=>specialize(name,{},33));
  }
});

test('profiles are indexed by service and phase, not question name or previous success',()=>{
  for(const [name]of domains){
    const {candidates}=specialize(name);
    const profiles=candidates.map(t=>profile(name,t));
    for(const p of profiles){
      assert.equal(p.precise.length,4);
      assert.equal(p.hints.length,4);
      assert.equal(p.contrast.length,4);
      const cost=book();
      const {index}=indexServices(profiles,cost);
      const report=seek(index,{need:request(name,p.terms),context:allow(p)},cost);
      assert(report.complete);
      assert.deepEqual(report.supported.map(t=>t.producer),[p.id]);
      assert(report.offers.length===profiles.length);
      const inherited=profile(name,p.terms,{inherited:true});
      const {index:other}=indexServices([inherited],book());
      const n=seek(other,{need:p.effect,context:allow(p)},book());
      assert(!n.supported.length);
      const likely=seek(index,{need:p.effect,context:Object.fromEntries(p.assumptions.map(k=>[k,'likely']))},book());
      assert(!likely.supported.length);
      assert(likely.offers.some(t=>t.state==='conditional'));
    }
  }
});

test('a new consumer can find a producer, and be found by it, without adding a pair',()=>{
  const p=profile('allocate',specialize('allocate').candidates[0]);
  const other=profile('maintain',specialize('maintain').candidates[0]);
  // A hypothetical verifier outside the listed families needs a bound
  // only in the same frame. It cannot authorize its own prerequisite.
  const r={...other,id:'external',requires:[p.effect],assumptions:['current']};
  const wrong={...other,id:'obsolete',requires:[{...p.effect,phase:'elapsed'}]};
  const cost=book(),{index}=indexServices([p,r,wrong],cost);
  const need=seek(index,{need:r.requires[0],context:allow(p)},cost);
  assert.equal(need.supported.length,1);
  const reverse=seek(index,{ability:p.id,context:{...allow(p),...allow(other),current:'established'}},cost);
  assert.deepEqual(reverse.supported.map(t=>t.consumer),[r.id]);
  assert(reverse.offers.some(t=>t.exception==='phase'));
  const later=seek(index,{ability:p.id,context:{...allow(p),current:'expired'}},cost);
  assert(later.offers.some(t=>t.state==='expired'));assert(!later.supported.length);
  const spent=book();spent.budget.edges=0;
  assert(!indexServices([p],spent).index);
  assert(!seek(index,{need:p.effect,context:allow(p)},spent).supported.length);
});
