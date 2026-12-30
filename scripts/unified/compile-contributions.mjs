import assert from 'node:assert/strict';
import {read,evidence,digest,save} from './harness.mjs';
import {compress,lookup,predicates} from '../../src/gsa/factors/contribution-table.mjs';
import {successes} from './admitted-games.mjs';

export function compile(){
  const {cohorts}=read(evidence+'U28-bank.json.gz');
  const {summary,models,records}=read(evidence+'U446b-transfer.json.gz');
  assert.equal(summary.modelProof,digest(models));assert.equal(summary.proof,digest(records));
  const folds=cohorts.map(({test},i)=>{
    const using=records.filter(t=>t.fold===i);
    const indexes=[...new Set(using.map(t=>t.index))];
    assert.equal(indexes.length,1);
    const {trained,inputs}=models[indexes[0]];
    assert(inputs.every(t=>successes.includes(t)&&!test.includes(t)));
    const modelsForTest=compress(trained.joint.rules);
    lookup(modelsForTest);
    return {test,donors:inputs,models:modelsForTest,hash:digest(modelsForTest)};
  });
  assert.equal(new Set(folds.flatMap(t=>t.test)).size,138);
  assert.equal(folds.flatMap(t=>t.test).length,138);
  return {source:summary.modelProof,signature:digest(predicates),folds};
}
if(import.meta.main){
  const result=compile();
  save(evidence+'U447a-weights.json.gz',result);
  console.log(result.folds.map(t=>[t.test.length,t.donors.length,t.models.length]));
}
