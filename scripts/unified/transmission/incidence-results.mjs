// Cross-check the forward and withdrawal experiments against the same
// sealed reference. A changed command needs a common public prefix.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest} from '../harness.mjs';
import {asset as isolated,identical} from './audit.mjs';
import {paired,contrast,focus} from './incidence.mjs';
import {checkedReport,prior,analyze,by,stats} from './impact.mjs';
export const source='3481dc446f5dedfc9e0e0b435a2fd8db53d8855f';
export const outputs=['docs/unified/evidence/U853b-cases.json.gz','docs/unified/evidence/U853b-general.json.gz'];

export function targeted(batch){
  const {groups,report}=analyze(batch,{arms:contrast,codes:focus,source,reference:prior(isolated)});
  const read=k=>by(groups,k,'CATR');
  const scores=Object.keys(contrast).map(k=>read(k).won);
  assert.deepEqual(scores,[0,0,0,6,0,3,6,6,6,0,1,6,6,1,6,0,0,0,0,3]);
  for(const c of focus){
    const counts=['joined','spatial','numeric','baseline'].map(k=>by(groups,k,c).won);
    assert.equal(counts[0]-counts[1]-counts[2]+counts[3],c==='CATR'?6:0);
  }
  const q=k=>read(k).events[0].proof;
  assert.equal(q('late').acquisition.formation.start,5);
  assert(!q('late').acquisition.consultation.proof.permission);
  assert.equal(read('unreserved').events.at(-1).proof.lack,'comparison-unavailable');
  return report;
}
export function general(batch){
  const reference=prior(isolated);
  const {groups,report}=analyze(batch,{arms:paired,source,reference});
  const base=new Map(groups.get('empty').map(t=>[t.code,t]));
  for(const r of groups.get('active'))identical(r,by(groups,'restart',r.code));
  const r=by(groups,'active','CATR');
  assert.deepEqual(r.cost,[3,4,5,6,7,8]);
  const p=r.events[0].proof,b=by(groups,'passive','CATR').events[0].proof;
  assert.equal(digest(p.acquisition),digest(b.acquisition));
  assert.equal(digest(p.candidates),digest(b.candidates));
  assert.equal(p.decision.preferred,b.decision.preferred);
  assert.notEqual(p.decision.chosen,b.decision.chosen);
  assert.equal(p.cost.branches,b.cost.branches);
  assert.equal(p.cost.spent.edges-b.cost.spent.edges,3);
  const readings=r.events.flatMap(e=>e.review.reads.filter(t=>t.relation==='registration'));
  assert.equal(readings.length,33);
  assert.equal(readings.filter(t=>t.status==='confirmed').length,27);
  assert.equal(readings.filter(t=>t.terminal&&t.status==='unmeasured').length,6);
  for(const e of r.events){
    assert(e.proof.command&&e.proof.acquisition.consultation.proof.permission);
    const p=e.proof.project;
    assert.equal(p.effect,'conform');
    assert(p.basis[0].readings.every(v=>v.every((x,j)=>{
      const target=e.proof.requests.find(t=>t.rel==='registration').information.requirements[j];
      return target==null||x===target;
    })));
  }
  report.matched=stats(groups.get('active'),base);
  return report;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [which,root]=process.argv.slice(2);
  if(!which||which==='contrast')checkedReport(outputs[0],root,contrast,focus,targeted);
  if(!which||which==='paired')checkedReport(outputs[1],root,paired,undefined,general);
}
