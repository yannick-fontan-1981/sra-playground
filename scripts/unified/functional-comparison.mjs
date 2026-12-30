// Compare admitted trajectories only. Require the native replayer's
// verdict even for losses. The selected command is checked separately
// from the simulated difference and the level credit.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,save,digest} from './harness.mjs';

function receipts(root){
  const baseline=read('docs/unified/evidence/U573f-coverage.json.gz');
  const {manifest,rows,summary}=read(join(root,'panel.json.gz'));
  const proof=read(join(root,'checked.json.gz'));
  const members=baseline.members.map(m=>m.code).sort();
  assert.equal(members.length,60);
  assert.equal(manifest.view,'native');
  assert.deepEqual(rows.map(r=>r.code).sort(),members);
  assert.deepEqual(proof.runs.map(r=>r.code).sort(),members);
  assert.equal(proof.executed,summary.gestures);
  for(const row of rows){
    const run=proof.runs.find(t=>t.code===row.code);
    assert.equal(row.hash,digest(row.steps));
    assert.equal(row.hash,run.hash);
    assert.equal(row.won,run.won);
    assert.equal(row.steps.length,run.count);
    row.physical=run.physical;
  }
  return {root,manifest,rows,summary,proof:digest(proof)};
}
const act=t=>[t.action,t.point?.x??null,t.point?.y??null];
function compare(a,b){
  const out={won:b.won-a.won,actions:b.steps.length-a.steps.length,
    identical:b.hash===a.hash,physical:b.physical===a.physical};
  let first;
  for(let i=0;i<Math.min(a.steps.length,b.steps.length);i++){
    if(digest(act(a.steps[i]))!==digest(act(b.steps[i]))){
      first={at:i+1,level:a.steps[i].level,earlier:act(a.steps[i]),now:act(b.steps[i])};
      break;
    }
    assert.equal(a.steps[i].after,b.steps[i].after);
  }
  return {...out,...first&&{first}};
}
const lift=(stats,v)=>{
  for(const [k,n] of Object.entries(v)){
    assert(Number.isSafeInteger(n)&&n>=0);
    stats[k]=k==='peak'||k==='peakAttempts'?Math.max(stats[k]??0,n):(stats[k]??0)+n;
  }
};
function inspect(row,root,original){
  const {receipt:r,sha256}=read(join(root,row.code+'.json.gz'));
  assert.equal(digest(r),sha256);
  assert.equal(digest(r.steps),row.hash);
  assert.equal(row.code,r.code);
  const stats=r.unified.knowledge.factored.functionalReturn;
  assert(stats);
  const trace=[],marks=[],conflicts=[],reading={};
  for(const [i,t] of r.unified.decisions.entries()){
    const q=t.modeling?.question,p=q?.inference?.resumption;
    if(!p)continue;
    const step=r.steps[i];
    const receipt=t.modelReceipt?.inference;
    const proposal={level:step.level,at:i+1,relation:q.relation,action:act(step),outcome:t.outcome,
      received:receipt?.ok};
    if(p.adopted&&receipt?.ok===false){
      const f=q.inference;
      conflicts.push({...proposal,index:p.index,before:f.before,forecast:f.projection,receipt});
    }
    if(p.note){
      const {attempts,cost,cut,changes}=p.note;
      lift(reading,{peakAttempts:attempts,plans:1,cut:Number(cut),projections:cost});
      if(changes.length)trace.push({...proposal,note:p.note,adopted:p.adopted});
    }
    if(p.changed)marks.push({...proposal,index:p.index});
  }
  return {code:row.code,hash:row.hash,physical:row.physical,steps:row.steps.length,levels:row.cost,
    ...compare(original,row),trace,marks,conflicts,stats,reading};
}
export function compareReturns(first,folders){
  const baseline=receipts(first),known=read('docs/unified/evidence/U573f-coverage.json.gz');
  assert.equal(known.proof,baseline.proof);
  const results=[];
  for(const root of folders){
    const {manifest,rows,summary,proof}=receipts(root);
    const cases=[],stats={},reading={},relations={};
    for(const row of rows){
      const original=baseline.rows.find(t=>t.code===row.code);
      const item=inspect(row,root,original);
      cases.push(item);lift(stats,item.stats);lift(reading,item.reading);
      for(const t of item.marks){
        const r=relations[t.relation]??={changed:0,received:0,confirmed:0};
        r.changed++;
        r.received+=Number(t.received===true);
        r.confirmed+=Number(['confirmed','credit'].includes(t.outcome));
      }
    }
    const totals={earlier:cases.filter(t=>t.actions<0).length,later:cases.filter(t=>t.actions>0).length,
      same:cases.filter(t=>t.identical).length,changed:cases.filter(t=>t.first).length,
      lost:cases.filter(t=>t.won<0).length,
      direct:cases.filter(t=>t.first&&t.marks.some(e=>e.at===t.first.at)).length,
      gestures:summary.gestures-known.summary.gestures};
    results.push({manifest,summary,proof,totals,stats,reading,relations,cases});
  }
  assert(results.every(t=>t.manifest.source===results[0].manifest.source));
  return {reference:{manifest:baseline.manifest,proof:baseline.proof,summary:baseline.summary},results};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [output,first,...folders]=process.argv.slice(2);
  assert(output&&first&&folders.length);
  const report=compareReturns(first,folders);
  save(output,report);
  for(const {manifest,summary,totals,relations,stats} of report.results)
    console.log(JSON.stringify({policy:manifest.policy,summary,totals,relations,stats}));
}
