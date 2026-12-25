// Independently reconstruct every conditional credit forecast from the
// chosen public actions, level boundaries and a checked native replay.
// A route that was never followed cannot be certified retrospectively.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,save,digest} from './harness.mjs';
import {collect} from './factored-results.mjs';

const matches=(t,d)=>Array.isArray(d)?t.action===6&&t.point?.x===d[0]&&t.point?.y===d[1]:t.action===d;
export function compare(steps,won,i,path){
  assert(path?.length>0&&matches(steps[i],path[0]));
  for(let j=0;j<path.length;j++){
    const t=steps[i+j];
    if(!t)return {status:'unresolved',taken:j};
    if(!matches(t,path[j]))return {status:'diverged',taken:j};
    const credit=t.level<=won&&steps[i+j+1]?.level!==t.level;
    if(credit||j+1===path.length)
      return {status:credit&&j+1===path.length?'verified':'refuted',taken:j+1};
  }
}
export function audit(row,decisions){
  const {steps,won}=row;
  const counts={issued:0,verified:0,refuted:0,diverged:0,unresolved:0};
  const verdict=new Map();
  for(const [i,d] of decisions.entries())for(const v of d.modelReceipt?.prospects??[]){
    assert(!verdict.has(v.id));
    verdict.set(v.id,{...v,index:i});
  }
  const attempts=[],opened=[],events=[],revisions=[];
  const opinions={read:0,used:0,immediateCredit:0,opposed:0};
  for(const [i,d] of decisions.entries()){
    const s=steps[i],q=d.modeling?.question,p=q?.prospect;
    if(!i||s.level!==steps[i-1].level)
      opened.push({at:i,level:s.level,won:s.level<=won});
    opened.at(-1).length=i+1-opened.at(-1).at;
    const correction=d.modelReceipt?.spatial?.revision;
    if(correction)revisions.push({at:i,level:s.level,...correction});
    if(q?.purpose){
      opinions.read++;
      if(q.purpose.gain){
        opinions.used++;
        if(q.purpose.gain<0)opinions.opposed++;
        if(s.level<=won&&steps[i+1]?.level!==s.level)opinions.immediateCredit++;
      }
    }
    if(!p)continue;
    assert.equal(q.steps.length,p.length);
    const check=compare(steps,won,i,q.steps);
    counts.issued++;counts[check.status]++;
    const v=verdict.get(p.id);
    if(check.status==='unresolved')assert(!v);
    else{
      assert(v);
      assert.equal(v.status,check.status);assert.equal(v.taken,check.taken);
      assert.equal(v.index,i+v.taken-Number(v.status!=='diverged'));
      assert.equal(!!v.proof,v.status!=='diverged');
      verdict.delete(p.id);
    }
    const claim={at:i,level:s.level,basis:p.basis,length:p.length,...check};
    attempts.push(claim);
    const opening=opened.at(-1);
    if(opening.at===i)opening.first={...claim,path:q.steps};
    if(!opening.longest&&v?.status==='verified')opening.longest=claim;
    for(const [j,t] of q.hypotheses.entries()){
      if(!['exchange','link','completion','exhausted','distinct-contacts'].includes(t.relation))continue;
      const y=d.modelReceipt.observed[j];
      events.push({at:i,level:s.level,relation:t.relation,expected:t.expect,actual:y.actual,matched:y.matched});
    }
  }
  assert.equal(verdict.size,0);
  assert.deepEqual(counts,row.learning.prospects);
  return {counts,opened,events,...opinions.read&&{opinions},...revisions.length&&{revisions},attestation:digest(attempts)};
}
export function inspectPlans(folder){
  const group=collect(folder);
  const rows=group.rows.map(row=>{
    const d=read(join(folder,row.code+'.json.gz')).receipt.unified.decisions;
    const {code,won,levels,view,hash}=row;
    return {code,won,levels,view,hash,...audit(row,d)};
  });
  const total={};
  for(const r of rows)for(const [k,n] of Object.entries(r.counts))total[k]=(total[k]??0)+n;
  const starts=rows.flatMap(r=>r.opened);
  return {manifest:group.manifest,proof:group.proof,summary:group.summary,rows,total,
    starts:starts.length,proposed:starts.filter(x=>x.first).length,
    exact:starts.filter(x=>x.first?.status==='verified').length,
    won:starts.filter(x=>x.won).length};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,...inputs]=process.argv.slice(2);
  const records=inputs.map(inspectPlans);
  for(const x of records)console.log(x.manifest.policy,x.manifest.view,x.won,
    x.proposed,x.exact,x.summary.gestures);
  save(out,records);
}
