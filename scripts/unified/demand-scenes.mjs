// Constructed worlds. The examiner creates effect tables, never a
// sequence of commands. No fixture or identifier is imported by play.
import {buildMotion} from '../../src/gsa/factors/participant-motion.mjs';

export const development=['release','preserve','make','irrelevant'];
export const reserved=['double','remote','trapped','spoiling'];
export const seeds=[1729,2718,31415,65537];
function permutation(n,next){
  const row=Array.from({length:n},(_,i)=>i);
  if(next)for(let j=n-1;j;j--){
    const i=next()%(j+1);
    [row[i],row[j]]=[row[j],row[i]];
  }
  return row;
}
export function instance(kind,{seed=0,extra=0}={}){
  if(![...development,...reserved].includes(kind))throw Error(kind);
  let random=seed;
  const next=seed?()=>random=(Math.imul(random,1664525)+1013904223)>>>0:undefined;
  const span=next?4+next()%7:5;
  const places=[],groups=[[]],targets=[],edges=[],guards=[];
  let count=0;
  const site=()=>count++;
  const actor=(x,lead=false)=>{
    const i=places.push(x)-1;
    if(lead)groups[0].push(i);else groups.push([i]);
    return i;
  };
  const path=()=>{
    const lane=Array.from({length:span+1},site);
    const i=actor(lane[0],true);
    for(let j=1;j<lane.length;j++)edges.push([i,0,lane[j-1],lane[j]]);
    return [i,lane];
  };
  const [a,line]=path();
  targets.push([a,[line[span]]]);
  const required=[];
  if(kind==='make'||kind==='preserve'){
    const [b,second]=path();
    targets.push([b,[second[span-1]]]);
    const side=site(),end=second[span];
    const i=actor(kind==='preserve'?end:side);
    edges.push([i,1,side,end],[i,2,end,side]);
  }else if(kind==='remote'){
    const side=site(),switchAt=site(),i=actor(side);
    edges.push([i,1,side,switchAt],[i,2,switchAt,side]);
    guards.push({sources:[switchAt],targets:[{site:line[span-1]}],op:'some'});
  }else if(kind==='irrelevant'){
    const side=site(),i=actor(side);
    edges.push([i,1,side,site()]);
  }else{
    for(const x of kind==='double'?[1,span-1]:[Math.floor(span/2)]){
      const blocked=line[x],i=actor(blocked),off=kind==='spoiling'?line[span]:site();
      edges.push([i,1,blocked,off]);
      required.push(blocked);
    }
  }
  // The appended actors can be selected and moved in disconnected
  // components. They are deliberately not marked as distractors.
  for(let k=0;k<extra;k++){
    const x=site(),i=actor(x);
    edges.push([i,1,x,site()]);
  }
  const p=permutation(count,next),who=permutation(places.length,next);
  const buttons=permutation(3,next).map(i=>i+1),modes=permutation(groups.length,next);
  const reorder=(items,order)=>{
    const answer=[];
    items.forEach((v,k)=>answer[order[k]]=v);
    return answer;
  };
  const steps=places.map(()=>[]);
  for(const [i,d,x,y] of edges)(steps[who[i]][buttons[d]]??=[])[p[x]]=p[y];
  const rules=guards.map(g=>({...g,sources:g.sources.map(x=>p[x]),targets:g.targets.map(t=>({site:p[t.site]}))}));
  const switches=kind==='trapped'?modes.map((_,k)=>k===modes[0]?modes:[]):undefined;
  const domain=buildMotion({count,actions:[1,2,3],steps,selectable:modes,rules,switches,
    groups:reorder(groups.map(row=>row.map(i=>who[i])),modes),
    goals:[{assignments:targets.map(([i,xs])=>[who[i],xs.map(x=>p[x])])}]});
  const state={mode:modes[0],places:reorder(places.map(x=>p[x]),who)};
  const assistance={vacant:required.map(x=>p[x])};
  return {domain,state,remaining:span+6,assistance,possible:!['trapped','spoiling'].includes(kind)};
}
