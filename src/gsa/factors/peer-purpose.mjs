// The same material can be an inconsistency here and a constraint to
// preserve elsewhere. Build the relation outside the operation learner.
// No preassigned value order, transition table or external goal.
import {by,key} from './scene.mjs';
import {frames} from './lattice.mjs';
import {partitions,regularities} from './regularities.mjs';
import {evidence,learnScope,different} from './interventions.mjs';
import {verifyContinuation} from '../verified-continuation.ts';
import {opKey} from './effects.mjs';
import {ordinary} from './cohort-purpose.mjs';

export const peerLimits=Object.freeze({"participants":196,"groups":64,"programs":256,"work":65536,"unresolved":48,"depth":32,"forms":8});
export const peerFields='examined formed strong ambiguous skipped guarded agreed different authorized acted overruled investigated known witnessed remote disproportionate stable refuted completed early repeated rejected capped restored expired insufficient'.split(' ');
export const peerCounts=()=>Object.fromEntries(peerFields.map(k=>[k,0]));
const {participants,groups,programs,work,unresolved,depth,forms}=peerLimits;
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);

// The partition and its description length come from the common
// regularity modeller. A changed place must have an independent witness
// and an equally supported explanation must not contradict its value.
export function residual(values,programs,stats=peerCounts()){
  const explanations=regularities(values,programs);
  const first=explanations[0];
  if(!first||first.bits<=0||first.missing)return;
  const competing=explanations.find(x=>!equal(x.proposals,first.proposals));
  if(competing&&first.bits-competing.bits<1e-7){stats.ambiguous++;return}
  const rule=programs.find(x=>x.operation===first.operation);
  if(!rule)return;
  const desired=values.slice(),support=new Map();
  for(const group of rule.groups){
    for(const i of group){
      const v=first.proposals[i];
      if(v==null)continue;
      // Keep a proof at least one unmodified participant supplies
      // this value. The disputed member cannot support itself.
      const peers=group.filter(j=>j!==i&&v===values[j]&&first.proposals[j]==null);
      if(!peers.length)return;
      desired[i]=v;support.set(i,peers);
    }
  }
  if(!support.size||support.size>unresolved)return;
  if(different(values,desired).length!==support.size)return;
  if([...support.keys()].filter(i=>!first.except.includes(values[i])).length!==first.errors)return;
  const preserved=values.filter((v,i)=>!support.has(i)&&[...support.keys()].some(k=>v===values[k])).length;
  return {desired,support,preserved,bits:first.bits,operation:first.operation,
    rival:competing?.operation??null,margin:competing?first.bits-competing.bits:null};
}

export function inferPeerIssue(s,m=peerCounts()){
  let tested=0,cost=0,count=0,best;
  for(const frame of frames(s)){
    for(const members of by(frame.members,t=>t.shape).values()){
      if(++count>groups){m.capped++;return best}
      if(members.length<3||members.length>participants||members.some(t=>s.label(t.p)!==t))continue;
      const values=members.map(t=>t.color);
      if(new Set(values).size<2)continue;
      const points=members.map(frame.place);
      const w=1+Math.max(...points.map(p=>p[0])),h=1+Math.max(...points.map(p=>p[1]));
      if(w*h>participants*2){m.capped++;continue}
      const candidates=partitions(points);
      cost+=candidates.length*members.length;
      if(candidates.length>programs||cost>work||++tested>forms){m.capped++;continue}
      m.examined++;
      const goal=residual(values,candidates,m);
      if(!goal||best&&best.bits>=goal.bits)continue;
      const sites=members.map(t=>t.p);
      best={...goal,sites,values,shape:members[0].shape,history:evidence(),
        tried:new Set(),recorded:[],frame:{sites:members.length,step:frame.step}};
    }
  }
  return best;
}

function contents(s,issue){
  const values=[];
  for(const point of issue.sites){
    const t=s.label(point);
    if(!t||key(point)!==key(t.p)||t.shape!==issue.shape)return;
    values.push(t.color);
  }
  return values;
}

// Learn how far a use must be repeated only while its intermediate
// values are identifiable. Never search through an unobserved value.
export function means(history,index,before,desired){
  const chain=[],visited=new Set();
  let value=before;
  while(value!==desired){
    if(chain.length>=depth||visited.has(value))return;
    visited.add(value);
    const options=history.successors.get(value);
    const known=options?.size===1;
    const next=known?options.values().next().value:desired;
    chain.push({index,before:value,after:next,known});
    value=next;
  }
  return chain;
}

