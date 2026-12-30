// Retain only a tree of anonymous tests for one split. Neither the
// membership of the split nor a trace is available to the playing agent.
import assert from 'node:assert/strict';
import {read,evidence,digest,save} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {successes} from './admitted-games.mjs';
import {collect,model} from './rank-participants.mjs';
import {estimate} from '../../src/gsa/factors/learn-circumstances.mjs';

export function compile(){
  const {identities,cohorts}=read(evidence+'U28-bank.json.gz');
  const {sets}=exclusions(identities);
  const {worlds,parents}=collect(),sources=worlds.map(w=>w.code).sort();
  assert(sources.every(v=>successes.includes(v)));
  const prior=read(evidence+'U557d-recipients.json.gz');
  assert.deepEqual(prior.summary.parents,parents);
  assert.equal(prior.summary.proof,digest({records:prior.records,folds:prior.folds}));
  let verified=0;
  const folds=cohorts.map(({test})=>{
    const donors=sources.filter(s=>test.every(code=>!sets.get(code).has(s)));
    const candidates=worlds.filter(w=>donors.includes(w.code));
    const tree=model(candidates,'SRH');
    const previous=prior.folds.find(f=>f.test.some(k=>test.includes(k)));
    assert.deepEqual(donors,previous.train.slice().sort());
    assert.equal(digest(tree),digest(previous.trees.SRH));
    for(const w of worlds.filter(w=>test.includes(w.code))){
      const {questions}=prior.records.find(t=>t.code===w.code);
      for(const [j,q]of w.questions.entries()){
        assert.equal(questions[j].i,q.i);
        assert.equal(questions[j].claims.length,q.claims.length);
        for(const [k,c]of q.claims.entries()){
          const expected=questions[j].claims[k];
          assert.equal(expected.d,c.d);assert.equal(expected.id,c.id);
          assert.equal(estimate(tree,c.facts),expected.scores.SRH);verified++;
        }
      }
    }
    return {test,donors,models:tree,hash:digest(tree)};
  });
  assert.equal(verified,prior.summary.groups.all.response.total);
  assert.deepEqual(folds.flatMap(f=>f.test).sort(),identities.map(t=>t.code).sort());
  return {folds,verified,parent:prior.summary.proof,exclusions:digest(identities),
    protocol:digest(read(evidence+'U559a-protocol.json'))};
}
if(import.meta.main){
  const data=compile();
  console.log('verified',data.verified,data.folds.map(t=>[t.test.length,t.donors.length]));
  if(process.argv.includes('--save'))save(evidence+'U559b-roles.json.gz',data);
}
