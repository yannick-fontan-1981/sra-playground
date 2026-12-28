// Self-contained offline evidence for an explicitly opened diagnostic case.
// Never register the case in the pilot, a closed evaluation or a training bank.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {inspect} from './panel.mjs';
import {read,save,evidence,check,digest} from './harness.mjs';

export function describe(row,decisions){
  assert.equal(row.audit,digest(decisions));
  assert.equal(row.steps.length,decisions.length);
  const stages=row.cost.map((cost,i)=>({level:i+1,cost,counts:{},inputs:{},outcome:{},disputes:[],plans:[]}));
  const add=(x,k)=>{x[k]=(x[k]??0)+1};
  for(const [j,t] of row.steps.entries()){
    const d=decisions[j],q=d.modeling?.question,s=stages[t.level-1];
    const i=j-row.cost.slice(0,t.level-1).reduce((a,b)=>a+b,0)+1;
    const relation=q?.relation??d.strategy;
    add(s.outcome,d.outcome);add(s.counts,relation);add(s.inputs,t.action);
    if(q?.steps?.length)s.plans.push({i,relation,length:q.steps.length});
    for(const p of q?.passage??[]){
      const score=p.forecast?.value;
      if(!Number.isFinite(score)||score===.5||typeof p.permit!=='boolean'||p.permit===(score>.5))continue;
      const observed=d.modelReceipt.observed.find(r=>r.id===p.id);
      assert(observed);
      const {refused=[],observed:motion=[]}=d.modelReceipt.effects??{};
      s.disputes.push({i,relation,action:t.action,claim:p.id,point:p.point,permit:p.permit,score,
        actual:observed.actual,refused,motion,terms:q.terms?.map(({id,box})=>({id,box}))??[]});
    }
  }
  return stages;
}
export function summarize(trials){
  const views=new Map(),keys=new Set();
  return trials.map(({row,decisions,proof,budgets,memory})=>{
    check(row);
    for(const k of ['hash','won','view','policy','state','code'])assert.equal(proof[k],row[k]);
    assert.equal(proof.count,row.steps.length);
    const {view,policy,code,opening,source}=row;
    const k=[view,policy,code].join('/');
    assert(!keys.has(k));keys.add(k);
    const peer={code,opening,budgets,memory};
    if(views.has(view))assert.deepEqual(peer,views.get(view));
    views.set(view,peer);
    return {view,policy,source,won:row.won,n:proof.count,stages:describe(row,decisions)};
  });
}
function pack(dir,code,policies){
  const trials=[];
  for(const view of ['native','transpose','combined'])for(const policy of policies){
    const base=join(dir,view,'counted-'+policy);
    const {manifest,rows}=read(join(base,'panel.json.gz'));
    const {runs,executed}=read(join(base,'checked.json.gz'));
    assert.equal(rows.length,1);assert.equal(runs.length,1);assert.equal(executed,runs[0].count);
    const raw=read(join(base,code+'.json.gz')),r=raw.receipt;
    const row=inspect(raw,manifest);
    assert.deepEqual(row,rows[0]);
    assert.equal(row.code,code);assert.equal(row.policy,'counted-'+policy);assert.equal(view,row.view);
    trials.push({row,decisions:r.unified.decisions,proof:runs[0],budgets:r.budgets,memory:r.memoryDigest});
  }
  return trials;
}
if(import.meta.main){
  const [op,tag,dir,code,...policies]=process.argv.slice(2);
  assert.match(tag,/^U\d+[a-z]+$/);
  const file=evidence+tag+'-observations.json.gz';
  if(op==='--pack'){
    assert.equal(new Set(policies).size,2);
    const trials=pack(dir,code,policies),report=summarize(trials);
    save(file,{trials,report,signature:digest([trials,report])});
  }else assert.equal(op,'--check');
  const {trials,report,signature}=read(file);
  assert.equal(trials.length,6);
  assert.equal(signature,digest([trials,report]));
  assert.deepEqual(summarize(trials),report);
  console.log(signature,report.map(r=>[r.view,r.policy,r.won,r.n]));
}
