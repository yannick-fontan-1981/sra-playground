// Examiner for the common contact convention and the forward confirmation
// that must follow a backward accessibility argument.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {settings} from './access-baseline.mjs';
import {play} from './continuous-play.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {summarize,verifyComparison} from './project-comparison.mjs';
import {policies} from './project-occasions.mjs';

export const groups={
  "diagrams": [
    "joint",
    "axis",
    "reverse",
    "frame",
    "directFrame",
    "local",
    "permissive",
    "noStripes",
    "retry",
    "longer",
    "framedFlat"
  ],
  "native": [
    "joint",
    "frame",
    "directFrame"
  ],
  "extended": [
    "joint",
    "frame",
    "directFrame"
  ]
};

async function verifyContacts(r,sequence){
  const options={...settings,composeAccess:true,exportAccess:true,functional:true,
    recoverFunctions:true,publishInquiry:true,groundInquiry:true,...policies.frame};
  const row=await play(r.code,{view:r.view,mode:'solo',factory:()=>createLearner(options)});
  assert.equal(row.hash,r.hash);
  assert.deepEqual(row.steps,sequence);
  const links=[];
  for(const [i,d] of row.decisions.entries()){
    const p=d.before.candidate.proof,t=d.replyA;
    const live=p.evidence.alternatives.filter(a=>a.live);
    const rival=live.find(a=>a.reading.kind==='other-contact');
    if(!rival&&!t.revision)continue;
    const prior={state:i?row.steps[i-1].after:r.opening,live,proposed:d.before.candidate.command,
      preferred:p.preferred,role:p.role,turn:p.at,beliefs:p.laws};
    const after={step:row.steps[i],credit:d.credit,observed:t.actual,survivors:t.survivors,
      type:t.status,updated:t.revision,prior:t.prior,left:t.left};
    links.push({i:i+1,prior,seal:digest(prior),after});
  }
  return {hash:r.hash,proof:row.proof,view:r.view,links};
}
export async function supplyComparison(root,set){
  assert(Object.hasOwn(groups,set));
  const defs=Object.fromEntries(groups[set].map(k=>[k,{root}]));
  const record=summarize('supplier-frames',set,defs,['joint','frame','axis']);
  assert.equal(new Set(Object.values(record.sources)).size,1);
  const a=record.arms;
  if(set==='diagrams'){
    const contrasts=[];
    for(const r of a.frame.records)contrasts.push(await verifyContacts(r,record.sequences[r.hash]));
    record.contrasts=contrasts;
    record.interaction=a.frame.metrics.won-a.axis.metrics.won-a.reverse.metrics.won+a.joint.metrics.won;
  }else{
    const reference=read('docs/unified/evidence/U651'+(set==='native'?'b':'d')+'-projects.json.gz');
    for(const [i,t]of a.joint.records.entries()){
      const old=reference.arms.joint.records[i];
      assert.deepEqual([t.code,t.view,t.opening,t.hash],[old.code,old.view,old.opening,old.hash]);
    }
  }
  verifyComparison(record);
  return record;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,set,output]=process.argv.slice(2);
  assert(output&&!existsSync(output));
  const report=await supplyComparison(root,set);
  for(const [k,v]of Object.entries(report.arms))
    console.log(k,v.metrics.won,v.metrics.actions,v.metrics.maxBranches);
  save(output,report);
}
