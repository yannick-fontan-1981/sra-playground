// Independently reconstruct every conditional credit forecast from the
// chosen public actions, level boundaries and a checked native replay.
// A route that was never followed cannot be certified retrospectively.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,save,digest} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {verifyRewrite} from './verify-rewrite.mjs';
import {auditExpression} from './verify-expression.mjs';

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
// A complete paired trial has six paid commands, including the original
// preparation. Check both returns, the reproduction of A and both B's
// against the independently replayed public hashes.
export function experiments(row,decisions){
  const {steps,opening}=row;
  const same=(a,b)=>a.action===b.action&&a.point?.x===b.point?.x&&a.point?.y===b.point?.y;
  const evidence=[],reuse=[];
  for(const [i,d] of decisions.entries()){
    const q=d.modeling?.question;
    if(q?.practice){
      const receipt=d.modelReceipt.experiment;
      assert(receipt.reapplied);
      const trial=evidence.find(e=>decisions[e.start].source===q.practice.source);
      assert(trial&&trial.start+5<i);
      reuse.push({at:i,from:trial.start,renewed:receipt.renewed});
    }
    const t=q?.experiment;
    if(t?.stage!=='together')continue;
    const start=i-5;
    assert(start>=0);
    const [a,back,b,rewind,repeat,last]=steps.slice(start,i+1);
    const expected=start?steps[start-1].after:opening;
    assert.equal(a.level,last.level);
    assert.equal(t.source,decisions[start].source);
    for(const [delta,phase] of [[2,'alone'],[4,'reproduce'],[5,'together']]){
      const phaseData=decisions[start+delta].modeling.question.experiment;
      assert.equal(phaseData.stage,phase);
      assert.equal(phaseData.source,t.source);
      assert.deepEqual(phaseData.question,t.question);
      assert.equal(phaseData.tag,t.tag);
    }
    for(const r of [back,rewind]){
      assert(['undo','reset'].includes(r.action));
      assert.equal(r.after,expected);
    }
    assert(same(a,repeat)&&same(b,last));
    assert.equal(a.after,repeat.after);
    const outcome=d.modelReceipt.experiment;
    assert.equal(outcome.control.total,decisions[start+2].modelReceipt.experiment.difference.total);
    evidence.push({start,level:a.level,trigger:t.tag,question:t.question,
      control:b.after,together:last.after,sameEnd:b.after===last.after,outcome});
  }
  const counts=row.learning.omissions;
  if(counts){
    assert.equal(evidence.length,counts.complete);
    assert.equal(reuse.length,counts.reuse);
    assert.equal(reuse.filter(t=>t.renewed).length,counts.confirmed);
    assert.equal(evidence.filter(t=>t.outcome.residue?.cancel).length,counts.cancel);
  }
  if(counts?.begun)return {experiments:{counts,evidence,reuse}};
  return {};
}
export function audit(row,decisions){
  const {steps,won}=row;
  const counts={issued:0,verified:0,refuted:0,diverged:0,unresolved:0};
  const verdict=new Map();
  for(const [i,d] of decisions.entries())for(const v of d.modelReceipt?.prospects??[]){
    assert(!verdict.has(v.id));
    verdict.set(v.id,{...v,index:i});
  }
  const attempts=[],opened=[],events=[],revisions=[],distributions=[],transactions=[];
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
    if(q.transaction){
      assert.equal(p.basis,'projection from an observed rewrite');
      const simulation=verifyRewrite(q.transaction,q.steps);
      const observation=d.modelReceipt.transaction;
      if(claim.status==='verified'&&observation)assert(observation.check);
      transactions.push({...claim,prediction:q.transaction,simulation,observation});
    }
    if(q.allocation){
      const {from,to,phase,object,proposal,ledger}=q.allocation;
      assert.equal(p.basis,'predicted distribution');
      const result=d.modelReceipt.delivery.allocation;
      assert.equal(phase,result.phase);
      assert.deepEqual(q.steps[0],phase==='confirm'?5:proposal.sites[phase==='apply'?to:from]);
      if(phase!=='confirm'){
        const source=ledger.split('/')[from];
        assert(source);
        assert.equal(+source.split(',').at(-1),object);
      }
      if(phase==='apply'&&result.confirmed)assert(d.modelReceipt.delivery.packets.length);
      const detail={...claim,phase,from,to,object,ledger,result,material:d.modelReceipt.delivery.packets};
      if(!distributions.length||distributions.at(-1).origin!==proposal.origin){
        auditExpression(proposal);
        detail.proposal=proposal;
        detail.path=q.steps;
      }
      distributions.push({...detail,origin:proposal.origin});
    }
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
  if(row.learning.delivery)assert.equal(distributions.length,row.learning.delivery.decisions);
  if(row.learning.transactions)assert.equal(transactions.length,row.learning.transactions.selected);
  return {counts,opened,events,...transactions.length&&{transactions},...distributions.length&&{distributions},...opinions.read&&{opinions},...revisions.length&&{revisions},attestation:digest(attempts)};
}
export function inspectPlans(folder){
  const group=collect(folder);
  const rows=group.rows.map(row=>{
    const d=read(join(folder,row.code+'.json.gz')).receipt.unified.decisions;
    const {code,won,levels,view,hash}=row;
    const resets=[];
    for(const [i,s] of row.steps.entries()){
      if(s.action!=='reset')continue;
      const first=row.steps.findIndex(t=>t.level===s.level);
      const opening=first?row.steps[first-1].after:row.opening;
      const receipt=d[i].modelReceipt;
      if(receipt?.exact)assert(d[i].after.endsWith(':frame:'+d[i].restoration.expected));
      resets.push({at:i,level:s.level,reason:d[i].restoration?.reason,
        expected:d[i].restoration?.expected,actual:d[i].after,
        exact:receipt?.exact,opening,after:s.after,returned:s.after===opening});
    }
    return {code,won,levels,view,hash,...audit(row,d),...experiments(row,d),...resets.length&&{resets}};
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
