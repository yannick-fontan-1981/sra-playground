// Examiner only. Each inquiry is a new restricted process. No later
// request and no source record accompany the restored rule.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {streams} from './changing-obligations.mjs';
import {respond,version} from './contrast-school.mjs';
import {rules} from './prior-receipts.mjs';
import {bill} from './service-trials.mjs';
import {leased} from './sealed-room.mjs';
import {environment as limits,verify} from './useful-missions.mjs';
import {bundle,input,inspectIssue,inspectClassroom} from './forecast-school.mjs';
import {digest,read,save} from '../harness.mjs';

// A reader can consult the learned distinction, let it govern the probe,
// lose the richer probe, or keep both at equal opportunity costs.
export const controls={
  restored:['full',{}],cold:[null,{cold:true}],withoutLink:['full',{followCurrent:true}],
  general:['full',{unfocused:true}],paid:['full',{withhold:true}],
  always:[null,{always:true,followCurrent:true}],alwaysPaid:[null,{always:true,followCurrent:true,withhold:true}],
  removed:['full',{remove:true}],constant:[null,{always:true,unfocused:true}],
  plain:['full',{direct:true}],inherited:['full',{inherited:true}],
  order:['reordered',{}],limitedX:['firstX',{}],limitedY:['firstY',{}],
  withheldContext:['folds',{}],mixed:['mixed',{}],revised:['revised',{}]
};
function policyFor(policies,k,t){
  if(k!=='folds')return policies[k]??null;
  // The examiner trains on all the other contexts. The reader never
  // receives the number of the fold or an indicator of its real outcome.
  return policies.folds[4*Number(t.grace)+2*Number(t.spare)+Number(t.link)];
}
const variants=rules('maintain');
const forecast=(q,t)=>respond(q,t,limits);
const same=(a,b)=>digest(a)===digest(b);

export function auditChoice(t,arm,observation,policies){
  const [name,ctrl]=controls[arm],rule=policyFor(policies,name,t);
  const {memory,pre}=t;
  const {entry,reply}=observation;
  const q=entry.result;
  bill(q.cost);
  const {cost,trace,proposal}=q;
  assert.equal(observation.rule,digest(rule));
  assert.equal(observation.input,digest(input(pre,memory)));
  assert.equal(cost.calls,1);
  assert.equal(cost.cuts,0);
  assert.equal(cost.spent.probes,+!!proposal);
  assert.equal(cost.spent.investigations,cost.spent.probes);
  if(!ctrl.inherited)inspectIssue(memory,pre,{result:{response:q.response,cost,issue:trace.issue}});
  else{
    assert(!trace.issue);
    verify(pre,memory,[{result:q.response}],{max:0});
  }
  assert.notEqual(q.response.state,'unknown');
  const ask=trace.inquiry;
  if(ask){
    const pairs=ask.cases;
    assert(pairs.length>0);
    const target=ctrl.followCurrent||!trace.estimate?.wanted?trace.analysis.permission:trace.estimate.wanted;
    assert.deepEqual(ask.wanted,target);
    for(const p of pairs){
      assert.deepEqual(p.forecast,memory.maintain.map(v=>forecast(p.sample,v)==='yes'));
      let relevant=0,gain=0;
      for(const [i,a]of target.entries())for(let j=0;j<i;j++){
        if(p.forecast[i]===p.forecast[j])continue;
        gain++;
        relevant+=Number(a!==target[j]);
      }
      assert.equal(p.relevant,relevant);
      assert.equal(p.gain,gain);
    }
    const q=pairs.find(t=>same(t.sample,proposal??trace.withheld));
    const k=ctrl.unfocused?'gain':'relevant';
    assert.equal(q[k],Math.max(...pairs.map(p=>p[k])));
  }
  if(!proposal){
    assert.equal(reply,null);
    return memory;
  }
  assert(ask&&reply&&!ctrl.withhold);
  const answer=forecast(proposal,variants[pre.b]);
  const selected=memory.maintain.filter(w=>forecast(proposal,w)===answer);
  const r=reply.result;
  assert.equal(r.state,'consistent');
  assert.deepEqual(r.terms,{allocate:memory.allocate,maintain:selected});
  bill(r.cost);
  assert.equal(r.cost.calls,2);
  assert.equal(r.cost.cuts,0);
  assert.equal(r.cost.spent.probes,1);
  for(const [k,v]of Object.entries(cost.spent))assert(r.cost.spent[k]>=v);
  return r.terms;
}

export function policiesFrom(training,data){
  assert.deepEqual(training.manifest,bundle().manifest);
  const x=inspectClassroom(training.runs,data);
  assert.deepEqual(x,training.policies);
  return x;
}

export async function choose(training,data=streams()){
  assert.equal(training.revision,version());
  const policies=policiesFrom(training,data);
  const b=bundle(),items=[],roster=Object.keys(controls);
  for(const [i,t]of data.entries()){
    const start=input(t.pre,t.memory),arms={};
    for(const arm of roster.slice(i%roster.length).concat(roster.slice(0,i%roster.length))){
      const [key,control]=controls[arm],rule=policyFor(policies,key,t);
      const run=await leased(b,{control,rule},async reader=>{
        const entry=await reader.send(start);
        const trial=entry.result.proposal;
        const reply=trial?await reader.send({received:forecast(trial,variants[t.pre.b])}):null;
        const obs={entry,reply,rule:digest(rule),input:digest(start)};
        auditChoice(t,arm,obs,policies);
        return obs;
      });
      arms[arm]=run;
    }
    items.push({i,arms});
  }
  return {revision:version(),manifest:b.manifest,predecessor:digest(training),items};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output,source]=process.argv.slice(2);
  assert(output&&source&&!existsSync(output));
  const data=await choose(read(source));
  save(output,data);
  assert.equal(digest(read(output)),digest(data));
  console.log(data.revision,data.manifest.seal,digest(data));
}
