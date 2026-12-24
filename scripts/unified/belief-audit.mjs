// One posterior must correspond to a forecast already settled by an
// observation. Score both weights on that very same decision and outcome.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { compare } from './contrasts.mjs';
import { digest,evidence,read,save,sum,totals } from './harness.mjs';
import { study } from './treatments.mjs';
import { checked } from './campaign.mjs';

const label='U59n-beliefs';
const base='counted-reliable-';
const presets=['coupledtrace','equalbeliefs','broadbelief','specificbelief'];
const fixed=[null,.5,0,1];
const rounded=v=>Math.round(1e6*v)/1e6;
export function posterior(w){
  const score=f=>Math.min(15,Math.max(1,Math.round((w.actual?w[f]:1-w[f])*16)));
  const p=score('prior'),q=score('local');
  return p/(p+q);
}
export function inspectForecasts(r){
  const compare=r.policy==='counted-filtered-coupledtrace'?0:
    r.policy.startsWith(base)?presets.indexOf(r.policy.slice(base.length)):-1;
  assert(compare>=0);
  const updates=[];
  let previous;
  for(const [i,d]of r.unified.decisions.entries()){
    const forecast=d.exchange?.expectations.world?.analogy;
    const result=d.receipt?.subscribers.world?.analogy;
    const q=d.exchange?.expectations.world?.investigation?.opportunity;
    const count=d.calls?.K06??0;
    if(count)assert(compare===0&&q?.memory.witness&&count===1);
    if(q?.memory){
      const m=q.memory;
      const affected=!!previous&&m.alternatives>=2;
      if(!affected)assert.equal(m.foreign,.5);
      if(affected){
        const expected=fixed[compare]??posterior(previous);
        assert.equal(m.foreign,expected);
        if(!compare){
          assert.equal(m.witness,previous.ref);
          assert.equal(count,1);
        }else assert(!m.witness&&!count);
        const {remote:x}=m;
        const predicted=t=>t*x.adaptive+(1-t)*x.local;
        assert.equal(m.projected,rounded(predicted(expected)));
        const action=q.selected&&q.proposed===d.exchange.command;
        const test=action&&typeof result?.remote==='boolean';
        if(test)assert.deepEqual(x,forecast.tests.remote);
        const loss=p=>test?(p-Number(result.remote))**2:null;
        updates.push({step:i+1,from:previous.at,level:r.steps[i].level,weight:expected,
          witness:previous.ref,observed:previous.actual,local:x.local,context:x.adaptive,
          issued:!!action,command:d.exchange.command,forecast:m.projected,
          actual:test?result.remote:null,loss:loss(predicted(expected)),neutralLoss:loss(predicted(.5))});
      }
    }
    if(result?.censored||d.receipt.credit)previous=undefined;
    else if(forecast?.signature.kind==='point'&&typeof result?.remote==='boolean'){
      const {prior,local}=forecast.tests.remote;
      assert.equal(prior,.5);
      previous={prior,local,actual:result.remote,ref:d.receipt.after,at:i+1};
    }
  }
  return {audit:digest(r.unified.decisions),updates};
}
export function historical(){
  const archive=checked('U58g-native',true);
  const cases=archive.rows.map(r=>({code:r.code,
    ...inspectForecasts({...r,unified:{decisions:r.decisions}})})).filter(t=>t.updates.length);
  const forecasts=cases.flatMap(t=>t.updates);
  const observations=forecasts.filter(t=>t.actual!==null);
  assert.equal(forecasts.length,archive.metrics.capacities.stages.routed.K06);
  return {name:archive.label,source:archive.sources,scope:cases.length,updates:forecasts.length,
    testable:observations.length,nonNeutral:forecasts.filter(t=>t.weight!==.5).length,
    brier:sum(observations,t=>t.loss)/observations.length,
    neutral:sum(observations,t=>t.neutralLoss)/observations.length,cases};
}
export function quantify(){
  const report=read(evidence+label+'.json');
  const campaign=checked('U59j-native',true);
  const assessed=report.comparisons.filter(x=>x.policy===base+presets[0]);
  const control=campaign.rows.filter(r=>assessed.some(t=>t.code===r.code));
  assert.equal(assessed.length,control.length);
  for(const a of control){
    const x=assessed.find(t=>a.code===t.code);
    const w=report.trace.find(t=>a.code===t.code&&x.policy===t.policy);
    assert.deepEqual([x.won,x.physical,w.audit],[a.won,a.physical,a.audit]);
  }
  const extra=campaign.rows.filter(r=>!control.includes(r)&&r.decisions.some(d=>d.calls?.K06)).map(r=>r.code);
  const contrasts=presets.map(preset=>{
    const match=x=>x.policy===base+preset;
    const runs=report.comparisons.filter(match);
    const details=report.trace.filter(match);
    const observations=details.flatMap(x=>x.updates);
    const valid=observations.filter(x=>x.loss!==null);
    const changed=[];
    for(const q of runs){
      const a=assessed.find(x=>x.code===q.code);
      if(a.physical===q.physical)continue;
      const u=report.trace.find(t=>t.policy===a.policy&&t.code===q.code);
      const x=u.updates.find(t=>t.step===q.common+1);
      const y=details.find(t=>t.code===q.code).updates.find(t=>t.step===q.common+1);
      assert(x&&y);
      assert.equal(x.witness,y.witness);
      assert.notEqual(x.weight,y.weight);
      assert.notEqual(x.command,y.command);
      changed.push({code:q.code,step:q.common+1,dynamic:x.command,replacement:y.command,
        levels:q.won-a.won,gestures:q.gestures-a.gestures});
    }
    return {preset,games:runs.length,finished:sum(runs,x=>+x.finished),levels:sum(runs,x=>x.won),
      gestures:sum(runs,x=>x.gestures),cpuMs:sum(runs,x=>x.cpuMs),changes:changed,
      updates:observations.length,nonNeutral:observations.filter(t=>t.weight!==.5).length,
      tested:valid.length,pairedBrier:valid.length?sum(valid,t=>t.loss)/valid.length:null,
      neutralBrier:valid.length?sum(valid,t=>t.neutralLoss)/valid.length:null};
  });
  return {source:report.source,reference:campaign.sources,baseline:totals(control),extra,contrasts};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const flag=process.argv[2];
  if(flag==='--reference'||flag==='--verify-reference'){
    const out=historical(),file=evidence+'U58g-native-posteriors.json';
    if(flag==='--reference')save(file,out);
    assert.deepEqual(read(file),out);
    console.log(out.scope,out.updates,out.nonNeutral,out.testable,out.brier,out.neutral);
  }else if(flag==='--summary'||flag==='--check'){
    const summary=quantify(),path=evidence+label+'-effects.json';
    if(flag==='--summary')save(path,summary);
    assert.deepEqual(read(path),summary);
    console.log(summary);
  }else{
    const {cases,groups,reference}=study('beliefs');
    await compare(label,cases,reference,groups,inspectForecasts,{allTraces:true,input:flag??null});
  }
}
