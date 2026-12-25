// Only interior changes seed a new hypothesis. Retain peripheral
// evidence to check a previously established material exchange.
// Evidence belongs to a witnessed command in this episode. It is
// discarded at a boundary or a discontinuity in observations.
import {opKey} from './effects.mjs';
import {at,key,move} from './scene.mjs';

export function footprint({old,command,next,ref,edits}){
  if(!edits?.core)return;
  const {w,h}=old,rim=Math.min(w,h)/16,changes=new Map(),all=new Map(),tones=new Set();
  for(const [x,y] of edits.indices){
    const from=old.rows[y][x],to=next.rows[y][x],pair=[from,to];
    all.set(y*w+x,pair);
    if(Math.min(x,y,w-x-1,h-y-1)<rim)continue;
    changes.set(y*w+x,pair);
    tones.add(from);tones.add(to);
  }
  return {command,ref,w,h,changes,all,tones};
}
export function reversedPart(a,b){
  if(!a||!b||a.w!==b.w||a.h!==b.h)return 0;
  let mass=0;
  const [smaller,larger]=a.changes.size<b.changes.size?[a,b]:[b,a];
  for(const [i,[before,after]] of smaller.changes){
    const past=larger.changes.get(i);
    if(past&&past[0]===after&&past[1]===before)mass++;
  }
  return mass;
}
// A previous change of B may have consumed a condition that a
// different command A can restore. A complete inverse undoes B and
// is not a selective preparation. No evidence of sufficiency yet.
export function compensations(history,command,protect){
  const key=opKey(command),activity=history.filter(e=>opKey(e.command)===key);
  const result=new Map();
  for(const a of history){
    const name=opKey(a.command);
    if(name===key||a.tones.has(protect))continue;
    for(const b of activity){
      const mass=reversedPart(a,b);
      if(!mass||mass===b.changes.size)continue;
      const ratio=mass/Math.sqrt(a.changes.size*b.changes.size);
      if(!result.has(name)||ratio>result.get(name).ratio)result.set(name,{command:a.command,
        ref:a.ref,effect:b.ref,mass,ratio});
    }
  }
  return [...result.values()].sort((a,b)=>b.ratio-a.ratio);
}

// A hypothesis about a prerequisite must be distinct from the goal.
// Infer which material was restored from the original pair of effects.
function returns(history,demand,event,prior,protect){
  if(!event)return [];
  const trials=history.filter(t=>opKey(t.command)===opKey(demand));
  if(prior.proposal){
    if(event.tones.has(protect))return [];
    const proof=trials.filter(t=>{
      const mass=reversedPart(t,event);
      return mass>0&&mass<t.changes.size;
    });
    return [...event.all].flatMap(([i,[x,y]])=>proof.some(t=>t.all.get(i)?.[0]===y&&t.all.get(i)[1]===x)?[[i,x,y]]:[]);
  }
  const a=history.find(t=>t.ref===prior.ref);
  const b=history.find(t=>t.ref===prior.effect);
  if(!a||!b||!event)return [];
  const allowed=new Set();
  for(const [i,[from,to]] of a.changes){
    const u=b.changes.get(i);
    if(u&&u[0]===to&&u[1]===from)allowed.add(from+','+to);
  }
  const hits=[];
  for(const [i,[x,y]] of event.all){
    if(!allowed.has(x+','+y))continue;
    if(trials.some(t=>t.all.get(i)?.[0]===y&&t.all.get(i)[1]===x))hits.push([i,x,y]);
  }
  return hits;
}
function terms(s,goal){
  const objects=goal.marks.map(k=>s.objects.find(t=>t.signature===k));
  if(objects.length&&objects.every(Boolean))return objects;
}
// Bind an interrupted goal by the enduring subject, its anticipated
// displacement and the independent reference objects, not by a policy.
export function interrupted(p,observed){
  const r=p.plan.registration;
  const failed=name=>observed[p.facts.findIndex(t=>t.relation===name)]?.matched===false;
  let pose=r;
  if(!pose&&move(p.c.d)&&p.plan.route?.every(t=>t===p.c.d)&&p.plan.route.length&&failed('placement')){
    const [actor,reference]=p.plan.terms;
    if(!actor||!reference)return;
    const q=p.facts.find(t=>t.relation==='placement'&&t.subject==='o'+actor.i);
    if(!q||!Array.isArray(q.expect))return;
    const source=actor.p,axis=q.expect.map((x,i)=>x-source[i]);
    if(!axis.some(Boolean))return;
    const n=p.plan.route.length,end=at(source,axis,n);
    if(key(end)!==key(reference.p))return;
    pose={source,axis,projection:q.expect,n,end,weight:1,reference:[reference.p],witness:reference.p};
  }else if(!pose||!failed('registrationStep'))return;
  // Do not silently carry independent claims about other actors
  // into a new scene. Reproject them after the repair has been observed.
  const {others,...focus}=pose;
  return {command:p.c,marks:p.plan.terms.map(t=>t.signature),r:focus,ref:p.ref};
}