export function verifyEdits(values,desired,steps,left){
  return verifyContinuation(values,steps,left,(state,{index,before,after})=>{
    if(state[index]!==before||before===desired[index]||before===after)return;
    const next=state.slice();next[index]=after;
    return next;
  },state=>equal(state,desired));
}

export function editPath(issue,tried,left){
  const {values,desired,history,sites}=issue;
  const tasks=[];
  for(const i of different(values,desired)){
    const moves=means(history,i,values[i],desired[i]);
    if(!moves?.length)return;
    const c={d:6,p:sites[i]},ready=!tried(c)&&!issue.tried.has([i,values[i]].join(':'));
    tasks.push({moves,c,ready,known:moves.every(q=>q.known),support:issue.support.get(i).length});
  }
  if(!tasks.length)return;
  tasks.sort((a,b)=>Number(b.ready)-Number(a.ready)||Number(b.known)-Number(a.known)||
    b.support-a.support||a.moves.length-b.moves.length);
  if(!tasks[0].ready)return;
  const steps=tasks.flatMap(t=>t.moves);
  if(steps.length>depth)return;
  const projection=verifyEdits(values,desired,steps,left);
  if(!projection)return;
  return {command:tasks[0].c,steps,uncertain:steps.filter(t=>!t.known).length,remaining:tasks.length};
}

export class PeerPurpose{
  constructor(stats=peerCounts(),{active=false,continueAfter=false}={}){
    this.stats=stats;this.active=active;this.continueAfter=continueAfter;
    this.reset();
  }
  reset(){
    this.issue=this.pending=undefined;
    this.considered=false;
  }
  interrupt(){
    if(this.issue)this.stats.restored++;
    this.reset();
  }
  consider(s,menu,main,tried,actual,guarded,exhausted,left){
    const m=this.stats;
    if(!menu.includes(6)||left<1)return;
    if(guarded||!exhausted&&!ordinary(main)){m.guarded++;return}
    if(!this.considered){
      this.considered=true;
      this.issue=inferPeerIssue(s,m);
      if(this.issue){m.formed++;m.strong+=this.issue.preserved}
    }
    const g=this.issue;if(!g)return;
    const plan=editPath(g,tried,left);
    if(!plan){m.rejected++;this.issue=undefined;return}
    const {command,steps,uncertain,remaining}=plan;
    const step=steps[0],i=step.index,prior=main&&opKey(actual(main.command,main)),id=opKey(command);
    const proof={goal:'restore the supported relation and keep matching peers',prior,frame:g.frame,
      relation:g.operation,rival:g.rival,margin:g.margin,remaining,expected:step.after,
      independent:g.support.get(i).map(j=>g.sites[j]),preserved:g.preserved,focus:command.p,
      evidence:g.recorded.slice(),uncertain,cost:steps.length,forecast:steps.map(t=>[t.index,t.after,t.known])};
    this.pending={id,step,remaining};
    if(id===prior&&!exhausted){m.agreed++;return}
    m.different++;
    if(!this.active)return;
    this.pending.issued=true;m.authorized++;
    return {...command,proof:{cohort:proof,alternatives:prior?[prior]:[],actions:[6]}};
  }
  observe(s,c,n,credit){
    const p=this.pending,g=this.issue,m=this.stats;
    this.pending=undefined;
    if(!p||p.id!==opKey(c)){
      if(p?.issued)m.overruled++;
      if(g){m.expired++;this.issue=undefined}
      if(credit||!n)this.reset();
      return;
    }
    const {index:i,before,after,known}=p.step;
    if(p.issued)m.acted++;
    if(known)m.known++;else m.investigated++;
    if(g.recorded.length)m.repeated++;
    if(credit){
      if(p.remaining===1&&after===g.desired[i])m.completed++;else m.early++;
      this.reset();return;
    }
    const values=n&&contents(n,g);
    if(!values){m.skipped++;this.issue=undefined;return}
    const changed=different(g.values,values);
    if(changed.length!==1||changed[0]!==i){
      if(!changed.length)m.stable++;
      else if(changed.includes(i))m.disproportionate++;
      else m.remote++;
      this.issue=undefined;return;
    }
    g.tried.add([i,before].join(':'));
    learnScope(g.history,{sign:'address',predictions:{direct:[i]}},i,g.values,values,g.recorded.length);
    const actual=values[i];
    g.recorded.push([i,before,actual]);
    if(actual===after)m.witnessed++;else m.refuted++;
    g.values=values;
    if(equal(values,g.desired)){
      m.insufficient++;this.issue=undefined;
    }else if(!this.continueAfter)this.issue=undefined;
  }
}
