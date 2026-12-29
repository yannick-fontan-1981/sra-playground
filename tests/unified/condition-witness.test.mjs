import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
import {ComparisonsOverTime} from '../../src/gsa/factors/condition-witness.mjs';
import {spliceCandidates} from '../../scripts/unified/approach-loops.mjs';

const at=(value,site=4,reference='b')=>new Map([
  ['mark',{site,reference,value,holds:reference===value,area:[1,1,3,3]}]
]);
const step=(position,v,action=1)=>({position,readings:v?at(v):new Map(),action,menu:[1,2,3,4]});

test('a disappeared reading can return but no single action receives credit across a gap',()=>{
  const scope=new ComparisonsOverTime();
  scope.observe(at('a'));
  scope.observe(new Map());assert.deepEqual(scope.live(4),[]);
  const [t]=scope.observe(at('b'));
  assert.equal(t.changed,false);assert.equal(t.contiguous,false);
  assert.equal(scope.live(4)[0].outcomes.size,2);
  const [e]=scope.observe(at('c'));
  assert.equal(e.changed,true);assert.equal(e.edited,true);
  const [n]=scope.observe(at('d'));
  assert.equal(n.edited,true);assert.equal(n.changed,false);
  assert.equal(n.q.changes,1);assert.equal(n.q.edits,2);
  assert.deepEqual(scope.observe(at('d',9)),[]);
  assert.deepEqual(scope.observe(at('d',4,'c')),[]);
  assert.deepEqual(scope.live(4),[]);
});

test('a frozen loop intervention keeps the same starting location and every subsequent position',()=>{
  const events=[step(0,'a'),step(1,'a'),step(0,'b',3),step(3,'b',4)];
  const [q]=spliceCandidates(events,events.at(-1).readings,4);
  assert.equal(q.kind,'relation');assert.equal(q.initial,0);
  assert.equal(q.i,0);assert.equal(q.j,2);
  assert.deepEqual(q.path,[{action:3,position:3},{action:4,position:4}]);
  events[0].menu=[1,2,4];
  assert.deepEqual(spliceCandidates(events,events.at(-1).readings,4),[]);
  events[0].menu.push(3);events[1].action='reset';
  assert.deepEqual(spliceCandidates(events,events.at(-1).readings,4),[]);
});
test('same result, altered argument, flipped relation and unknown remain distinct',()=>{
  for(const [first,last,kind]of [['a','a','stable'],['a','c','argument'],['b','a','relation'],[null,'b','unknown']]){
    const seq=[step(0,first),step(1,null),step(0,last)];
    assert.equal(spliceCandidates(seq,seq.at(-1).readings,4)[0].kind,kind);
  }
  const seq=[step(0,'a'),step(1,'a'),step(0,'b'),step(3,null),step(2,'b')];
  assert.equal(spliceCandidates(seq,seq.at(-1).readings,4)[0].kind,'unknown');
});
test('interventions were frozen before reading public outcomes',()=>{
  const result=read(evidence+'U403b-loops.json'),prior=read(evidence+'U402a-views.json');
  assert.equal(prior.source,result.source);
  assert.equal(prior.rows.length,result.rows.length);
  const seen={};
  for(const r of result.rows){
    assert.equal(new Set(r.queries.map(t=>t.kind)).size,r.queries.length);
    for(const q of r.queries){
      assert(q.i<q.j);assert.equal(q.path.at(-1).position,r.site);
      seen[q.kind]=(seen[q.kind]??0)+1;
    }
  }
  assert.deepEqual(seen,result.arms);assert.equal(digest(result).length,64);
});
