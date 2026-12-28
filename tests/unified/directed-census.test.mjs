import {test} from 'node:test';
import assert from 'node:assert/strict';
import {census,lessons,assemble} from '../../scripts/unified/directed-census.mjs';
import {send,received,junction,reachable,combinations,dual} from '../../src/gsa/factors/dual-composition.mjs';

test('forward and questioning roles are distinct even when stored together',()=>{
  const book=lessons(),units=assemble(book);
  assert.equal(book.filter(t=>t.initial).length,207);
  assert.equal(units.length,2*book.length);
  for(const [i,example] of book.entries()){
    const [m,p]=units.slice(i*2,i*2+2);
    assert.deepEqual([m.from,m.to,m.input,m.output],[p.to,p.from,p.output,p.input]);
    for(const j of [0,1]){
      assert.deepEqual(m.steps[j].write,p.steps[j].read);
      assert.deepEqual(p.steps[j].write,example.samples[j].values);
      const receipt=send(m,j);
      assert.deepEqual(received(receipt,p,0),[]);
      assert.deepEqual(received(receipt,p,2),[]);
      assert.deepEqual(received({...receipt,port:'wrong'},p,1),[]);
      assert.deepEqual(received({...receipt,format:'wrong'},p,1),[]);
      if(receipt.value.length)assert.deepEqual(received(receipt,p,1),[j]);
      else assert.deepEqual(received(receipt,p,1),[]);
    }
    assert.equal(dual(example,()=>0),undefined);
  }
});
const unit=(from,to,a,b)=>({kind:'M',from,to,input:'set',output:'set',
  steps:[a,b].map(([x,y])=>({read:[x],write:[y]}))});
test('two usable pairs need not admit a three term chain, cycles need nonempty witnesses',()=>{
  const a=unit('x','y',[1,2],[4,5]),b=unit('y','z',[2,3],[0,8]),c=unit('z','x',[8,1],[6,4]);
  assert.equal(junction(a,b).mask,1);
  assert.equal(junction(b,c).mask,4);
  const {edges}=combinations([a,b,c]);
  assert.equal(reachable(edges,0,0).path(4),undefined);
  assert.equal(reachable(edges,0,0).cycle,undefined);
  c.steps[1]={read:[3],write:[1]};
  const connected=combinations([a,b,c]);
  const trace=reachable(connected.edges,0,0);
  assert.deepEqual(trace.path(5),[0,2,5]);
  assert.deepEqual(trace.cycle,[0,2,5,0]);
});
test('enumerate every ordered pair with and without extensions, including invalid compositions',()=>{
  const all=census(),initial=census(lessons().filter(t=>t.initial));
  assert.deepEqual(initial.stats.initial,all.stats.initial);
  assert.equal(all.stats.initial.pairings,171396);
  const n=all.nodes.length;
  assert.equal(new Set(all.nodes.map(q=>q.id)).size,n);
  for(const [k,s] of Object.entries(all.summary)){
    assert.equal(s.tested,(n/2)**2);
    assert.equal(s.self,k[0]===k[1]?n/2:0);
    assert.equal(Object.values(s.counts).reduce((a,b)=>a+b),s.tested);
  }
  const {direct,indirect,unlinked}=all.stats.all;
  assert.equal(direct+indirect+unlinked,n*n);
  assert.equal(new Set(all.rows.map(t=>t.from+t.to)).size,direct);
  assert(all.rows.some(q=>q.trials.some(r=>r.changed&&!r.witnessed)));
  assert(all.rows.some(q=>q.trials.some(r=>r.changed&&r.witnessed)));
  assert(all.rows.some(q=>q.trials.some(r=>r.changed===null)));
});
