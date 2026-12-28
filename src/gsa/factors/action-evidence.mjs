// Local predicates common to a selected object, an empty hole in a
// display, a tiled field and a remote control. No absolute colour,
// axis, coordinate, board size or object identifier survives encoding.
import {at,grain,taxicab,unit,contains} from './scene.mjs';
import {Evidence} from './evidence.mjs';
import {checkTree,encode,predict} from './induction.mjs';

export const predicates=[
  'bounded','central','solid','equilateral','sparse','elongated','thin','small','inside',
  'withContents','junction','frame','repeated','homologous','contrast','rare','binary','many',
  'stableCore','underCross','opposite','surrounded','ring','touching',
  'touched','samePlace','sameClass','sameInk','related','moved'
];
const cell=(p,g)=>p.map(x=>Math.floor(x/g));
const near=(p,t,g)=>p.every((v,i)=>
  Math.abs(2*Math.floor(v/g)-Math.floor(t.bbox[i]/g)-Math.floor(t.bbox[i+2]/g))<=1);
const containsPoint=(t,p)=>contains(t.bbox,p);
const shapeKind=(a,b)=>!!b&&a.area===b.area&&Math.min(a.a,a.b)===Math.min(b.a,b.b)&&a.scale===b.scale;
export function perspective(s,prior){
  const grainSize=grain(s);
  const previous=prior?.p;
  const old=previous&&prior?.scene?.label(previous);
  const related=new Set();
  if(old)for(const i of old.neighbors)related.add(prior.scene.all[i]?.color);
  return {s,grainSize,prior,previous,old,related};
}
export function describePoint(view,p){
  const {s,grainSize:g,prior,previous,old,related}=view;
  const t=s.label(p);
  if(!t)return;
  const peers=s.inks.get(t.color);
  const cross=unit.slice(1).map(d=>s.label(at(p,d,g)));
  const flanks=cross.map(u=>u?.color),other=flanks.filter(v=>v!=null&&v!==t.color);
  const four=cross.every(Boolean);
  const altered=prior?.scene?.label(p);
  const center=near(p,t,g);
  const alteredAt=!!altered&&(altered.color!==t.color||!shapeKind(t,altered));
  const thin=Math.min(t.a,t.b)<=g;
  const radius=Math.max(1,Math.floor(t.scale/(2*g)));
  const distance=previous?taxicab(cell(p,g),cell(previous,g)):Infinity;
  const relevant=old&&distance<=radius+old.scale/g;
  return {
    bounded:t.bounded,central:center,solid:t.rectangular,equilateral:t.a===t.b,
    sparse:t.area*2<t.a*t.b,elongated:Math.min(t.a,t.b)*2<t.scale,
    thin,small:t.scale<=g*2,inside:!!t.container,withContents:!!t.encloses?.length,
    junction:t.neighbors.size>2,frame:t.margin<g,
    repeated:t.copies>1,homologous:t.repeats>t.copies||t.comparable>t.repeats,
    contrast:t.copies===1&&peers.length>1,rare:peers.length===1,binary:peers.length===2,many:peers.length>4,
    stableCore:four&&other.length===0,
    underCross:four&&flanks[0]===flanks[1]&&flanks[2]===flanks[3],
    opposite:four&&(flanks[0]===flanks[1])!==(flanks[2]===flanks[3]),
    surrounded:other.length===4,ring:other.length>1&&new Set(other).size===1,
    touching:other.length>0,
    touched:!!previous&&containsPoint(t,previous),samePlace:distance===0,
    sameClass:shapeKind(t,old),sameInk:!!old&&t.color===old.color,related:!!(relevant||related.has(t.color)),
    moved:alteredAt
  };
}
export function address(view,p){
  const facts=describePoint(view,p);
  return facts&&encode(facts,predicates);
}
export function validateEvidence(model){
  if(!model||Array.isArray(model)||Object.keys(model).sort().join()!=='access,choice')throw Error('Unexpected support model');
  for(const r of Object.values(model))checkTree(r,predicates);
  return model;
}
export function expectation(model,mask){
  const readings={};
  for(const [property,tree]of Object.entries(model)){
    const proof=[];
    const belief=predict(tree,mask,proof,predicates);
    readings[property]={belief,proof};
  }
  return readings;
}

function context(scene,event){
  const prior=event?.command?.p&&{scene:event.old.raw??event.old,p:event.command.p};
  return perspective(scene,prior);
}
function consequence(tree,view,p){
  const mask=address(view,p);
  if(mask===undefined)return;
  const proof=[];
  const belief=predict(tree,mask,proof,predicates);
  return {belief,proof};
}
// The same input class may be studied by any skill. Treat the external
// tree as one provisional observation per path, then pool actual returns
// through the shared evidence store. An established response or a new
// opening has the benefit of the doubt until a local trial fails.
export class ResponseHistory{
  constructor(tree){this.tree=tree;this.evidence=new Evidence()}
  forecast(scene,event,p){
    const fact=consequence(this.tree,context(scene,event),p);
    if(fact)return this.estimate(fact);
  }
  estimate(fact){return this.evidence.estimate(fact.proof.join('/'),fact.belief)}
  observe(estimate,changed,ref){
    this.evidence.resolve(estimate,changed,ref);
    return {changed,expected:estimate.value,matched:(estimate.value>.5)===changed};
  }
  challenge(first,event){
    return first.no>first.yes||!!event?.command?.p&&event.edits?.indices.length===0;
  }
}
// A transfer may replace an undecided probe by another probe. It cannot
// displace a plan, a controlled comparison or a live forecast. Its entire
// influence is bounded by that of the initial addressed-object score.
export function preferResponse(tree,scene,event,ranked,history){
  const base=ranked[0];
  if(base?.relation!=='responseTo'||!base.command.p)return;
  const view=context(scene,event);
  const scores=[];
  for(const plan of ranked){
    if(base.utility-plan.utility>.64)break;
    if(plan.relation!=='responseTo'||!plan.command.p)continue;
    const fact=consequence(tree,view,plan.command.p);
    if(!fact)continue;
    const estimate=history?.estimate(fact);
    scores.push({plan,...fact,belief:estimate?.value??fact.belief,estimate});
  }
  const first=scores[0];
  if(scores.length<2||first.plan!==base)return;
  const eligible=!history||history.challenge(first.estimate,event);
  const value=a=>a.plan.utility+(eligible?.64*(a.belief-first.belief):0);
  scores.sort((a,b)=>value(b)-value(a));
  const chosen=scores[0],alternative=scores[1];
  const responseLesson={before:first.plan.command.p,prior:first.belief,score:chosen.belief,
    paths:[first.proof,chosen.proof],cost:base.utility-chosen.plan.utility,compared:scores.length,
    changed:chosen!==first,...history&&{eligible,expected:first.estimate,selected:chosen.estimate}};
  return {...chosen.plan,responseLesson,utility:value(chosen),margin:value(chosen)-value(alternative)};
}
