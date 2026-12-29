import test from 'node:test';
import assert from 'node:assert/strict';
import {OutcomeGraph,extrapolationCounts} from '../../src/gsa/factors/role-composition.mjs';
import {Transit} from '../../src/gsa/factors/transit.mjs';
import {assemble,transition,contract} from '../../src/gsa/factors/completion.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
const pair={pair:true};
test('Substitution works also on non-spatial addresses and never turns a pair into a fact',()=>{
  const g=new OutcomeGraph();
  g.record(['box',3],['arm',8],pair);
  assert.equal(g.predict(['arm',8]).status,'proposed');
  assert(!g.predict(['arm',8],false));
  assert.equal(g.observed.length,1);
  g.record(['arm',8],['joint',1]);
  assert.deepEqual(g.predict(['arm',8]).exit,['joint',1]);
  assert.equal(g.predict(['box',3]).status,'measured');
  g.record(['arm',8],['arm',8]);
  assert.equal(g.predict(['arm',8]).status,'conflict');
  const h=new OutcomeGraph();
  h.record(8,12,pair);h.record(9,12,pair);
  assert.equal(h.predict(12).status,'ambiguous');
  h.record(12,12);assert.equal(h.predict(12).status,'local');
});
function field(n=6){
  const cells=Array.from({length:n},(_,id)=>({id,source:[1+id*2,1],p:[id,0],
    pattern:[1,n-2].includes(id)?'mark':''}));
  const area={cells,get:([x,y])=>y===0?cells[x]:undefined};
  return {area,x:cells[0],origin:'moving',shape:[1,0],supported:true};
}
function path(start,to,laws){
  return assemble({start,remaining:2,laws,options:[-1,1].map(d=>({
    command:d,edge:s=>({to:s.at+d})})),goals:[{at:to,worth:()=>1,charge:n=>n/10}]}).paths[0];
}
test('The simulator actually needs the inferred edge and its direction',()=>{
  for(let n of [6,7,12])for(const asymmetric of [true,false]){
    const t=new Transit(extrapolationCounts(),{asymmetric}),h=field(n),cells=h.area.cells;
    const a=cells[1],b=cells[n-2];
    const empty=new Map(),active=new Map();
    assert.equal(t.mount(h,empty,new Map()).size,0);
    assert(!path(0,n-1,empty));
    t.record(h,a,b.source);
    const traces=t.mount(h,active,new Map());
    assert.equal(traces.get(a).status,'measured');
    assert.deepEqual(path(0,n-1,active).path.map(p=>p.edge.state.at),[n-2,n-1]);
    assert.equal(!!path(n-1,0,active),!asymmetric);
    if(!asymmetric){
      const back=traces.get(b);
      assert.equal(back.status,'proposed');
      t.record(h,b,b.source,back);
      const revised=new Map();t.mount(h,revised,new Map());
      assert(!path(n-1,0,revised));assert(path(0,n-1,revised));
      assert.equal(t.counts.noReverse,1);
    }
  }
});
test('A context change, one-sided signal or third object must not yield a reverse claim',()=>{
  const h=field(),[x,a,c,d,b]=h.area.cells;
  for(const f of [()=>c.pattern='mark',()=>b.pattern='other']){
    f();
    const t=new Transit(extrapolationCounts());
    t.record(h,a,b.source);
    const links=t.mount(h,new Map(),new Map());
    assert(links.has(a));assert(!links.has(b));
    assert.equal(t.mount({...h,origin:'other'},new Map(),new Map()).size,0);
    c.pattern='';b.pattern='mark';
  }
  for(const actual of [x.source,a.source,undefined,[0,0]]){
    const t=new Transit(extrapolationCounts());
    t.record(h,a,actual);assert.equal(t.mount(h,new Map(),new Map()).size,0);
  }
});
test('Receiving at a distance and landing beyond a carrier remain different events',()=>{
  const h=field(),[x,a,first,last,b,y]=h.area.cells;
  a.core={vector:[1,0]};b.core={vector:[-1,0]};
  const t=new Transit(extrapolationCounts());
  t.record(h,a,last.source);
  const laws=new Map(),traces=t.mount(h,laws,new Map(),4n);
  assert.deepEqual(traces.get(b).landing,first.source);
  assert.deepEqual(traces.get(b).exit,a.source);
  assert.equal(transition({at:y.id,flags:0n},{to:b.id},laws).state.at,first.id);
  assert.equal(transition({at:y.id,flags:4n},{to:b.id},laws).state.at,b.id);
  const prior=new Map();
  contract(prior,b.id).effects.push({redirect:x.id});
  assert(!t.mount(h,prior,new Map()).has(b));
  assert.equal(transition({at:y.id,flags:0n},{to:b.id},prior).state.at,x.id);
  assert.equal(t.counts.disagreed,1);
});
test('The established path and the two new operators can be withdrawn independently',()=>{
  assert(configuration('factoredextrapolations').roleTests);
  assert(!configuration('factoredobservations').roleTests);
  assert(!configuration('factoredextrapolationswithoutextrapolations').roleTests);
  const o=configuration('factoredextrapolationswithoutredirectreversals');
  assert(o.noRedirect&&o.roleTests&&o.asymmetric);
});
