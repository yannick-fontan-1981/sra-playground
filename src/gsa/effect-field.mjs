// Learn conditional writes from public observations. Components of a single
// result can have different causes (a moved token and a fuel indicator, for
// instance). Never treat an unseen component or a level change as a write.
import {compileWorld,seek} from './possible-world.mjs';
import {observedCommandKey as key} from '../sic/observed-command-frontier.ts';

const pos=(x,y,w)=>y*w+x;
const at=(rows,p)=>rows[Math.floor(p/rows[0].length)][p%rows[0].length];
const distinct=items=>[...new Set(items)];
const same=(values,other)=>values.length===other.length&&values.every((v,i)=>v===other[i]);
export function patches(before,after){
  const h=before.length,w=before[0].length;
  if(h!==after.length||w!==after[0].length)return [];
  const left=new Set();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)
    if(before[y][x]!==after[y][x])left.add(pos(x,y,w));
  const parts=[];
  for(const p of left){
    left.delete(p);
    const points=[p];
    let l=w,t=h,r=0,b=0;
    for(const q of points){
      const x=q%w,y=Math.floor(q/w);
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      for(const [i,j] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
        if(i>=0&&i<w&&j>=0&&j<h&&left.delete(pos(i,j,w)))points.push(pos(i,j,w));
      }
    }
    points.sort((a,b)=>a-b);
    const from=points.map(p=>at(before,p)),to=points.map(p=>at(after,p));
    parts.push({points,from,to,box:[l,t,r,b]});
  }
  return parts;
}

const covers=(rows,m,which)=>m.points.every((p,i)=>at(rows,p)===m[which][i]);
function contains([l,t,r,b],{action_ref,data}){
  if(action_ref!=='ACTION6')return;
  return l<=data.x&&r>=data.x&&t<=data.y&&b>=data.y;
}
const sortLargest=(a,b)=>b.points.length-a.points.length;
const state=(part,role)=>role+'.'+part;
const sId=m=>m.points.join(',');
const inverse=k=>k.startsWith('!')?k.slice(1):'!'+k;

