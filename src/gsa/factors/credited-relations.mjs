// Marginal contribution to a demonstrated end. The arm given to the
// reader is a public prefix. Outcomes of unexecuted operations are never
// inputs. Literal appearances are retained locally, not across universes.
import {prepare,projections} from './projected-relations.mjs';
import {effects} from './changed-use.mjs';
import {descriptive,locus,move,unit,at,displacements,taxicab,key,sameCommand} from './scene.mjs';

function traits(t){
  if(!t)return [];
  return Object.entries(descriptive(t)).filter(([,v])=>v).map(([k])=>k);
}
function identify(t){
  return t?['shape/'+t.shape,'color/'+t.color,'kind/'+t.kind,'area/'+t.area,'size/'+t.a+'x'+t.b]:[];
}
export {movement as projectedContacts};
function movement(s,m,c){
  if(!move(c.d)||!m)return [];
  const {members,step}=m;
  const d=unit[c.d],destinations=new Set();
  for(const t of members){
    const p=at(t.p,d,step);
    destinations.add('actor/'+t.kind);
    const contacts=new Set();
    let off=false;
    for(const [x,y]of t.mask){
      const part=s.label([x+t.x+d[0]*step,y+t.y+d[1]*step]);
      if(!part)off=true;
      else if(part!==t)contacts.add(part);
    }
    if(off)destinations.add('edge');
    if(contacts.size>1)destinations.add('several');
    for(const q of contacts){
      if(!q.bounded){destinations.add('background');continue}
      const aligned=key(q.p)===key(p);
      if(aligned)destinations.add('center');
      if(q.shape===t.shape)destinations.add('counterpart');
      if(q.color===t.color)destinations.add('same ink');
      for(const f of traits(q))destinations.add('meet/'+f);
      for(const f of identify(q))destinations.add('reach/'+f);
    }
  }
  return [...destinations];
}
// This is a proposal for the subject and sampling interval, not a
// declaration of controllability. Ambiguous displacements are retained.
export function recentlyMoved(before,b,s,last){
  if(before&&b&&move(b.d)){
    const moving=displacements(before,s).pairs.filter(({d})=>d.every((v,i)=>Math.sign(v)===unit[b.d][i]));
    const steps=new Set(moving.map(t=>taxicab(t.old.p,t.now.p)));
    if(steps.size===1&&moving.length<=8)return {members:moving.map(t=>t.now),step:[...steps][0]};
  }
  if(!last)return;
  const now=last.members.map(t=>s.kinds.get(t.kind)?.find(u=>key(u.p)===key(t.p)));
  if(now.every(Boolean))return {members:now,step:last.step};
}
const bits=(mask,fields,prefix)=>fields.flatMap((k,i)=>mask&(1<<i)?[prefix+k]:[]);
function subject(s,a,m){
  if(a.p){
    const t=locus(s,a.p);
    if(!t)return ['point','unbound'];
    return ['point',...traits(t),...identify(t),key(t.p)===key(a.p)?'center':'offset'];
  }
  if(move(a.d))return ['move','direction/'+a.d,...movement(s,m,a)];
  return ['button','control/'+a.d];
}
export function readContributions(s,prior,motion){
  const before=prior?.s,b=prior?.command;
  const project=before&&prepare(before,b,s);
  return a=>{
    const role=subject(s,a,motion);
    const delta=[],relation=[];
    if(before){
      const earlier=new Set(subject(before,a,prior.motion)),now=new Set(role);
      for(const k of now)if(!earlier.has(k))delta.push('became/'+k);
      for(const k of earlier)if(!now.has(k))delta.push('lost/'+k);
      const q=project(a);
      relation.push(...bits(q.projections,projections,'project/'),...bits(q.effects,effects,'rel/'));
      if(!delta.length)delta.push('retained');
      if(sameCommand(a,b))delta.push('repeated');
    }
    return {role,delta,relation};
  };
}

const axes=['role','delta','relation'];
const sum=a=>a.reduce((n,t)=>n+t,0);
function record(a){
  const weights=new Map();
  return {add(t,weight=1){for(const f of t[a])weights.set(f,(weights.get(f)??0)+weight)},
    get(t){return weights.get(t)??0}};
}
// Keep the earlier successful examples and contrast them with actual
// nonterminal actions. Other proposals were not tried and remain unknown.
// Each past level contributes at most one unit of negative evidence.
export class CreditedRelations{
  constructor(cap=160){
    this.cap=cap;this.episodes=[];this.restart();
  }
  restart(){
    this.prior=undefined;this.motion=undefined;this.cached=undefined;
  }
  read(s){
    if(this.cached?.scene===s)return this.cached.read;
    const read=readContributions(s,this.prior,this.motion);
    this.cached={scene:s,read};
    return read;
  }
  branch(s,b,n){
    const next=recentlyMoved(s,b,n,this.motion);
    return readContributions(n,{s,command:b,motion:this.motion},next);
  }
  remember(description,credit){
    if(credit){
      this.episodes.push({positive:description,other:this.recent??[]});
      this.recent=[];
      this.model=undefined;
    }else{
      (this.recent??=[]).push(description);
      if(this.recent.length>this.cap)this.recent.shift();
    }
  }
  advance(s,b,n,credit){
    this.remember(this.read(s)(b),credit);
    if(!n||credit){this.restart();return}
    this.prior={s,command:b,motion:this.motion};
    this.motion=recentlyMoved(s,b,n,this.motion);
    this.cached=undefined;
  }
  compile(){
    if(this.model)return this.model;
    const table={};
    for(const k of axes){
      const yes=record(k),no=record(k);
      for(const e of this.episodes){
        yes.add(e.positive);
        for(const t of e.other)no.add(t,1/e.other.length);
      }
      const weight=f=>(yes.get(f)-no.get(f))/(yes.get(f)+no.get(f)+1);
      table[k]=weight;
    }
    this.model=table;return table;
  }
  scores(t){
    const model=this.compile(),score={};
    for(const k of axes)score[k]=sum(t[k].map(f=>model[k](f)))/Math.sqrt(Math.max(1,t[k].length));
    return {...score,combined:score.role+score.relation+score.delta};
  }
  proof(t){
    const model=this.compile();
    return axes.flatMap(k=>t[k].map(f=>({axis:k,f,weight:model[k](f)})))
      .filter(q=>q.weight).sort((a,b)=>Math.abs(b.weight)-Math.abs(a.weight));
  }
}

// Alternatives from the public command vocabulary, before any result
// is known. This is a deliberate lower bound on the click repertoire.
export function representatives(s,menu){
  const candidates=menu.filter(d=>d>0&&d<6).map(d=>({d}));
  if(menu.includes(6))for(const t of s.objects)candidates.push({d:6,p:t.point});
  return candidates;
}
