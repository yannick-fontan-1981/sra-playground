import test from 'node:test';
import assert from 'node:assert/strict';
import {prior,projection} from '../../scripts/unified/widening-prior.mjs';
import {folds,protectedInput,assess,scramble} from '../../scripts/unified/widening-holdout.mjs';
import {catalogue} from '../../src/gsa/factors/possible-analogies.mjs';

const {contracts}=prior();
test('the compiler has four fields, cannot touch evidence or names, and survives complete metadata erasure',()=>{
  let outside=0;
  const unreadable=contracts.map((row,i)=>{
    const v={...row};
    for(const k of ['name','code','definition','result','level','oracle','score','identity','image'])
      Object.defineProperty(v,k,{enumerable:true,get:()=>{outside++;throw Error('forbidden '+i)}});
    return v;
  });
  assert.deepEqual(protectedInput(unreadable),contracts);
  assert.deepEqual(projection(unreadable.reverse()),contracts);
  assert.equal(outside,0);
});
test('neither a reversed link nor any of the duplicates survives a withdrawal',()=>{
  const split=folds(contracts),id=t=>[t.from,t.to].sort().join('/');
  assert.equal(split.length,123);
  const unique=catalogue(contracts).map(t=>t.law);
  assert.deepEqual(split.flatMap(t=>t.withheld.map(x=>x.law)).sort(),unique);
  for(const {training,withheld} of split){
    const port=id(withheld[0].contract);
    assert(withheld.every(t=>id(t.contract)===port));
    assert(training.every(c=>id(c)!==port));
    assert.equal(training.length+withheld.length,unique.length);
  }
  let calls=0;
  const report=assess(contracts,(...args)=>{
    calls++;assert.equal(args.length,1);
    for(const item of args[0])assert.deepEqual(Object.keys(item),['from','to','formula','method']);
    return {reachable:new Map(),list:[]};
  });
  assert.equal(report.exact,0);assert.equal(calls,split.length);
});
test('the control preserves typed adjacency and the frequency of each method paired with each operator',()=>{
  const graph=xs=>catalogue(xs).map(t=>t.x+'>'+t.y).sort();
  const counts=xs=>catalogue(xs).map(t=>t.contract.formula+'/'+t.contract.method).sort();
  for(let seed=1;seed<=64;seed++){
    const other=scramble(contracts,seed);
    assert.equal(other.length,204);
    assert.deepEqual(graph(other),graph(contracts));
    assert.deepEqual(counts(other),counts(contracts));
    assert.notDeepEqual(catalogue(other),catalogue(contracts));
  }
});
