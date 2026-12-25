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
function returns(history,demand,event,prior){
  const a=history.find(t=>t.ref===prior.ref);
  const b=history.find(t=>t.ref===prior.effect);
  if(!a||!b||!event)return [];
  const allowed=new Set();
  for(const [i,[from,to]] of a.changes){
    const u=b.changes.get(i);
    if(u&&u[0]===to&&u[1]===from)allowed.add(from+','+to);
  }
  const trials=history.filter(t=>opKey(t.command)===opKey(demand));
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
  return {command:p.c,marks:p.plan.terms.map(t=>t.signature),r:pose,ref:p.ref};
}
export function repairControl(e,b){
  const t=e.condition;
  if(!t?.before||t.stage!=='supply'||!b.canUndo||b.left<=t.goal.r.n*2)return;
  return {host:'undo',before:t.before,ref:b.o.observation_ref,
    rationale:'return to the refusal to isolate the proposed prerequisite',restoreCause:t,
    question:{failed:t.goal.ref,prior:t.best.ref,effect:t.best.effect}};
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
export function reviewRepair(e,p,event,credit,observed,options={}){
  const history=e.interventions??=[];
  const {repair,registration:r}=p.plan;
  const evaluation=key=>observed[p.facts.findIndex(t=>t.relation===key)]?.matched;
  e.condition=undefined;
  if(credit||!event?.edits)return;
  const a=footprint(event);
  if(repair?.stage==='supply'){
    const points=returns(history,repair.goal.command,a,repair.best);
    if(a)history.push(a);
    const restored=points.length&&terms(event.next,repair.goal);
    if(restored)e.condition={...repair,stage:'retry',points,restored:p.ref,before:undefined};
    return {confirmed:!!restored,restored:points.length};
  }
  if(a)history.push(a);
  if(!a&&!repair){
    const goal=interrupted(p,observed);
    if(!goal||!terms(event.next,goal))return;
    const attempted=e.exclusions??=new Set();
    const clause=best=>[goal.marks.join('|'),opKey(p.c),opKey(best.command),best.ref,best.effect].join('/');
    const offers=compensations(history,p.c,p.plan.terms[0].color)
      .filter(t=>!attempted.has(clause(t)));
    if(!offers.length)return;
    const best=offers[0];
    attempted.add(clause(best));
    e.condition={stage:'supply',goal,best,before:options.noIsolate?undefined:p.snapshot};
    return {denied:p.ref,candidates:offers.length,best};
  }
  if(repair?.stage==='retry'){
    const moved=evaluation('registrationStep')===true;
    let used=0;
    if(moved&&a)for(const [i,x,y] of repair.points){
      if(a.all.get(i)?.[0]===y&&a.all.get(i)[1]===x)used++;
    }
    if(used&&r.n>1&&!options.noRenewal){
      const shifted=event.delta.pairs.find(t=>t.old===p.plan.terms[0])?.now;
      if(shifted){
        const update={...r,n:r.n-1,source:r.projection,projection:at(r.projection,r.axis),inverse:false};
        const goal={...repair.goal,r:update,marks:[shifted.signature,...repair.goal.marks.slice(1)]};
        if(terms(event.next,goal))e.condition={stage:'supply',goal,best:repair.best,renew:p.ref};
      }
    }
    return {moved,used,replenished:repair.points.length,controlled:!!repair.controlled};
  }
}
export function offerRepair(e,s,menu,left,plans){
  const t=e.condition;
  if(!t)return;
  const {goal,best,stage}=t,{r}=goal;
  const retry=stage==='retry',action=retry?goal.command:best.command;
  const markers=terms(s,goal);
  if(!markers||!menu.includes(action.d)||!menu.includes(goal.command.d)||r.n*2-Number(retry)>left)return;
  const path=Array.from({length:r.n},()=>[best.command,goal.command]).flat().slice(+retry);
  const route=path.map(c=>c.p??c.d);
  plans.push({command:action,relation:retry?'registration':'restoration',repair:t,
    registration:retry?r:undefined,terms:markers,route,utility:r.weight+best.ratio});
}
export function bindRepair(plan,graph,ask,e){
  const t=plan.repair;
  if(!t)return;
  const {best,goal,stage,renew,restored,controlled}=t;
  const a=graph.node('supply','intervention',{source:best.ref});
  const b=graph.node('need','intervention',{failure:goal.ref});
  const h=graph.echo(graph.link(a,'enablesResponse',b,'hypothesis'),[{observed:best.ref,consumed:best.effect,renew,restored}]);
  if(stage==='supply')ask('partialReturn',null,true,'the previous operation fails to restore a missing condition',
    n=>!!terms(n,goal)&&!!returns(e.interventions,goal.command,footprint(e.previous),best).length);
  else if(controlled)ask('enablesResponse',null,true,h.alternative,
    ()=>!!e.previous.edits?.core);
  return {stage,best,demand:goal.command,denied:goal.ref,renew,restored,controlled:!!controlled,alternative:h.alternative};
}