function linkAt(t){
  return t.links[t.cursor];
}
const pending=t=>linkAt(t)?.command??t.goal.command;
const demand=t=>t.links[t.cursor+1]?.command??t.goal.command;
const size=t=>t.goal.r.n*(t.links.length+1)-t.cursor;

export function repairControl(e,b){
  const t=e.condition;
  if(!t?.before||t.stage!=='supply'||!b.canUndo||b.left<=size(t))return;
  return {host:'undo',before:t.before,ref:b.o.observation_ref,
    rationale:'return to the refusal to isolate the proposed prerequisite',restoreCause:t,
    question:{failed:linkAt(t).denied,prior:linkAt(t).ref,effect:linkAt(t).effect}};
}
export function afterReturn(e,p,exact){
  if(exact&&p.restoreCause){
    const {before,...trial}=p.restoreCause;
    e.condition={...trial,controlled:true};
  }else{
    e.condition=undefined;
    e.interventions=[];
  }
}
// Use a previous selective reversal if one exists. A transferred
// proposal only supplies an unobserved link. No dependency can rely
// on a command that already depends on it.
function propose(e,p,event,goal,options,suffix=[]){
  const history=e.interventions;
  if(!goal||!terms(event.next,goal))return;
  const attempted=e.exclusions??=new Set();
  const except=new Set([opKey(goal.command),...suffix.map(t=>opKey(t.command))]);
  const clause=best=>[goal.marks.join('|'),opKey(p.c),opKey(best.command),best.ref,best.effect].join('/');
  const eligible=t=>!except.has(opKey(t.command))&&!attempted.has(clause(t));
  const offers=compensations(history,p.c,p.plan.terms[0].color).filter(eligible);
  if(!offers.length&&e.dependencies){
    offers.push(...e.dependencies.forecast(event.next,p.c,history,except).filter(eligible));
  }
  if(!offers.length)return;
  const best=offers[0];
  attempted.add(clause(best));
  const link={...best,denied:p.ref};
  e.condition={stage:'supply',goal,links:[link,...suffix],cursor:0,before:options.noIsolate?undefined:p.snapshot};
  return {denied:p.ref,candidates:offers.length,best};
}
function consume(a,repair){
  let used=0;
  if(a&&repair?.points)for(const [i,x,y] of repair.points){
    if(a.all.get(i)?.[0]===y&&a.all.get(i)[1]===x)used++;
  }
  return used;
}

