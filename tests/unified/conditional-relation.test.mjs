import assert from 'node:assert/strict';
import test from 'node:test';
import {alternatives,conditionalRelation,commonOutputs,together,holds,changes} from '../../src/gsa/factors/conditional-relation.mjs';
import {timeLaws,projectedDomain} from '../../src/gsa/factors/mutable-conditions.mjs';
import {prior} from '../../scripts/unified/widening-prior.mjs';
import {possibilities} from '../../scripts/unified/widening-parameters.mjs';

test('the algebra keeps incomparable alternatives, absorbs supersets and respects impossibility',()=>{
  assert.deepEqual(alternatives([[1],[1,2],[3,2],[2,3],[1,1]]),[[1],[2,3]]);
  assert.deepEqual(alternatives([[],[1],[2]]),[[]]);
  assert.deepEqual(together([[1],[2]],[[1],[3]]),[[1],[2,3]]);
  assert.deepEqual(together([],[[]]),[]);
  assert(!holds([]));assert(holds([[]]));
  const cells=conditionalRelation([0,1,2,3,4],[[0,1],[0,2],[1,3],[2,3],[4,3,[7]]],new Map([[1,[9]],[2,[8]]]));
  const common=commonOutputs([cells.rows.get(0),cells.rows.get(4)]);
  assert.deepEqual([...common.ways],[[3,[[7,8],[7,9]]]]);
  assert.equal(common.minimum,2);
  assert.deepEqual(commonOutputs([cells.rows.get(3),cells.rows.get(0)]).needs,[[8],[9]]);
  const none=commonOutputs([cells.rows.get(1),new Map()]);
  assert.equal(none.minimum,null);
});

test('exact against direct closure on every directed simple relation on three nodes, all masks and both port kinds',()=>{
  const vertices=[0,1,2],gates=new Map([[1,[0]],[2,[1]]]);
  const pairs=vertices.flatMap(a=>vertices.filter(b=>a!==b).map(b=>[a,b,(a+b)%2?[2]:[]]));
  for(let code=0;code<2**pairs.length;code++){
    const edges=pairs.filter((_,i)=>code>>i&1);
    const table=conditionalRelation(vertices,edges,gates);
    assert(table.complete);
    for(let mask=0;mask<8;mask++){
      const permitted=vertices.filter(v=>mask>>v&1);
      const pass=t=>t.every(x=>permitted.includes(x));
      for(const x of vertices){
        const out=new Set(pass(gates.get(x)??[])?[x]:[]);
        for(const y of out)for(const [a,b,needs] of edges)
          if(y===a&&pass(needs)&&pass(gates.get(b)??[]))out.add(b);
        for(const z of vertices)assert.equal(holds(table.rows.get(x).get(z),permitted),out.has(z));
      }
    }
  }
});

test('a time reversal exchanges gains and losses, an exhausted proof remains unknown',()=>{
  const v=[1,2,3],e=[[1,2],[2,3]];
  const first=conditionalRelation(v,e,new Map([[2,[0]]])),next=conditionalRelation(v,e);
  const short=conditionalRelation(v,e,new Map(),{limit:1});
  assert.equal(short.complete,false);assert.equal(changes(short,next,v),undefined);
  assert.deepEqual(changes(first,next,[1,3]),{opened:[[1,3]],lost:[]});
  assert.deepEqual(changes(next,first,[1,3]),{opened:[],lost:[[1,3]]});
  assert.throws(()=>conditionalRelation(v,[[3,4]]));
  assert.throws(()=>conditionalRelation(v,e,new Map([[7,[]]])));
});

test('every truth table for a binary predicate sampled at two times is available',()=>{
  const domain=['n','f','p','a'];
  const sets=timeLaws().map(q=>projectedDomain(domain,['a','f'],['p','a'],q));
  assert.equal(new Set(sets.map(x=>x.join())).size,16);
  assert.deepEqual(sets[0],[]);assert.deepEqual(sets[8],['a']);
  assert.deepEqual(sets[10],['f','a']);assert.deepEqual(sets[12],['p','a']);
  assert.deepEqual(timeLaws().filter(t=>!t.dependsOnFormer&&!t.dependsOnPresent).map(q=>q.index),[0,15]);
  assert.throws(()=>projectedDomain(domain,['?'],[],timeLaws()[0]));
});

test('the anonymous prior can express joint outputs and secondary conditions even without explicit goals',()=>{
  const {all,noGoal}=possibilities(prior().contracts);
  assert.equal(all.report.inputs,207);assert.equal(noGoal.report.inputs,179);
  for(const value of [all,noGoal]){
    assert.equal(value.relations.length,new Set(value.entries.map(x=>x.reference)).size*2);
    assert(value.relations.some(x=>x.source==='occupancy/pose/occupancy/revise'&&x.shared==='pose/tuple'));
    const q=value.entries.find(x=>x.reference==='pose/access/reach/regress').questions.find(t=>t.argument==='blocked');
    assert(q.variesByMembership);
    assert(q.bridges.some(t=>t.source==='command/occupancy/reach/compose'&&t.suggestedBy==='occupancy/access/closure/simulate'));
    assert(q.bridges.every(t=>t.status==='possible'));
  }
});
