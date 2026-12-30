import {test} from 'node:test';
import assert from 'node:assert/strict';
import {regular,blocks,compileEffects,hits,materialize} from '../../src/gsa/factors/compose-consequences.mjs';

const v='visible change',a='new pigment',b='more parts',c='vanished pigment';
test('a transfer may combine consequences that have never appeared together',()=>{
  const rows=[[v,a],[v,b],['credit'],[]],novel=[b,a,v];
  assert.equal(compileEffects(rows,'whole').evaluate(novel).miss,'combination');
  const candidate=compileEffects(rows);
  assert.equal(candidate.bound,6n);
  assert.deepEqual(candidate.evaluate(novel),{probability:1/8,better:2,equal:4});
  assert.equal(hits(candidate.evaluate(novel),3),.25);
  assert.equal(hits(candidate.evaluate(novel),7),1);
  assert.deepEqual(candidate.evaluate(['credit']),{probability:.25,better:0,equal:2});
  assert.equal(candidate.evaluate(['credit',v]).miss,'gate');
  assert(materialize(candidate).some(t=>t.facts.join()===novel.slice().sort().join()));
});
test('distinguish a missing observation, an invariant and a dependency',()=>{
  assert.equal(compileEffects([[]]).evaluate([v]).miss,'gate');
  assert.equal(compileEffects([[v,a]]).evaluate([v,b]).miss,'unknown');
  assert.equal(compileEffects([[v,a],[v,a,b]],'single').evaluate([v]).miss,'combination');
  assert.equal(compileEffects([[v,a],[v,c]]).evaluate([v,a,c]).miss,'combination');
  assert.equal(compileEffects([[v,a],[v,c]],'single').evaluate([v,a,c]).probability,.25);
  assert.equal(regular(['terminal',v]),false);
  assert.equal(regular([v,'new dimensions']),false);
});
test('whole responses including empty signatures are conserved',()=>{
  for(const mode of ['whole','single','family','permuted']){
    for(const rows of [[[]],[[v]],[[v],[],[v],['credit'],['terminal']],[['new dimensions'],['terminal']]]){
      const r=compileEffects(rows,mode);
      for(const t of rows)assert.equal(r.evaluate(t).probability,rows.filter(x=>x.join()===t.join()).length/rows.length);
    }
  }
  const shape=a=>a.map(t=>t.length).sort();
  assert.deepEqual(shape(blocks([a,b,c],'permuted')),shape(blocks([a,b,c],'family')));
  assert.throws(()=>compileEffects([]));assert.throws(()=>compileEffects([[]],'hidden'));
});
test('exact cardinality and probabilities match full enumeration after censoring',()=>{
  const keys=[a,b,c,'translated','changed address','lost contact','front continues'];
  const rows=[[],['credit'],[v],[v,a,b],[v,b],[v,b,c,keys[4]],[v,...keys],[v,c,a],[v,b,c],[v,b]];
  for(const mode of ['whole','family','permuted','single']){
    const full=compileEffects(rows,mode),all=materialize(full);
    assert.equal(all.length,Number(full.bound));
    assert.equal(new Set(all.map(t=>t.facts.join('|'))).size,all.length);
    assert(Math.abs(all.reduce((s,t)=>s+t.probability,0)-1)<1e-12);
    for(const limit of [1,3,7,24,720]){
      const pruned=compileEffects(rows,mode,limit);
      assert.deepEqual(materialize(pruned),all.slice(0,limit));
      for(const t of all){
        const rank=pruned.evaluate(t.facts);
        const better=all.filter(u=>u.probability>t.probability).length;
        const ties=all.filter(u=>u.probability===t.probability).length;
        assert.equal(hits(rank,limit),Math.max(0,Math.min(1,(limit-better)/ties)));
        assert.equal(rank.probability,t.probability);
        if(rank.below)assert.throws(()=>hits(rank,limit+1));
      }
    }
  }
});
test('a bound of thirty independent binary features does not require enumerating a billion worlds',()=>{
  const keys=Array.from({length:30},(_,i)=>'role/'+i);
  const r=compileEffects([[v,...keys],[v]],'single',24);
  assert.equal(r.bound,2n**30n);assert.equal(r.bins.length,1);
  assert.equal(hits(r.evaluate([v,...keys.slice(15)]),24),24/2**30);
  assert.equal(materialize(r).length,24);
});