export function reviewRepair(e,p,event,credit,observed,options={}){
  const history=e.interventions??=[];
  const {repair:t,registration:r}=p.plan;
  const evaluation=key=>observed[p.facts.findIndex(x=>x.relation===key)]?.matched;
  e.condition=undefined;
  if(credit||!event?.edits)return;
  const a=footprint(event);
  if(!a){
    if(!t)return propose(e,p,event,interrupted(p,observed),options);
    if(t.stage==='supply'&&!t.cursor&&options.chains&&!options.flatNeed){
      const next=propose(e,p,event,t.goal,options,t.links);
      if(next)return {...next,confirmed:false,restored:0};
    }
  }
  if(t?.stage==='supply'){
    const best=linkAt(t),next=demand(t);
    const points=returns(history,next,a,best,p.plan.terms[0].color);
    if(a)history.push(a);
    const used=consume(a,t);
    const restored=points.length&&(!t.cursor||used)&&terms(event.next,t.goal);
    if(restored){
      const cursor=t.cursor+1;
      const relation=e.dependencies?.relation(p.s,next,p.c);
      if(used&&t.controlled)e.dependencies?.remember(t,p.ref);
      e.condition={...t,stage:cursor===t.links.length?'retry':'supply',
        points,restored:p.ref,before:undefined,cursor,relation,controlled:t.controlled&&!t.cursor};
    }
    return {confirmed:!!restored,restored:points.length,...t.cursor>0&&{used}};
  }
  if(a)history.push(a);
  if(t?.stage==='retry'){
    const moved=evaluation('registrationStep')===true;
    const used=moved?consume(a,t):0;
    if(used&&t.controlled)e.dependencies?.remember(t,p.ref);
    if(used&&r.n>1&&!options.noRenewal){
      const shifted=event.delta.pairs.find(x=>x.old===p.plan.terms[0])?.now;
      if(shifted){
        const update={...r,n:r.n-1,source:r.projection,projection:at(r.projection,r.axis),inverse:false};
        const goal={...t.goal,r:update,marks:[shifted.signature,...t.goal.marks.slice(1)]};
        if(terms(event.next,goal))e.condition={stage:'supply',goal,links:t.links,cursor:0,renew:p.ref};
      }
    }
    return {moved,used,replenished:t.points.length,controlled:!!t.controlled};
  }
}
export function offerRepair(e,s,menu,left,plans){
  const t=e.condition;
  if(!t)return;
  const {goal,links,stage,cursor}=t,{r}=goal;
  const retry=stage==='retry';
  const markers=terms(s,goal);
  const chain=links.map(k=>k.command).concat(goal.command);
  if(!markers||chain.some(a=>!menu.includes(a.d))||size(t)>left)return;
  const path=Array.from({length:r.n},()=>chain).flat().slice(cursor);
  const route=path.map(c=>c.p??c.d);
  const confidence=Math.min(...links.map(t=>t.ratio));
  plans.push({command:pending(t),relation:retry?'registration':'restoration',repair:t,
    registration:retry?r:undefined,terms:markers,route,utility:r.weight+confidence});
}
export function bindRepair(plan,graph,ask,e){
  const t=plan.repair;
  if(!t)return;
  const {goal,stage,renew,restored,controlled,cursor,links}=t;
  const {denied,...best}=linkAt(t)??links.at(-1);
  const nodes=links.map((t,i)=>graph.node('supply/'+i,'intervention',{source:t.ref,input:t.command}));
  nodes.push(graph.node('need','intervention',{failure:goal.ref,input:goal.command}));
  const hypotheses=links.map((t,i)=>graph.echo(
    graph.link(nodes[i],'enablesResponse',nodes[i+1],'hypothesis'),
    [{observed:t.ref,consumed:t.effect,refused:t.denied,renew,restored}]));
  const h=hypotheses[Math.max(cursor-1,0)];
  if(stage==='supply')ask('partialReturn',null,true,'a proposed intervention fails to restore a missing condition',n=>{
    const f=footprint(e.previous);
    return !!terms(n,goal)&&(!cursor||!!consume(f,t))&&!!returns(e.interventions,demand(t),f,best,plan.terms[0].color).length;
  });
  // A different hypothesis can predict the same kind of response
  // for a different reason. Bind this claim to its own experiment.
  const recovery=controlled&&cursor?ask('enablesResponse',null,true,h.alternative,
    ()=>!!e.previous.edits?.core,undefined,{refusal:links[cursor-1].denied,preparation:restored}):undefined;
  return {stage,best,demand:demand(t),denied,renew,restored,recovery,controlled:!!controlled,alternative:h.alternative,
    ...links.length>1&&{chain:links,cursor,origin:goal.ref}};
}
