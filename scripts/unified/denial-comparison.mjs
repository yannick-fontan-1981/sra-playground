// Analysis on the fixed, already exposed development rosters only.
// No identity or threshold from this script enters a decision.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,digest,save} from './harness.mjs';
import {collect,contrast,interaction} from './factored-results.mjs';
import {successes} from './admitted-games.mjs';
import {planEvidence} from '../../src/gsa/factors/plan-evidence.mjs';

export const pairs=[["observeddenials","U599c"],["scopeddenials","U599d"],["anchoreddenials","U599e"],["continueddenials","U599f"],["sustaineddenials","U599g"],["promptdenials","U599h"],["unbounddenials","U599i"]];
const prefix='counted-factored';
const base='docs/unified/evidence/';
const action=({action,point})=>[action,point?.x,point?.y];
const hash=t=>digest({view:t.view,seed:t.seed,opening:t.opening,levels:t.levels,memory:t.memoryDigest});
const fields=['total','issued','proposed','denied','diverted','invoked','avoided','held','silent','distinct',
  'knownBindings','stableBindings','sustained','localOnly','alternateOnly','together','expired','changed','kept','win'];
const add=rows=>Object.fromEntries(fields.map(k=>[k,rows.reduce((s,t)=>s+t.denials[k],0)]));
function witnesses(decisions,claim,i,steps){
  const records=new Map();
  for(const [j,x] of decisions.slice(0,i).entries()){
    if(steps[j].level!==steps[i].level)continue;
    const q=x.modeling?.question,h=q?.hypotheses,a=x.modelReceipt?.observed;
    if(!h||!a||q.relation!==claim.relation)continue;
    const previous=j?steps[j-1].after:null;
    const evidence=planEvidence({relation:q.relation},h,a);
    if(evidence.primary.some(t=>t.satisfied)||!evidence.primary.some(t=>t.relation===claim.pledge))continue;
    for(const w of claim.witnesses){
      if(w.ref!==x.source)continue;
      const local=q.referenceFrame?.command;
      const c=local??{action_ref:'ACTION'+steps[j].action,data:steps[j].point};
      const key=c.action_ref.slice(6)+(c.data?.x!=null?'@'+[c.data.x,c.data.y].join(','):'');
      if(key!==w.input||previous&&previous!==steps[j].after)continue;
      records.set(w.input,j);
    }
  }
  return claim.witnesses.map(w=>records.get(w.input));
}

function resolve(folder,t){
  const q=read(join(folder,t.code+'.json.gz')).receipt;
  const denials=t.learning.denials;
  const tests=t.intents.flatMap((x,i)=>{
    if(!x.denial)return [];
    const w=x.denial;
    const indices=witnesses(q.unified.decisions,w,i,t.steps);
    assert.equal(indices.length,new Set(indices).size);
    for(const j of indices){
      assert(j>=0&&j<i);
      assert.equal(t.steps[j].after,j?t.steps[j-1].after:t.opening);
    }
    return [{i,indices,claim:w,answer:x.denialReading,step:t.steps[i]}];
  });
  assert.equal(tests.filter(t=>t.claim.active).length,denials.invoked);
  assert.equal(tests.filter(t=>t.claim.active&&t.claim.different).length,denials.avoided);
  assert.equal(tests.filter(t=>t.answer?.issued&&t.answer?.credit).length,denials.win);
  assert.equal(denials.issued+denials.interrupted,denials.total);
  return {code:t.code,won:t.won,steps:t.steps.length,cpu:t.cpuUs,input:hash(t),hash:t.hash,denials,tests};
}

export function compare(folders,roster){
  const active=roster.slice().sort();
  assert.deepEqual(active,roster.length===2?['CATL','ISOS']:successes);
  // The caller must supply the full requested roster, already checked by
  // the native replayer. Do not open a partial or a masked cohort.
  const source=read(base+'U596e-admissions.json.gz').data;
  const arms=folders.map(folder=>{
    const roster=read(join(folder,'checked.json.gz')).runs.map(r=>r.code).sort();
    assert.deepEqual(roster,active);
    return collect(folder);
  });
  const first=arms[0],summaries=[];
  for(const [i,arm]of arms.entries()){
    assert.equal(arm.manifest.source,first.manifest.source);
    assert.equal(arm.manifest.fingerprint,first.manifest.fingerprint);
    assert.equal(arm.manifest.view,'native');
    const results=arm.rows.map(t=>{
      const control=first.rows.find(r=>r.code===t.code);
      assert.equal(hash(t),hash(control));
      if(!i)assert.equal(t.hash,source.find(x=>x.code===t.code).hash);
      return resolve(folders[i],t);
    });
    const changes=contrast(first,arm).changes.filter(t=>t.divergence);
    for(const t of changes){
      assert.notDeepEqual(action(t.left.step),action(t.right.step));
      const l=t.left.intent.denial,r=t.right.intent.denial;
      assert(r?.active);
      if(l)assert.equal(l.candidate,r.candidate);
    }
    const {finished,won,gestures,cpuUs,undo,reset}=arm.summary;
    summaries.push({policy:arm.manifest.policy,proof:arm.proof,finished,won,gestures,cpuUs,undo,reset,
      marks:add(results),results,changes});
  }
  return {source:first.manifest.source,fingerprint:first.manifest.fingerprint,summaries};
}
export function crossed(root){
  const folders=pairs.map(([id,tag])=>join(root,tag+'-development','native',prefix+id));
  const report=compare(folders,['CATL','ISOS']);
  for(const [i,r]of report.summaries.entries())assert.equal(r.policy,prefix+pairs[i][0]);
  const factorial=interaction(...folders.slice(1,5).map(f=>collect(f)));
  return {...report,factorial};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,target,control,active]=process.argv.slice(2);
  const v=control?compare([control,active],successes):crossed(root);
  if(target)save(target,v);
  for(const r of v.summaries)console.log(r.policy,r.won,r.gestures,r.changes.length,r.marks.diverted,r.marks.avoided,r.marks.sustained);
  if(v.factorial)console.log('interaction',v.factorial.levels,v.factorial.games);
}
