// The same projection and the same feedback are examined twice. Only
// permission to retain all explanations of that feedback changes.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,digest,save} from './harness.mjs';
import {verifyStudy} from './scope-verdict.mjs';
import {detail,asset as previous} from './constraint-verdict.mjs';
import {frozenBatch} from './open-batches.mjs';
import {divergence} from './reconstruction-verdict.mjs';
import {names,policies} from './projection-trials.mjs';

export const source='3daa0e839558d73cb02a3d737644c8a21deae80a';
export const asset='docs/unified/evidence/U772b-native.json.gz';
const forecast=e=>e?.proof.forecasts.find(t=>t.change==='conditional-repair');
const observation=e=>e?.review?.reads.find(t=>t.relation==='constraint');
const arrows=t=>t?.possible.flatMap(x=>x.compatible??[x.extent])??[];
const same=(a,b)=>digest(a)===digest(b);
export function support(r){
  const trace=detail(r);
  const decisions=[];
  for(const [i,x]of r.events.entries()){
    const f=forecast(x),o=observation(x);
    if(!f||!o||o.terminal||!o.indistinguishable)continue;
    const y=arrows(f);
    assert(o.indistinguishable.every(t=>y.includes(t)));
    assert(o.extent.every(t=>o.indistinguishable.includes(t)));
    assert.equal(o.narrowedDespiteTie,o.extent.length<o.indistinguishable.length);
    const rev=r.events.slice(i+1).find(u=>u.proof.scope===x.proof.scope&&
      observation(u)?.revision==='effect-scope');
    decisions.push({at:i+1,views:f.possible.length,possible:o.indistinguishable,retained:o.extent,
      charged:x.review.cost.spent,changed:o.changed,nextContrast:rev?r.events.indexOf(rev)+1:null});
  }
  return {opened:trace.openings,selected:trace.turns,decisions};
}
export function contrast(a,b){
  const diff=divergence(a,b);
  let at;
  for(let i=0;i<Math.min(a.events.length,b.events.length);i++){
    const m=a.events[i],r=b.events[i];
    if(same(m,r))continue;
    assert.deepEqual(m.proof,r.proof);
    assert.deepEqual(m.applied,r.applied);
    assert.deepEqual(m.review.cost,r.review.cost);
    const u=observation(m),v=observation(r);
    assert.deepEqual(u.indistinguishable,v.indistinguishable);
    assert.deepEqual(u.changed,v.changed);
    assert.deepEqual(u.pending,v.pending);
    assert(!u.narrowedDespiteTie&&v.narrowedDespiteTie);
    assert.deepEqual(u.extent,u.indistinguishable);
    at=i+1;
    break;
  }
  if(diff)assert(at&&at<diff.at);
  return {revision:at??null,command:diff?.at??null,change:a.won-b.won,
    steps:a.steps.length-b.steps.length};
}
export function results(batch){
  const report=verifyStudy(batch,{source,names,policies,previous,control:'prior',factors:null});
  const archive=read(previous);
  const contrasts={},effects={};
  for(const [code,items]of Map.groupBy(batch.items,t=>t.origin.code)){
    const x=Object.fromEntries(items.map(t=>[t.arm,t.result]));
    const z={};
    for(const [a,b]of [['prior','model'],['early','first']]){
      const ref=archive.items.find(t=>t.arm===b&&t.origin.code===code);
      assert.equal(digest(x[a].events),digest(ref.result.events));
    }
    for(const key of names){
      const s=support(x[key]);
      if(s.opened)(effects[key]??={})[code]=s;
    }
    for(const [a,b]of [['model','ranked'],['first','drop'],['unlinked','neutral'],['silentfirst','silentdrop']])
      z[a]=contrast(x[a],x[b]);
    if(Object.values(z).some(t=>t.revision!=null)||effects.model?.[code]){
      const levels=['drop','ranked','first','model'].map(key=>x[key].won);
      const [base,order,keep,full]=levels;
      contrasts[code]={...z,levels,interaction:full-order-keep+base};
    }
  }
  return {...report,effects,contrasts};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [k,{all:t}]of Object.entries(report.data))
    console.log(k,t.complete,t.won,t.steps,t.maxBranches,t.spent.edges);
  console.log(report.contrasts,report.total,report.audit.filter(t=>!t.direct||!t.stable).map(t=>t.code));
}
