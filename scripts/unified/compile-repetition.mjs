import assert from 'node:assert/strict';
import {digest,evidence,save,read} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {successes} from './admitted-games.mjs';
import {learn} from './anticipate-reuse.mjs';
import {estimate} from '../../src/gsa/factors/learn-circumstances.mjs';

export function compile(){
  const {identities,cohorts}=read(evidence+'U28-bank.json.gz');
  const {sets}=exclusions(identities);
  const source=read(evidence+'U518b-anticipation.json.gz');
  const a=read(evidence+'U518c-reuse.json.gz'),p=read(evidence+'U518a-protocol.json');
  assert.equal(digest(source.records),source.summary.proof);
  assert.equal(a.summary.parent,source.summary.proof);
  assert.deepEqual(source.records.map(w=>w.code).sort(),successes);
  const fitted=learn(source.records,p,identities);
  assert.equal(a.summary.proof,digest(fitted));
  let verified=0;
  const folds=cohorts.map(({test})=>{
    const donors=successes.filter(d=>test.every(c=>!sets.get(c).has(d)));
    const group=fitted.groups.find(g=>g.test.some(c=>test.includes(c)));
    assert.deepEqual(group.train.slice().sort(),donors);
    const models=Object.fromEntries(['repeat','reply','inverse'].map(k=>[k,group.trees[k]]));
    for(const w of source.records.filter(t=>test.includes(t.code))){
      const hold=a.answers.find(t=>t.code===w.code);
      for(const [j,{i,facts}]of w.items.entries()){
        const t=hold.results[j];assert.equal(t.i,i);
        for(const k in models)assert.equal(estimate(models[k],facts,4),t.scores[k+4]);
        verified++;
      }
    }
    console.log(test.length,donors.length,verified);
    return {donors,test,models,hash:digest(models)};
  });
  assert.equal(verified,a.summary.all.n);
  assert.equal(new Set(folds.flatMap(t=>t.test)).size,138);
  return {folds,verified,parent:a.summary.proof,protocol:digest(read(evidence+'U527a-protocol.json')),
    exclusions:digest(identities)};
}
if(import.meta.main){
  const data=compile();
  if(process.argv.includes('--save'))save(evidence+'U527b-trees.json.gz',data);
}
