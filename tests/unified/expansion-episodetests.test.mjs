import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../src/gsa/factors/episode-reference.mjs';
import * as b from '../../src/gsa/factors/binding-probes.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Sequences} from '../../src/gsa/factors/sequences.mjs';
import {Symbols} from '../../src/gsa/factors/symbols-in-use.mjs';
const token=identity=>({identity});
const [a,c,d,f]=['a','c','d','f'].map(token);
const prior=[{items:[a,c],chosen:a},{items:[c,d],chosen:c}];
test('W102 M · priming differs from recent, cumulative and consumed references with non-unique items',()=>{
  assert.equal(m.referenceSets([]).phase,'prime');
  assert.deepEqual(m.referenceSets(prior).sets.residue,[d]);
  assert.deepEqual(m.referenceSets(prior).sets.cumulative,[c,d]);
  const twin=token('a');
  assert.deepEqual(m.referenceSets([{items:[a,twin],chosen:a}]).sets.residue,[twin]);
});
test('W102 P · repeat and replace the collection before proposing an unmarked candidate',()=>{
  const t=m.referenceTest(prior,[d,f]);
  assert.equal(t.unique,0);
  assert.equal(m.referenceTest(prior,[a,d]).unique,undefined);
  assert.equal(m.referenceTest(prior.slice(0,1),[c]).unique,undefined);
});
const glyph=tokens=>({a:3,b:3,tokens});
const ring=glyph([1,1,1,1,-1,1,1,1,1]),square=glyph(Array(9).fill(1));
test('W103 M · holes and detached parts survive normalization across display resolutions',()=>{
  const dots=glyph([1,-1,1,-1,-1,-1,1,-1,1]);
  assert.notDeepEqual(m.maskOrbit(ring),m.maskOrbit(square));
  assert.notDeepEqual(m.maskOrbit(ring),m.maskOrbit(dots));
  assert.deepEqual(m.maskOrbit(ring),m.maskOrbit({...ring,scale:3}));
  assert.deepEqual(m.maskOrbit({}),[]);
});
test('W103 P · relaxing orientation may turn a unique match into an ambiguity',()=>{
  const x={a:2,b:1,tokens:[1,-1]},y={a:1,b:2,tokens:[1,-1]};
  const t=m.countCounterparts([x],[x,y,ring]);
  assert.equal(t[0].unique,0);assert.equal(t.at(-1).unique,null);
  assert.deepEqual(t.at(-1).matches,[0,1]);
});
const entry={restored:{field:true,prerequisite:true,command:true,available:true},forecast:{field:'x'},tested:2,conflicts:0};
test('W104 M · apparent return to the same scene does not establish budget or transition equality',()=>{
  assert(m.restoredSituation(entry).stable);
  for(const k of ['prerequisite','command','available'])assert(!m.restoredSituation({...entry,restored:{...entry.restored,[k]:null}}).stable);
  assert(!m.restoredSituation({...entry,tested:1}).stable);
});
test('W104 P · an informative repeat licenses a suffix only inside its restoration budget',()=>{
  const t={matches:true,outstanding:3,rollback:false};
  assert(m.reacquire(entry,t,3).reuse);
  assert(!m.reacquire(entry,t,2).reuse);
  assert(!m.reacquire(entry,{...t,matches:false},6).reuse);
  assert(m.reacquire({...entry,conflicts:1},t,4).repeat);
  assert.equal(m.reacquire(entry,{...t,rollback:true},6).cost,4);
});
test('W105 M · a sequence can finish while its addressable palette still has an option',()=>{
  const q=b.remainingPalette([2,4,5],[2,5],1,2,2);
  assert(q.ready&&q.excess&&q.compact);assert.equal(q.readBack,5);
  assert(!b.remainingPalette([2,4,5],[2,4,5],1,1,2).ready);
});
test('W105 P · after compaction relabel the remaining item before issuing a repeated command',()=>{
  assert.deepEqual(b.currentAddress([2,5],5,2),{observed:5,reassigned:true,index:1});
  assert.equal(b.currentAddress([2,5],4,1),undefined);
  assert.equal(b.currentAddress([2,2],2,1).index,1);
});
test('W106 M · early copies may not consume a later exact match under the reservation hypothesis',()=>{
  assert.deepEqual(b.reservation([2,1,3],[1,1,2]),[0,2,1]);
  assert.deepEqual(b.reservation([2,1,3],[1,1,2],false),[1,0,1]);
});
test('W106 P · a discriminating permutation preserves amount and changes the full predicted feedback vector',()=>{
  const q=b.reservationTests([2,1,3],[1,2,1]);
  assert(q.length);
  for(const r of q){assert.deepEqual(r.query.toSorted(),[1,1,2]);assert.notDeepEqual(r.first,r.loose)}
  assert.throws(()=>b.reservation([1],[1,1]));
});
const domain=[[1,2],[1,3],[1,4],[2,4]],full={evidence:[1,1],absent:0};
test('W107 M · an unreadable channel merges alternatives even when the current guess wins one branch',()=>{
  const h=b.probeClasses(domain,domain[0],{evidence:[null,null]},3);
  assert.equal(h.direct,1);assert.equal(h.worst,3);
  assert(b.probeClasses(domain,domain[0],full,3).worst<3);
});
test('W107 P · compare all failure branches and the price of a recovery instead of assuming a lucky outcome',()=>{
  const q=b.diagnosticQuery(domain,domain,full,7,()=>3);
  assert(q.worst<=2);assert.equal(q.sizes.reduce((a,b)=>a+b,0)+q.direct,4);
  assert.equal(b.diagnosticQuery(domain,domain,full,7,()=>3,()=>2),undefined);
  assert.equal(b.diagnosticQuery([domain[0]],domain,full,7,()=>3),undefined);
});
test('GSA uses the same episode option for selection and binding',()=>{
  const active=configuration('factoredepisodetests');
  assert(new Sequences([],active).episodeTests);
  assert(new Symbols(active).options.episodeTests);
  assert.deepEqual(configuration('factoredepisodetestswithoutepisodetests'),configuration('factoredserviceconditions'));
});
