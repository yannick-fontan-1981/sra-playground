// Invert a question about a conflicting effect. Decide which assumptions
// about its setting are preventing an informative measurement. Locations
// and role numbers enter the adapter, never the choice of invariants.
import {key,vector,move} from './scene.mjs';
import {fits,uniformCuts} from './contrast-catalogue.mjs';
import {allocations} from './support-allocations.mjs';
import {opening} from './lift-conditions.mjs';
import {broaden,widerContact} from './other-witnesses.mjs';

const limits=new Map();
function terms(n){
  if(!Number.isSafeInteger(n)||n<2||n>8)return;
  if(!limits.has(n))limits.set(n,uniformCuts(allocations(2*n).map(t=>t.features)));
  return limits.get(n);
}
function settings(t,known){
  return {...t.features,otherSource:t.cells.some(p=>!known.has(t.source.label(p).color))};
}
const samePose=(a,b)=>a.rotated===b.rotated&&key(a.center)===key(b.center);
const positionAt=p=>p.split(',').map(Number);
export function catalogue(problem,poses,start,reserve){
  const {source,actor,history,motions}=problem;
  const bank=terms(actor.area);
  if(!bank||!motions.length||history.length<2)return;
  const cuts=fits(bank,history);
  if(cuts.length<2)return;
  const context={...problem,cuts};
  const root=widerContact(context,start,'component');
  if(!root)return;
  const colours=new Set(history.flatMap(t=>t.cells.map(p=>source.label(p).color)));
  const conditions=t=>settings({...t,source},colours);
  const {routes}=broaden(context,start,motions,'component',4,true);
  const possibilities=routes.map(route=>({route,contexts:route.map(conditions),
    price:route.length*2,answers:route.at(-1).votes}));
  const past=history.map(conditions);
  const answer=opening(past,possibilities);
  const summaries=answer.results.map(t=>({release:t.release,paths:t.members.length,
    price:t.cost,distinctions:t.pairs}));
  let future=0,related=0;
  for(const position of poses){
    const plan=widerContact(context,position,'component');
    if(plan){future++;if(plan.split)related++}
  }
  const selected=answer.results.flatMap(t=>t.members.map(i=>({
    variant:i,release:t.release,priority:t.changes.length,route:possibilities[i].route,
    price:possibilities[i].price,distinctions:t.pairs})));
  const question={prepared:bank.length,laws:cuts.length,offers:routes.length,
    status:answer.status,possibilities:answer.options,releases:summaries,future,related,reserve};
  return {context,root,question,selected,conditions};
}
export function choice(study,budget){
  const {tried,failed,selected}=study;
  const candidates=selected.filter(t=>!tried.has(t.variant)&&t.price<=budget).map(t=>({
    ...t,postpone:failed.has(key(t.route.at(-1).position))}));
  candidates.sort((a,b)=>Number(a.postpone)-Number(b.postpone)||a.priority-b.priority||
    b.distinctions*(1+a.price)-a.distinctions*(1+b.price)||a.price-b.price||a.variant-b.variant);
  return candidates[0];
}

// Reconstruct a context only while its public participants keep the
// same pose. A different setting must acquire its own observations.
export class SurveySource{
  constructor(){this.clear()}
  clear(){
    this.motions=new Map();this.rejected=new Set();
    this.snapshot=undefined;
  }
  sample({before,prior,command,scheduled,observed,program}){
    if(!scheduled?.view)return;
    const {actor,plan}=scheduled.view;
    const start=prior.actor.p,end=actor.p;
    if(move(command.d)){
      const delta=vector(start,end),last=this.motions.get(command.d);
      if(last&&key(last)!==key(delta)||!delta.some(Boolean))this.rejected.add(command.d);
      else this.motions.set(command.d,delta);
    }
    if(!scheduled.scopes?.length){this.snapshot=undefined;return}
    const pose=scheduled.proof.forecast;
    if(!this.snapshot||!samePose(this.snapshot.pose,pose)){
      this.snapshot={source:before,actor:prior.actor,pose,entries:new Map()};
    }
    const snapshot=this.snapshot,source=snapshot.source;
    const mover=plan.roles[0];
    const footprint=plan.queries.filter(t=>t.claims.some(c=>c.role===mover));
    const cells=footprint.map(t=>positionAt(t.id));
    if(cells.some(t=>!source.label(t)||source.label(t).color===actor.color))return;
    let result;
    for(const f of scheduled.scopes){
      if(f.a!==mover&&f.b!==mover)continue;
      const stationary=f.a===mover?f.b:f.a;
      const conflicts=footprint.filter(t=>t.claims.some(c=>c.role===stationary));
      const rivals=new Set(conflicts.map(t=>source.label(positionAt(t.id))));
      if(rivals.size!==1)continue;
      const [subject]=rivals;
      const measure=observed.next.edges.find(([a,b])=>a===mover&&b===stationary||b===mover&&a===stationary);
      if(!measure||conflicts.length!==f.features.shares||f.features.total!==snapshot.actor.area)continue;
      const answer=measure[0]===mover;
      const history=snapshot.entries.get(subject)??[];
      const first=history.some(t=>t.answer!==answer)&&!history.some(t=>t.answer===answer);
      const last={cells,answer,features:f.features};
      history.push(last);snapshot.entries.set(subject,history);
      if(!first||result)continue;
      // Never use observed colours as priorities. They bind only the
      // participants whose earlier evidence must remain consistent.
      const pair=[...new Set(cells.map(p=>source.label(p)))];
      const motions=[...this.motions].filter(([k])=>!this.rejected.has(k));
      const problem={source,actor:snapshot.actor,material:subject,pair,history,motions};
      const poses=[];
      for(let i=program.index;i<program.steps.length-1&&samePose(pose,program.poses[i]);i++){
        poses.push(positionAt(program.arrivals[i]));
      }
      result={problem,poses,start:end,reserve:program.steps.length-program.index};
    }
    return result;
  }
}
