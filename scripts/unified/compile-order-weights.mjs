import assert from 'node:assert/strict';
import {digest,evidence,save,read} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {successes} from './admitted-games.mjs';
import {include} from './predict-order.mjs';
import {fitOrders} from '../../src/gsa/factors/order-contrast.mjs';
import {orderVocabulary,packOrder,unpackOrder} from '../../src/gsa/factors/order-weights.mjs';

export function compile(){
  const a=read(evidence+'U496b-readings.json.gz'),b=read(evidence+'U493b-schedules.json.gz');
  const {trials,summary}=read(evidence+'U496c-comparisons.json.gz'),p=read(evidence+'U496a-protocol.json');
  assert.equal(summary.proof,digest(trials));
  assert.deepEqual([digest(a.records),digest(b.all)],summary.parents);assert.equal(digest(p),summary.protocol);
  const data=include(a.records,b.all);
  assert.deepEqual(data.map(t=>t.code).sort(),successes);
  const {cohorts,identities}=read(evidence+'U28-bank.json.gz');
  const {sets}=exclusions(identities);assert.equal(summary.exclusions,digest(identities));
  const folds=cohorts.map(({test})=>{
    const pool=data.filter(w=>test.every(code=>!sets.get(code).has(w.code)));
    const donors=pool.map(w=>w.code);
    assert(donors.length>0);
    for(const t of trials)if(test.includes(t.code))assert.deepEqual(t.pool,donors);
    const table=fitOrders(pool.map(t=>t.weights),p.priorWeight);
    const models=packOrder(table),unpacked=unpackOrder(models);
    for(const [k,v]of table)assert.equal(unpacked.get(k)??0,v||0);
    return {test,donors,models,hash:digest(models)};
  });
  const tested=folds.flatMap(t=>t.test);
  assert.equal(tested.length,138);assert.equal(new Set(tested).size,138);
  return {source:summary.proof,vocabulary:digest(orderVocabulary),folds};
}
if(import.meta.main){
  const result=compile();
  save(evidence+'U497b-weights.json.gz',result);
  console.log(JSON.stringify(result.folds.map(t=>[t.test.length,t.donors.length,t.models.length])));
}
