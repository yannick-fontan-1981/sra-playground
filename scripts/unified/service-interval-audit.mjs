// No outcome in this file is visible to an active controller.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resources} from '../../src/gsa/knowledge/common/means.mjs';
import {profile} from '../../src/gsa/knowledge/common/service-interval.mjs';
import {directService} from '../../src/gsa/knowledge/common/service.mjs';
import {complete,audit,useOfSupports} from './distillation-continuations.mjs';
import {asset,source} from './service-order-verdict.mjs';
import {save,read,digest} from './harness.mjs';
export const target='docs/unified/evidence/U798-observed.json.gz';

const sig=({role,layer})=>role+'/'+layer;
const at=(x,k)=>resources(x,k).map(sig);
const pose=t=>t.review.reads.find(e=>e.relation==='mobility')?.actual;
const same=(x,y)=>digest(x)===digest(y);
function scan(seq){
  const x=profile(seq);
  for(const [k,mode]of [['constant','personal'],['continuous','continuous'],['available','point']])
    assert.equal(x[k],directService(seq,mode)==='covered');
  return x;
}
// A forecast quoted again after a replan is not a second experience.
// Only count the latest live version. Keep every displaced demand.
export function layered({events}){
  const uses=[],swaps=[];
  for(const [i,t]of events.entries()){
    const q=t.proof.project;
    if(q.revalidated)continue;
    const forecast=t.proof.forecasts.find(x=>x.change==='relative-position');
    const held=[forecast.from];
    for(const [j,u]of events.slice(i,i+q.steps.length).entries()){
      if(j&&!u.proof.project.revalidated)break;
      if(!same(q.steps[j],u.proof.command))break;
      if(!pose(u))break;
      held.push(pose(u));
    }
    for(const w of q.witnesses.filter(a=>a.continuation)){
      const {from,due}=w.continuation;
      assert(due===w.in&&due>from&&from>=0);
      const u={proposed:i+1,site:w.site,target:w.to,from:i+from,due:i+due,
        term:w.continuation.term,expected:w.continuation.result,observations:w.continuation.checks};
      uses.push(u);
      if(due>=held.length){u.status='not-attested';continue}
      // The service is consulted before entry. Do not charge the
      // effect of stepping onto the destination to the previous holder.
      const samples=held.slice(from,due).map(x=>at(x,w.site));
      assert.equal(samples.length,u.observations);
      const arrival=held[due];
      u.measured=scan(samples);
      u.gaps=samples.flatMap((xs,j)=>xs.length?[]:[u.from+j]);
      u.observedStatus=directService(samples,u.term);
      u.presence=directService(samples,'point');
      u.holders=[samples[0],samples.at(-1)];
      u.status=(w.cargo?arrival.boxes[w.layer].includes(w.to):arrival.agents[w.layer]===w.to)?
        'entered':'refused';
    }
    for(const s of q.substitutions){
      const u={proposed:i+1,at:i+s.in,site:s.site,from:s.from.map(sig),to:s.to.map(sig),
        ...(s.firstUse&&{predicted:i+s.firstUse})};
      swaps.push(u);
      if(s.in>=held.length){u.status='not-attested';continue}
      const a=at(held[s.in-1],s.site),b=at(held[s.in],s.site);
      u.status=same(u.from,a)&&same(u.to,b)?'confirmed':'refused';
    }
  }
  for(const s of swaps.filter(t=>t.status==='confirmed')){
    s.within=uses.filter(w=>w.site===s.site&&w.status==='entered'&&w.proposed===s.proposed&&
      s.at>w.from&&s.at<w.due).map(w=>w.due);
  }
  return {uses,swaps};
}
export function pressure(r){
  const rows=[];
  let start=0;
  for(const [i,t]of r.events.entries()){
    if(!t.review.credit)continue;
    const range=r.events.slice(start,i),first=range[0].proof;
    const measure=t.study?.conclusion?.passage;
    const plan=first.attempts.find(a=>a.services?.length===range.length+1)?.services;
    if(plan&&measure){
      const [activated,used]=measure;
      const states=range.map(pose);
      const sites=plan.obligations.flatMap(o=>o.plates);
      const holders=(s,p)=>[...s.agents.flatMap((v,j)=>v===p?['actor/'+j]:[]),
        ...s.crates.includes(p)?['cargo']:[]];
      const begin=states.findIndex(s=>sites.every(p=>holders(s,p).length))+1;
      assert(begin>0&&begin<=activated&&activated<used);
      for(const site of sites){
        const seq=states.slice(begin-1,used).map(s=>holders(s,site));
        const fresh=states.slice(activated-1,used).map(s=>holders(s,site));
        rows.push({at:start+1,site,first:start+begin,activated:start+activated,entry:start+used,
          full:scan(seq),last:scan(fresh),role:[seq[0],seq.at(-1)]});
      }
    }
    start=i+1;
  }
  return rows;
}
export function bridge(r){
  const {episodes}=audit(r);
  return episodes.flatMap(rows=>useOfSupports(rows).filter(t=>t.again).map(t=>{
    const series=rows.filter(u=>u.i>=t.at&&u.i<=t.again).map(u=>{
      const holds=u.y.actual.bridges.includes(t.site);
      const mask=r.events[u.i-1].review.reads[0].obscured?.some(o=>o.site===t.site&&o.used);
      return mask?{certain:[],possible:['observed-support']}:holds?['observed-support']:[];
    });
    return {...t,seen:profile(series),possibleGaps:series.filter(s=>!Array.isArray(s)).length};
  }));
}
export function outcomes(){
  const data=complete(asset,source);
  const named=id=>data.find(t=>t.code===id);
  return JSON.parse(JSON.stringify({source,layered:layered(named('DIM6')),
    pressure:pressure(named('SS02')),supports:{SS02:bridge(named('SS02')),SS07:bridge(named('SS07'))}}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const report=outcomes();
  if(process.argv[2]==='--write')save(target,report);
  assert.deepEqual(read(target),report);
  console.log(report.layered.uses.length,report.layered.swaps.length,report.pressure.length);
}
