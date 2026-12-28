import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,sum,matchSet,digest} from './harness.mjs';
import {packView,validateProfiles} from './success-reuse.mjs';

const policy='counted-factoredcontingent';
const clients=['CONN','MIND','REGN'];
const path=evidence+'U219c-replies.json.gz';
const original=read(evidence+'U215c-reuse.json.gz'),extra=read(evidence+'U217e-paired.json.gz');
const origin=[original,extra].map(t=>digest(t));
export function compare(block=read(path)){
  const {views,profiles}=block;
  const source=views[0].manifest.source;
  assert.deepEqual(block.origin,origin);
  matchSet(profiles,clients);validateProfiles(views[0],profiles);
  assert.deepEqual(views.map(v=>v.manifest.view),['native','combined']);
  const tests=views.flatMap(({manifest,receipts},i)=>{
    assert.equal(manifest.source,source);assert.equal(manifest.policy,policy);
    matchSet(receipts.map(t=>t.proof),clients);
    return receipts.map(({proof,audit,cpuUs,opening,levels})=>{
      const {code,view}=proof;
      const prior=extra.find(t=>t.row.code===code&&t.row.view===view&&t.row.policy===policy);
      const ref=prior?{...prior.row,proof:prior.proof}:original.views[i].receipts.find(t=>t.proof.code===code);
      assert.equal(view,manifest.view);assert.equal(opening,ref.opening);
      assert.equal(levels,ref.levels);assert.equal(proof.won,levels);
      return {code,view,levels,count:proof.count,cpu:[ref.cpuUs,cpuUs],samePath:proof.hash===ref.proof.hash,
        sameDecision:audit===ref.audit,samePhysics:proof.physical===ref.proof.physical};
    });
  });
  const users=profiles.map(({code,calls})=>{
    assert(calls['opportunity/contingentPlan']>0);
    return {code,calls:calls['opportunity/contingentPlan'],replies:calls['contests/replyPlan']??0};
  });
  return {source,users,levels:sum(tests,t=>t.levels),actions:sum(tests,t=>t.count),
    cpuMs:[0,1].map(i=>Math.round(sum(tests,t=>t.cpu[i])/1000)),tests,
    identical:tests.filter(t=>t.sameDecision&&t.samePath&&t.samePhysics).length};
}
if(import.meta.main){
  const dir=process.argv[2];
  if(dir){
    const views=['native','combined'].map(v=>packView(dir,v,'U219c',clients,policy));
    const profiles=clients.map(c=>read(join(dir,'U219c-measure',c+'.json.gz')));
    const block={views,profiles,origin};
    compare(block);save(path,block);
  }
  const {tests,...summary}=compare();
  console.log(summary);
}
