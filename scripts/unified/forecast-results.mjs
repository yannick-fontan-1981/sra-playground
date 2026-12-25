// A paired test on the exact same public observations. Verify each
// posterior using preceding evidence only. No judgement about an
// unchosen command is treated as a measured event.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {collect} from './factored-results.mjs';
import {read,save,digest} from './harness.mjs';
import {audit} from './plan-results.mjs';

const vector=(origin,axis,n)=>origin.map((x,i)=>x+n*axis[i]);
const statistics=()=>({n:0,revised:0,priorMiss:0,miss:0,priorLoss:0,loss:0,unknown:0});
const scored=(target,actual,q)=>{
  const m=q.estimate;
  if(typeof actual!=='boolean'){target.unknown++;return}
  target.n++;
  target.revised+=+(m.yes+m.no>0);
  target.priorMiss+=+((m.prior>.5)!==actual);
  target.miss+=+(q.expect!==actual);
  target.priorLoss+=(m.prior-Number(actual))**2;
  target.loss+=(m.value-Number(actual))**2;
};
export function calibration(steps,decisions){
  const history=new Map(),by={},paired=statistics();
  for(const [i,d] of decisions.entries()){
    const step=steps[i];
    if(!i||step.level!==steps[i-1].level||typeof step.action==='string')history.clear();
    const q=d.modeling?.question;
    if(!q)continue;
    for(const [j,item] of q.hypotheses.entries()){
      const m=item.estimate;
      if(!m)continue;
      const event=d.modelReceipt.observed[j];
      assert.equal(item.id,event.id);
      const {key,yes,no,prior,value,ref}=m;
      const previous=history.get(key)??{yes:0,no:0};
      assert.equal(yes,previous.yes);
      assert.equal(no,previous.no);
      assert.equal(ref,previous.ref);
      assert.equal(value,(prior+yes)/(1+yes+no));
      assert.equal(item.expect,value>.5);
      assert(prior>=0&&prior<=1);
      scored(by[item.relation]??=statistics(),event.actual,item);
      scored(paired,event.actual,item);
      if(typeof event.actual!=='boolean')continue;
      assert.equal(event.matched,event.actual===item.expect);
      history.set(key,{yes:yes+Number(event.actual),no:no+Number(!event.actual),ref:d.after});
    }
  }
  return {paired,by};
}
export function coincident(p,q,d,credited){
  const seen=new Set();
  const primary=q.hypotheses.find(h=>h.relation==='registrationStep');
  const results=[];
  for(const item of p.others){
    assert(item.members.length);
    assert.equal(seen.has(item.id),false);
    assert.notEqual(primary.subject,'o'+item.id);
    seen.add(item.id);
    for(const id of item.members){
      assert(!seen.has(id));
      seen.add(id);
    }
    assert.deepEqual(item.projection,vector(item.source,item.axis,1));
    assert.deepEqual(item.end,vector(item.source,item.axis,p.n));
    assert(item.axis.some(x=>x!==0));
    assert(item.axis.every((x,k)=>!x||item.witness[k]===item.end[k]));
    const j=q.hypotheses.findIndex(t=>t.relation==='concurrentStep'&&t.subject==='o'+item.id);
    assert(j>=0);
    const observed=d.modelReceipt.observed[j];
    assert.equal(observed.id,q.hypotheses[j].id);
    if(credited)assert.equal(observed.matched,null);
    results.push(observed.matched);
  }
  assert.equal(results.length,q.hypotheses.filter(t=>t.relation==='concurrentStep').length);
  return results;
}
export function auditReasoning(row,decisions){
  const {steps}=row;
  assert.equal(steps.length,decisions.length);
  const projected=[],reused=[],probes=[],repairs=[];
  const known=new Map();
  for(const [i,d] of decisions.entries()){
    const q=d.modeling?.question;
    if(!q)continue;
    const {level}=steps[i];
    const outcome=name=>{
      const j=q.hypotheses.findIndex(t=>t.relation===name);
      assert(j>=0);
      const o=d.modelReceipt.observed[j];
      assert.equal(o.id,q.hypotheses[j].id);
      return o.matched;
    };
    if(q.reuse){
      const h=known.get(q.reuse.ref);
      assert(h&&h.level<level);
      assert(q.reuse.score>.5&&q.reuse.contribution>0);
      reused.push({at:i,level,from:h.at,...q.reuse,changed:outcome('transferredResponse')});
    }
    if(q.analogy){
      const {yes,no,follow,contribution}=q.analogy;
      assert(yes>.5&&no<.5&&follow>.5&&contribution>0);
      probes.push({at:i,level,...q.analogy});
    }
    if(q.restoration||d.modelReceipt?.repair)
      repairs.push({at:i,level,proposal:q.restoration,result:d.modelReceipt?.repair});
    const p=q.registration;
    if(!p)continue;
    assert(Number.isInteger(p.n)&&p.n>=1);
    assert.deepEqual(p.projection,vector(p.source,p.axis,1));
    assert.deepEqual(p.end,vector(p.source,p.axis,p.n));
    assert(p.axis.some(x=>x!==0));
    assert(p.axis.every((v,k)=>!v||p.witness[k]===p.end[k]));
    if(!q.restoration){
      assert.equal(q.steps.length,p.n);
      for(const t of q.steps)assert.deepEqual(t,q.steps[0]);
    }
    const matched=outcome('registrationStep');
    const credited=row.won>=level&&steps[i+1]?.level!==level;
    if(credited)assert.equal(matched,null);
    const record={at:i,level,matched,credited,proposal:q.prospect.id,...p};
    if(p.others)record.additional=coincident(p,q,d,credited);
    if(matched||credited)known.set(d.source,record);
    if(d.modelReceipt.registration){
      assert(matched&&p.n===1);
      assert.deepEqual(d.modelReceipt.registration.confirmed,p.end);
      record.retained=true;
    }
    projected.push(record);
  }
  const plans=audit(row,decisions);
  return {code:row.code,won:row.won,hash:row.hash,...calibration(steps,decisions),
    projected,reused,probes,repairs,plans:{counts:plans.counts,attestation:plans.attestation,
      openings:plans.opened.map(({level,won,longest})=>({level,won,...longest&&{longest}}))}};
}
function combine(to,from){
  for(const k of Object.keys(to))to[k]+=from[k];
}
export function totals(rows){
  const paired=statistics(),by={};
  for(const t of rows){
    combine(paired,t.paired);
    for(const [k,r] of Object.entries(t.by))combine(by[k]??=statistics(),r);
  }
  const a=rows.flatMap(t=>t.projected);
  const reuse=rows.flatMap(t=>t.reused);
  const verified=rows.flatMap(t=>t.plans.openings).filter(t=>t.longest);
  return {paired,by,attempts:a.length,matched:a.filter(t=>t.matched).length,
    refuted:a.filter(t=>t.matched===false).length,retained:a.filter(t=>t.retained).length,
    terminal:a.filter(t=>t.credited).length,openings:verified.length,
    several:verified.filter(t=>t.longest.length>1).length,probes:rows.flatMap(t=>t.probes).length,
    reuse:reuse.length,answered:reuse.filter(t=>t.changed).length,
    repairs:rows.flatMap(t=>t.repairs).length};
}
export function inspect(folder){
  const panel=collect(folder);
  const rows=panel.rows.map(t=>{
    const d=read(join(folder,t.code+'.json.gz')).receipt.unified.decisions;
    return auditReasoning(t,d);
  });
  return {manifest:panel.manifest,proof:panel.proof,rows,digest:digest(rows),summary:totals(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...inputs]=process.argv.slice(2),show=inputs[0]==='--show';
  const result=show?read(file):inputs.map(inspect);
  for(const arm of result){
    assert.equal(arm.digest,digest(arm.rows));
    assert.deepEqual(totals(arm.rows),arm.summary);
    const {by,...small}=arm.summary;
    console.log(arm.manifest.policy,small);
  }
  if(!show)save(file,result);
}