export class EffectField {
  constructor(knowledge){
    this.k=knowledge;
    this.reset();
  }
  reset(){
    this.slots=new Map();
    this.actions=new Map();
    this.links=new Map();
    this.seen=new Set();
    this.sequence=[];
    this.attempts=new Set();
    this.source=undefined;
    this.last=undefined;
  }
  // Identify the command context from the visible part of the model
  // on which it previously acted. Only these cells are predicted.
  anticipate(b,action,graph){
    const op=key(action),groups=this.actions.get(op);
    const candidates=[];
    if(groups)for(const slot of groups){
      const applicable=this.slots.get(slot).filter(m=>m.op===op&&covers(b.rows,m,'from')&&
        this.k.status(m.claim).state!=='refuted');
      if(!applicable.length||applicable.some(m=>!same(m.to,applicable[0].to)))continue;
      const m=applicable.at(-1);
      const proof=this.k.status(m.claim);
      if(proof.no>=proof.yes)continue;
      candidates.push(m);
    }
    this.pending=candidates.sort(sortLargest).slice(0,6);
    this.observation=b.o.observation_ref;
    this.novel=!this.seen.has(b.o.frame_hash);
    const prior=this.last;
    this.prior=prior?.points&&covers(b.rows,prior,'to')?prior:undefined;
    if(graph)for(const m of this.pending){
      const label='write/'+m.claim;
      if(!graph.nodes.has(label))graph.node(label,'site',{box:m.box});
      this.k.bind(graph,label,m.claim);
    }
    return this.pending.map(m=>({claim:m.claim,scope:this.source,from:m.ref,novel:this.novel,
      count:m.points.length,box:m.box,coherences:m.coherences,kind:'conditional-write'}));
  }
  record(b,command,next,credit){
    if(this.observation!==b.o.observation_ref)throw Error('Unbound conditional effect');
    this.source??=this.observation;
    this.seen.add(b.o.frame_hash);
    const after=next.o.observation_ref,op=key(command);
    const assessments=[];
    for(const m of this.pending){
      const matched=credit?null:covers(next.rows,m,'to');
      if(matched!==null)this.k.justify(m.claim,matched,{ref:after,before:this.observation,
        kind:'observed-write',prior:m.ref});
      assessments.push({claim:m.claim,matched,novel:this.novel});
    }
    this.pending=[];
    if(credit)return {assessments};
    const parts=patches(b.rows,next.rows).sort(sortLargest);
    const offered=parts.filter(x=>x.points.length<=b.rows.length*b.rows[0].length/4).slice(0,8);
    const learned=[];
    const changed=[];
    for(const m of offered){
      const id=sId(m);
      if(!this.slots.has(id)){
        if(this.slots.size>=512)continue;
        this.slots.set(id,[]);
      }
      const records=this.slots.get(id);
      const context=contains(m.box,command);
      const returning=records.find(p=>same(p.from,m.to)&&same(p.to,m.from));
      const coupled=offered.length>1;
      const coherences=distinct(['C11',...(returning?['C17']:[]),...(coupled?['C07']:[]),
        ...(context===false?['C22']:[])]);
      const duplicate=records.find(p=>p.op===op&&same(p.from,m.from)&&same(p.to,m.to));
      if(duplicate){
        changed.push(duplicate);
        continue;
      }
      if(records.length>=24)continue;
      const claim=this.k.expect({scope:'field/'+this.source,subject:op,relation:'conditional-change',
        when:{points:m.points,values:m.from},object:m.to,alternative:'other dependency or common clock'});
      const proof=this.k.justify(claim,true,{ref:after,before:this.observation,kind:'observed-write'});
      if(!this.actions.has(op))this.actions.set(op,new Set());
      this.actions.get(op).add(id);
      const rec={...m,claim,proof,coherences,op,command,ref:after};
      records.push(rec);
      if(returning)this.links.set(claim,returning.claim);
      learned.push({claim,coherences,returning:returning?.claim,local:context});
      changed.push(rec);
    }
    const keep=this.prior?covers(next.rows,this.prior,'to'):undefined;
    const trace={op,source:this.observation,after,changed:changed.map(m=>m.claim),
      ...(this.prior?{previous:this.prior.claim,preserved:keep}:{})};
    this.sequence.push(trace);
    this.last=changed[0]??(keep?this.prior:undefined);
    return {assessments,learned,parts:parts.length,retained:trace.preserved};
  }
  // Reconstruct a small relational world from real reciprocal changes. It
  // has only observed values and interventions. Independent cells are never
  // assumed when overlapping changes might have a common cause.
  closure(b,target,excluded=new Set()){
    const groups=[],used=new Set(),ops=new Map(),facts=[],laws=[],entities={};
    for(const entries of this.slots.values()){
      const first=entries[0];
      if(groups.length===8)break;
      // A multi-patch command cannot be credited with independent
      // writes when a later trial from the same local state contradicted it.
      if(entries.some(x=>this.k.status(x.claim).state!=='supported'))continue;
      if(first.points.some(p=>used.has(p)))continue;
      const live=entries.filter(x=>this.k.status(x.claim).state==='supported'&&!excluded.has(x.op)&&
        b.o.available_action_refs.includes(x.command.action_ref));
      if(!live.length||live.some(x=>!same(x.from,first.from)&&!same(x.from,first.to)||
        !same(x.to,first.from)&&!same(x.to,first.to)))continue;
      const positive=covers(b.rows,first,'to');
      if(!positive&&!covers(b.rows,first,'from'))continue;
      const site='s'+groups.length;
      groups.push({site,live,first});
      for(const p of first.points)used.add(p);
      entities[site]='site';
      const fact=state(site,'changed');
      if(positive)facts.push(fact);
      for(const m of live){
        if(!ops.has(m.op)){
          const name='c'+ops.size;
          entities[name]='instrument';
          ops.set(m.op,{op:'use.'+name,command:m.command});
        }
        const on=same(m.to,first.to);
        laws.push([ops.get(m.op).op,on?inverse(fact):fact,on?fact:inverse(fact)]);
      }
    }
    const required=groups.flatMap(g=>{
      const match=target(g);
      if(typeof match!=='boolean')return [];
      return [(match?'':'!')+state(g.site,'changed')];
    });
    if(!required.length||!laws.length)return;
    const spec={entities,initial:facts.join(' '),objective:required.join(' '),
      laws,hidden:'',coherences:['C11','C17','C21','C27']};
    const plan=seek([compileWorld(spec)],'reach',512);
    if(plan.status!=='found'||!plan.path.length||plan.path.length>b.left)return;
    const actions=plan.path.map(cmd=>[...ops.values()].find(p=>p.op===cmd).command);
    return {spec,actions,claims:groups.flatMap(g=>g.live.map(x=>x.claim))};
  }
}
