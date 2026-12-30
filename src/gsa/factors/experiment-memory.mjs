// Separate candidate generation from the test of an existing
// hypothesis. A lost nomination is not a public contradiction.
import {key,at,unit} from './scene.mjs';
import {endpoint} from './contact-functions.mjs';

export const commitmentFields='considered specified ordinary previouslyEntered unavailable excluded expired hazard evaluated withdrew trusted repeat issued confirmed overturned unanswered';
export const commitmentCounts=()=>Object.fromEntries(commitmentFields.split(' ').map(k=>[k,0]));
export function finishQuestion(memory,plans,view,allowed,tracker,visits,refusals,evidence,account){
  if(memory?.steps!==2||!memory.effects)return;
  account.considered++;
  if(plans.some(t=>t.description===memory.description&&t.steps===1)){account.ordinary++;return}
  const {description,direction:d}=memory;
  const site=at(view.actor.p,unit[d]),cell=view.m.at(site);
  if(!allowed.has(d)){account.unavailable++;return}
  if(!cell||key(site)+'|'+cell.code!==description){account.expired++;return}
  account.specified++;
  if(visits.has(description)){account.previouslyEntered++;return}
  if(refusals.has(key(view.actor.p)+'>'+description)){account.excluded++;return}
  const path=[{command:d}];
  const goal={name:key(site),description,early:memory.early,ancestral:memory.ancestral,
    consensus:memory.consensus,path,steps:1,risk:0,uncertain:1,back:false};
  const check=endpoint(view,tracker,goal,evidence);
  if(!check)return;
  account.evaluated++;
  if(Object.values(check.predictions).includes('loss')){account.hazard++;return}
  const predictions=Object.values(check.predictions);
  const trust=predictions.some(t=>t==='credit'||t==='remote');
  account[trust?'trusted':'withdrew']++;
  return {best:goal,first:d,conflict:memory.conflict,parents:memory.parents,
    continued:true,value:memory.value,effects:{...memory.effects,retained:true,completion:true,
      current:check.predictions,admitted:trust,revised:check.revised,cost:1}};
}

export class ExperimentMemory{
  constructor(counts=commitmentCounts()){this.counts=counts;this.boundary()}
  boundary(){this.executed=new Map();this.pending=undefined}
  // Cell contents, action, remaining cost and intended outcome must
  // all agree before calling an experiment a duplicate.
  identify(frame,decision){
    return JSON.stringify([frame,decision.best.description,decision.first,decision.best.steps,
      decision.effects?.predictions??null]);
  }
  admit(frame,decision){
    this.pending=undefined;
    if(!decision)return;
    const k=this.identify(frame,decision);
    if(this.executed.has(k)){this.counts.repeat++;return}
    this.pending=k;
    return decision;
  }
  observe(matched,proof,reply){
    const k=this.pending;this.pending=undefined;
    if(!matched||!k)return;
    this.executed.set(k,true);
    if(!proof.effects?.completion)return;
    const c=this.counts;c.issued++;
    if(!reply)c.unanswered++;
    else c[proof.effects.predictions.includes(reply)?'confirmed':'overturned']++;
  }
}
