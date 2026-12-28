import test from 'node:test';
import assert from 'node:assert/strict';
import {sense} from '../../src/gsa/factors/coherence-roles.mjs';
import {wires,derive,coverage,withoutDestinations} from '../../src/gsa/factors/composed-questions.mjs';
import {typed} from '../../src/gsa/factors/prior-possibilities.mjs';
import {catalogue} from '../../src/gsa/factors/possible-analogies.mjs';
import {prior} from '../../scripts/unified/widening-prior.mjs';
import {example,permute} from '../../scripts/unified/widening-composition.mjs';
const {contracts,patterns}=prior();
const book=wires(contracts,patterns);
const without=withoutDestinations(contracts,patterns);
const filtered=wires(without.contracts,without.patterns);

test('reordering prior laws or questions, or duplicating a contract, cannot confer another explanation',()=>{
  const reordered=wires([contracts[0],...contracts.toReversed()],patterns.toReversed());
  assert.deepEqual(reordered,book);
  assert.throws(()=>sense('unreviewed'));
  assert.throws(()=>wires(contracts,[...patterns,patterns[0]]));
  for(const c of [book,filtered]){
    const stats=coverage(c);
    assert.equal(stats.literal,0);
    assert.equal(stats.rounds[1].starts,c.patterns.length);
    assert.equal(stats.rounds[1].ends,c.patterns.length);
    assert(stats.participate<stats.distinctLaws);
  }
});
test('each proposed law is sorted and the reach is independently recoverable from two incidence matrices',()=>{
  const label=atom=>sense(atom.split(' ')[0]);
  for(const b of [book,filtered]){
    const {laws,patterns:rules,routes}=b;
    for(const [k,seq] of Object.entries(routes))for(const chain of seq){
      assert.equal(k,laws[chain[0]].contract.from+'>'+laws[chain.at(-1)].contract.to);
      if(chain.length===2)assert.equal(laws[chain[0]].y,laws[chain[1]].x);
    }
    const inlets=rules.map(p=>p.si.map(label));
    const outlets=rules.map(p=>[p.attente,...(p.alternatives??[])].map(label));
    for(const r of coverage(b).rounds){
      const possible=outlets.map(xs=>{
        const first=laws.filter(t=>xs.includes(t.contract.from));
        const values=new Set(first.map(t=>t.contract.to));
        if(r.maxLaws===2)for(const l of laws)if(first.some(t=>t.y===l.x))values.add(l.contract.to);
        return inlets.map(ys=>ys.some(y=>values.has(y)));
      });
      let direct=0,extra=0;
      for(const i of rules.keys())for(const j of rules.keys()){
        if(i===j)continue;
        if(possible[i][j])direct++;
        else if(possible[i].some((a,k)=>a&&possible[k][j]))extra++;
      }
      assert.equal(r.direct,direct);assert.equal(r.added,extra);
    }
  }
});
test('a second consequence can be invented from an invented first one with explicit destination roles removed',()=>{
  const r=example(book);
  assert.deepEqual(r,example(filtered));
  assert.equal(r.status,'conjecture');
  assert.equal(r.stages.length,3);assert.equal(r.translations.length,2);
  assert.deepEqual(r.stages.map(t=>t.effect[0]),['actifSousAppui','effetUtile','étatRestauré']);
  assert(r.translations.every(t=>t.status==='open'));
  const names=r.stages.flatMap(t=>t.open);
  assert.equal(new Set(names).size,names.length);
  assert.equal(r.obligations.filter(t=>t.proposedBy!=null).length,2);
  assert.equal(r.obligations.length,r.stages.reduce((n,s)=>n+s.needs.length+s.different.length,0));
  assert(r.obligations.every(t=>t.status==='unverified'));
  assert(!without.contracts.some(c=>[c.from,c.to].includes('goal')));
  assert.equal(without.contracts.length,179);
  assert.equal(without.patterns.length,26);
});
test('all original links admit an explicit open explanation without claiming the premise true',()=>{
  let n=0;
  for(const edge of book.links){
    for(const via of book.routes[edge.via].keys()){
      const r=derive(book,edge.from,[{...edge,via}]);
      const [a,z]=r.stages;
      assert.deepEqual(r.translations[0].source,a.effect);
      assert.deepEqual(r.translations[0].premise,z.needs[edge.at]);
      assert.deepEqual(a.rival.negated,a.effect);
      assert.equal(r.obligations.filter(x=>x.proposedBy===0).length,1);
      n++;
    }
  }
  assert(n>book.links.length);
  const link=book.links[0];
  assert.throws(()=>derive(book,link.from,[{...link,via:-1}]));
  assert.throws(()=>derive(book,link.from,[{...link,out:99,via:0}]));
  const back=book.links.find(l=>l.from===link.to&&l.to===link.from);
  assert(back);
  assert.throws(()=>derive(book,link.from,[{...link,via:0},{...back,via:0}]),/Circular/);
});
test('the logical null preserves projections, representation sorts and marginal frequencies',()=>{
  const original=catalogue(contracts).map(t=>t.contract);
  const shuffled=permute(contracts,42);
  assert.notDeepEqual(original,shuffled);
  assert.deepEqual(shuffled,permute(contracts.toReversed(),42));
  const marg=rows=>rows.map(t=>typed(t)[1]).sort();
  assert.deepEqual(marg(original),marg(shuffled));
  for(const [i,c] of original.entries())for(const k of ['from','formula','method'])
    assert.equal(c[k],shuffled[i][k]);
});
