import assert from 'node:assert/strict';
import {digest,evidence,save,read} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {successes} from './admitted-games.mjs';
import {predicates} from '../../src/gsa/factors/contribution-table.mjs';
import {encodeReceiver,decodeReceiver} from '../../src/gsa/factors/recipient-model.mjs';
import {groupOptions,trainingWorld,fit} from './conditional-recipients.mjs';

// All demonstrated pairs. No access to the outcomes of their swaps.
export function compile(){
  const {cohorts,identities}=read(evidence+'U28-bank.json.gz');
  const p=read(evidence+'U505a-protocol.json');
  const {data,summary}=read(evidence+'U503b-candidates.json.gz');
  assert.equal(summary.proof,digest(data));
  assert.deepEqual(data.map(w=>w.code).sort(),successes);
  const {sets}=exclusions(identities);
  const prepared=data.map(w=>({code:w.code,train:trainingWorld(w.items.map(t=>
    groupOptions(t.options,t.label,'observed')))}));
  const folds=cohorts.map(({test})=>{
    const pool=prepared.filter(t=>test.every(c=>!sets.get(c).has(t.code)));
    const donors=pool.map(w=>w.code);assert(donors.length>0);
    const {model,...audit}=fit(pool.map(t=>t.train),p);
    const models=encodeReceiver(model),check=decodeReceiver(models);
    assert.deepEqual(model,check);
    console.log('donors',donors.length,'features',models.length,'objective',audit.start,audit.best);
    return {test,donors,models,hash:digest(models),trained:digest([...model]),audit};
  });
  const targets=folds.flatMap(t=>t.test);
  assert.equal(targets.length,138);assert.equal(new Set(targets).size,138);
  for(const f of folds)assert(f.test.every(t=>!f.donors.includes(t)));
  return {source:summary.proof,exclusions:digest(identities),vocabulary:digest(predicates),procedure:digest(p),folds};
}
if(import.meta.main){
  const weights=compile();
  if(process.argv.includes('--save'))save(evidence+'U506b-weights.json.gz',weights);
}
