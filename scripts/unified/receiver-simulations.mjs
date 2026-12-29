// Freeze candidate routes before consulting the spatial witness and
// the mentor's next public action. Follow the same physical transition
// used by the relative planner and retain several possible ends.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {collect,recover,image,forGroup} from './arrival-views.mjs';
import {goalStats} from '../../src/gsa/factors/moving-destinations.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';
import {identify,transition} from '../../src/gsa/factors/processes.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';

export function possibleRoutes(g,state,menu,rule={},limit=2048){
  assert.equal(state.agents.length,1);
  const aim=new Set(g.sites),plans=[];
  const queue=[{state,length:0}],seen=new Set([identify(state)]);
  const available=menu.filter(d=>move(d)||d===5);
  let expanded=0;
  for(const item of queue){
    if(expanded>=limit||!aim.size)break;
    expanded++;
    for(const d of available){
      const next=transition(g,item.state,d,[rule]);
      if(!next)continue;
      const id=identify(next);
      if(seen.has(id))continue;
      seen.add(id);
      const record={state:next,length:item.length+1,first:item.first??d,previous:item,action:d};
      const to=next.agents[0];
      if(aim.has(to)){
        const path=[];
        for(let v=record;v.previous;v=v.previous)path.push({action:v.action,position:v.state.agents[0]});
        plans.push({site:to,first:record.first,length:record.length,path:path.reverse()});aim.delete(to);
      }
      queue.push(record);
    }
  }
  return {expanded,plans,truncated:!!aim.size&&expanded>=limit};
}
const summary=()=>({eligible:0,ready:0,listed:0,plan:0,bounded:0,offered:0,available:0,
  correct:0,strict:0,starts:0,consistent:0,expanded:0,steps:0});
function evaluate(t,g,ref,command,solution){
  const {plans,expanded,truncated}=solution;
  const compatible=g.m.stride===ref.pitch&&String(g.m.phase)===String(ref.phase);
  const index=compatible?g.m.cells.indexOf(g.m.hit(ref.finish)):-1;
  const found=plans.find(q=>q.site===index);
  const selected=plans[0];
  t.ready++;t.listed+=+g.sites.includes(index);t.plan+=+!!selected;
  t.bounded+=+truncated;t.offered+=plans.length;t.available+=+!!found;
  const best=plans.filter(r=>r.length===selected.length);
  const firsts=new Set(best.map(q=>q.first));
  t.correct+=+(!!found&&found.length===selected.length);
  t.strict+=+(!!found&&found.length===selected.length&&best.length===1);
  t.starts+=+firsts.has(command);
  t.consistent+=+(firsts.size===1&&firsts.has(command));
  t.expanded+=expanded;t.steps+=selected?.length??0;
  return {plans:plans.length,listed:g.sites.includes(index),contains:!!found,
    closest:!!found&&found.length===selected.length,teacher:firsts.has(command),bounded:truncated};
}
export function qualify(packet){
  const previous=read(evidence+'U402a-views.json');
  assert.equal(previous.source,packet.hash);assert.equal(packet.hash,digest(packet.rows));
  const methods={free:{},forward:{translation:true,from:[1,0],chain:false},pull:{translation:true,from:[-1,0]}};
  const totals=Object.fromEntries(Object.keys(methods).map(k=>[k,summary()]));
  const records=[],movingCounts=goalStats();
  for(const [i,row]of packet.rows.entries()){
    if(previous.rows[i].initial==='target')continue;
    for(const m of Object.values(totals))m.eligible++;
    const {code,observation}=row;
    const roles=forGroup('U141-inferences',code).inferences.find(t=>t.op==='relative').roles;
    const movingPriors={receiving:forGroup('U396b-rules',code),destinations:forGroup('U397c-rules',code)};
    const {model:g,step}=recover(observation,roles,{movingGoals:true,questionSites:true,inferVacancy:true,
      movingPriors,movingCounts});
    if(!g||g.base.agents.length!==1)continue;
    const current=observation[step];
    const measured=readOccupants(g,image(current));assert(measured);
    const solutions=Object.fromEntries(Object.entries(methods).map(([k,rule])=>
      [k,possibleRoutes(g,measured.state,current.menu,rule)]));
    const grades=Object.fromEntries(Object.entries(solutions).map(([k,solution])=>
      [k,evaluate(totals[k],g,row.reference,current.d,solution)]));
    records.push({code,step,grades});
  }
  return {scope:'Development only. Initial model absent or incompatible in the opening audit. Single controlled actor. Bounded simulation from the first measured successor. A matching address or action does not prove actual feasibility, causal relevance or a native win. Some reference gestures may already have reached a different site.',
    source:packet.hash,totals,records};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=process.argv[3]?read(process.argv[3]):collect(approved());
  const r=qualify(data);save(process.argv[2],r);console.log(JSON.stringify(r.totals));
}