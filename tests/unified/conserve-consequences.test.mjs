import {test} from 'node:test';
import assert from 'node:assert/strict';
import {imagineChange,adjustedRank,proposals,scoreChange} from '../../src/gsa/factors/conserve-consequences.mjs';
import {materialize,hits} from '../../src/gsa/factors/compose-consequences.mjs';
import {preserve,cutoffs} from '../../scripts/unified/combine-consequences.mjs';
import {plans} from '../../scripts/unified/conserve-consequences.mjs';

const v='visible change',a='new pigment',b='more parts',c='lost contact',d='translated';
const key=t=>t.slice().sort().join('|');
const offers=[[v,a],[v,b],[v,a],[],[v,c],[v,d],[v,d,b]];
test('keeping the previous observation does not make all its consequences obligatory',()=>{
  const x=plans({same:true,offers},[v,'remote change']);
  const novel=[v,'remote change',a];
  assert.equal(x.static.program.evaluate(novel).miss,'unknown');
  assert.equal(x.paid.program.evaluate(novel).miss,'combination');
  assert(x.hybrid.program.evaluate(novel).probability>0);
  const candidates=proposals(x.hybrid,24);
  assert.deepEqual(candidates.slice(0,2),[[v,'remote change'],[v,a]]);
  assert.equal(new Set(candidates.map(key)).size,candidates.length);
});
test('do not infer an active effect or import a result across excluded channels',()=>{
  const p=plans({same:false,offers},[v,'missing']);
  assert.deepEqual(proposals(p.hybrid,24),proposals(p.static,24));
  assert.deepEqual(proposals(p.paid,24),proposals(p.base,24));
  assert.equal(p.hybrid.program.evaluate([v,'missing']).miss,'unknown');
  const inactive=imagineChange([[],[]],[]);
  assert.deepEqual(proposals(inactive,5),[[]]);
});
test('reserving intact responses never counts them twice at a cutoff',()=>{
  for(const previous of [undefined,[],[v,a],[v,a,b],[v,c,d],['terminal']]){
    const p=imagineChange(offers,previous,{weight:'one'}),seen=p.pinned.map(t=>key(t.facts));
    const rest=materialize(p.program).filter(t=>!seen.includes(key(t.facts)));
    for(const b of cutoffs){
      const candidates=proposals(p,b);
      const support=materialize(p.program);
      assert.equal(candidates.length,Math.min(b,support.length));
      for(const {facts,probability}of support){
        const rank=adjustedRank(p,facts).kept,i=seen.indexOf(key(facts));
        if(i>=0)assert.equal(hits(rank,b),+(i<b));
        else{
          const better=seen.length+rest.filter(t=>t.probability>probability).length;
          const tied=rest.filter(t=>t.probability===probability).length;
          const expected=Math.min(1,Math.max(0,(b-better)/tied));
          assert.equal(hits(rank,b),expected);
          if(b>=seen.length)assert.equal(preserve(p.program,p.pinned.map(t=>t.facts),facts,b),expected);
        }
      }
    }
  }
});
test('negative and unmeasured propositions preserve support, unused probability and budget',()=>{
  const p=imagineChange(offers,[v,c],{limit:3});
  assert.equal(scoreChange(p,['credit'],[1,2]).possible,false);
  assert.throws(()=>scoreChange(p,[v,c],[4]));
  assert.throws(()=>imagineChange(offers,[v],{weight:'hidden'}));
  assert.throws(()=>imagineChange([],[]));
});
