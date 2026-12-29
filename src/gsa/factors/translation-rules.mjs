// Compile a confirmed change into an operator on an entire footprint.
// A known step and a hypothesized rotation have different costs. The
// precondition includes every newly occupied point, not only the centre.
import {at,key,move,unit} from './scene.mjs';
import {aspect} from './relative-edits.mjs';
import {distances} from './obligation-tours.mjs';

const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const difference=(s,t)=>new Set([...s].filter(x=>!t.has(x)));
const same=(s,t)=>s.size===t.size&&[...s].every(x=>t.has(x));
function toCenter(a,b,x,y){
  return [(x+a-1)/2,(y+b-1)/2];
}
// The moment of a translated silhouette determines its displacement,
// even when most of the old silhouette overlaps the new one.
export function displacement(rule,actor,k=0){
  if(rule.kind!=='actor'||!move(rule.input)||actor.color!==rule.tone)return;
  const {a,b,color,area}=actor;
  const [w,h]=k&1?[rule.height,rule.width]:[rule.width,rule.height];
  if(w!==a||h!==b||!area)return;
  const entered=new Set(),left=new Set(),grounds=new Set();
  let dx=0,dy=0;
  for(const [u,v,before,after]of rule.part){
    if(before===after||before!==color&&after!==color)return;
    const [x,y]=toCenter(a,b,...aspect([u,v],k));
    if(!Number.isInteger(x)||!Number.isInteger(y))return;
    const add=after===color;
    const where=add?entered:left;
    const p=key([x,y]);
    if(where.has(p))return;
    where.add(p);grounds.add(add?before:after);
    dx+=add?x:-x;dy+=add?y:-y;
  }
  if(!left.size||left.size!==entered.size||grounds.size!==1||same(left,entered))return;
  const vector=[dx/area,dy/area];
  if(!vector.every(Number.isInteger)||!vector.some(Boolean))return;
  const footprint=new Set(actor.mask.map(key));
  const target=new Set(actor.mask.map(p=>key(at(p,vector))));
  if(!same(left,difference(footprint,target))||!same(entered,difference(target,footprint)))return;
  const d=unit.findIndex(t=>equal(t,aspect(unit[rule.input],k)));
  return {d,vector,ground:[...grounds][0],observed:k===0,examples:rule.observed??1};
}

export function translationRules(model,actor,menu,{turn=true,separate=false}={}){
  if(!actor||!menu.some(move))return [];
  return combineTranslations(model.rules,menu,turn,(rule,k)=>displacement(rule,actor,k),separate);
}
export function combineTranslations(records,menu,turn,read,separate){
  const table=new Map();
  for(const rule of records)for(const k of turn?[0,1,2,3,4,5,6,7]:[0]){
    // Rotating an operation and rotating its subject are distinct
    // hypotheses. Validate the silhouette in its observed orientation
    // before transporting the displacement while keeping it upright.
    let step=read(rule,separate?0:k);
    if(step&&separate&&k){
      const d=unit.findIndex(t=>equal(t,aspect(unit[step.d],k)));
      step={...step,d,observed:false,vector:aspect(step.vector,k)};
    }
    if(!step||!menu.includes(step.d))continue;
    const label=step.ground+'|'+step.d,groups=table.get(label)??new Map();
    table.set(label,groups);
    const match=key(step.vector);
    const old=groups.get(match)??{...step,examples:0,direct:0,observed:false};
    if(old.last===rule)continue;
    old.last=rule;
    old.observed||=step.observed;old.examples+=step.examples;
    if(step.observed)old.direct+=step.examples;
    groups.set(match,old);
  }
  const grounds=new Map();
  for(const groups of table.values()){
    const all=[...groups.values()],direct=all.filter(t=>t.observed);
    const eligible=direct.length?direct:all;
    // If the same control has incompatible displacements, reconsider
    // the need for an unobserved condition instead of taking a mean.
    if(eligible.length!==1)continue;
    const {last:source,...rule}=eligible[0];
    if(!grounds.has(rule.ground))grounds.set(rule.ground,[]);
    grounds.get(rule.ground).push(rule);
  }
  return [...grounds].map(([ground,rules])=>({ground,rules}));
}

export function explorePlacements(s,actor,context,left,{refused=new Set(),limit=900}={}){
  const {rules,ground}=context;
  const root=[actor.x,actor.y],start=key(root);
  const seen=new Map([[start,root]]);
  const original=new Set(actor.mask.map(p=>key(at(root,p))));
  const graph=new Map(),blocked=[],outside=[];
  let tested=0;
  for(const [here,origin]of seen){
    if(graph.size>=limit)break;
    const edges=[];
    graph.set(here,edges);
    for(const rule of rules){
      const {d,vector}=rule;
      if(refused.has(here+'>'+d))continue;
      const q=at(origin,vector);
      if(q[0]<0||q[1]<0||q[0]+actor.a>s.w||q[1]+actor.b>s.h){
        outside.push({here,rule});continue;
      }
      const next=key(q);
      if(!seen.has(next)){
        const touching=new Set();
        tested++;
        for(const delta of actor.mask){
          const p=at(q,delta);
          const color=s.rows[p[1]][p[0]];
          if(!original.has(key(p))&&!(context.fits?context.fits(delta,color,p):color===ground))
            touching.add(s.label(p)?.i??-1);
        }
        if(touching.size){
          blocked.push({here,rule,q,touching:[...touching]});continue;
        }
        seen.set(next,q);
      }
      edges.push({to:next,action:d});
    }
  }
  const paths=distances(graph,start,left);
  const frontier=blocked.filter(t=>paths.has(t.here)&&paths.get(t.here).length<left);
  return {start,seen,paths,graph,tested,frontier,outside,cut:seen.size>graph.size};
}
