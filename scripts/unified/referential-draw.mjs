// This generator is invoked with the full published revision only
// after freezing the detached pilot, evaluator, budgets and controls.
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {ring,same} from './referential-world.mjs';
import {ceiling} from './referential-limits.mjs';

export const families=['relative','absolute','chain','distant','boundary','meaning','rare'];
function source(key){
  let count=0;
  const n=k=>createHash('sha256').update(key+'#'+count++).digest().readUInt32BE()%k;
  const any=a=>a[n(a.length)];
  const mix=a=>{
    a=a.slice();
    for(let j=a.length-1;j;j--){
      const i=n(j+1);[a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  };
  return {n,any,mix};
}
const range=n=>Array.from({length:n},(_,i)=>i);
const flip=(a,ids)=>a.map((x,i)=>ids.includes(i)?1-x:x);
function orient([x,y],operation){
  for(let r=0;r<operation%4;r++)[x,y]=[-y,x];
  return operation>=4?[-x,y]:[x,y];
}
const locate=p=>ring.findIndex(v=>same(v,p));
function build(kind,k,rng){
  const {n,any,mix}=rng;
  const rare=kind==='rare',conflict=kind==='meaning';
  const count=rare?2:4;
  const sx=5+n(2),sy=5+n(2);
  const positions=mix([[1,1],[sx,1],[1,sy],[sx,sy]]).slice(0,count);
  const sources=rare?[0,0]:mix(conflict?[0,0,0,1]:[0,1,0,1]);
  const phase=n(2),turn=n(8);
  const panels=positions.map(([x,y],i)=>{
    const weight=rare?4*i:3+n(3);
    const tokens=mix(range(8).map(j=>Number(j<weight)));
    return {x,y,base:sources[i],tokens};
  });
  const marked=panels.flatMap(t=>ring.map(p=>t.tokens[locate(orient(p,turn))]===phase?0:1));
  const relative=marked.map((b,j)=>sources[Math.floor(j/8)]?1-b:b);
  const policy=kind==='relative'||kind!=='absolute'&&k%2===0?'relative':'absolute';
  const goal=policy==='relative'?relative:marked;
  const marks=marked.map(()=>[]);
  const axis=any([[1,0],[0,1],[-1,0],[0,-1]]);
  const [u,v]=axis;
  const next=ring.map(([x,y])=>locate([x+u,y+v]));
  const connected=range(8).filter(j=>next[j]>=0);
  const border=range(8).filter(j=>next[j]<0);
  const linked=[],orphan=[],exposed=[];
  if(!conflict&&!rare){
    for(let i=0;i<count;i++){
      let active=kind==='boundary'?[]:[any(connected)];
      if(kind==='chain'){
        const a=any(connected.filter(j=>next[next[j]]>=0));
        active=[a,next[a]];
      }
      const isolated=any(border);
      orphan.push(8*i+isolated);
      marks[8*i+isolated]=[axis];
      for(const j of active){
        linked.push(8*i+j);
        exposed.push(8*i+next[j]);
        marks[8*i+j]=[axis];
      }
    }
  }
  let faults,limit,scopes=['contact','both'],second=goal;
  if(conflict){
    // With opposite references one whole panel distinguishes the goals.
    // Start exactly half way between them on even cases, closer to
    // the first convention otherwise. Both ends remain individually attainable.
    const diff=marked.flatMap((v,i)=>v===relative[i]?[]:[i]);
    faults=mix(diff).slice(0,k%2?2:4);
    limit=k%2?6:4;
    if(k%4>=2)limit+=8;
    scopes=['contact','contact'];
    second=policy==='relative'?marked:relative;
  }else if(rare){
    // One value only occurs in a single source. A common value and a
    // symbol-dependent rule both have witnesses but different implications.
    const where=panels[1].tokens.flatMap((a,j)=>a?[8+locate(orientInverse(ring[j],turn))]:[]);
    faults=mix(where).slice(0,k%2?1:2);
    limit=k%2?3:2;
    if(k%4>=2)limit+=4;
    second=goal.map(()=>phase);
    scopes=['contact','contact'];
  }else{
    const extra=mix(range(goal.length).filter(i=>!marks[i].length&&!exposed.includes(i)));
    if(kind==='distant'){
      scopes=['remote','both'];
      faults=[any(exposed),k%4===0?any(orphan):any(extra)];
      limit=4+k%3;
    }else if(kind==='boundary'){
      faults=[...mix(orphan).slice(0,2),...extra.slice(0,2)];
      limit=5;
    }else{
      const seed=k%2?[any(linked),any(orphan)]:[any(linked),any(exposed)];
      faults=[...new Set([...seed,...extra.slice(0,1+k%3)])];
      limit=faults.length+k%4;
    }
  }
  const world={panels,marks,start:flip(goal,faults),limit};
  const rules=[{scope:scopes[0],goal},{scope:scopes[1],goal:second}];
  const skins=[1,2].map(zoom=>{
    const pad=1+n(2);
    const offset=j=>n(65-(j+1)*(3*zoom+pad)-3*zoom);
    return {zoom,pad,z:mix(range(16)).slice(0,6),origin:[offset(sx),offset(sy)]};
  });
  const bound=ceiling(world,rules);
  return {kind,world,rules,skins,bound,design:{policy,phase,turn}};
}
function orientInverse(p,turn){
  return ring.find(q=>same(orient(q,turn),p));
}
export function generate(sha){
  assert(/^[0-9a-f]{40}$/.test(sha));
  const items=families.flatMap(kind=>range(16).map(i=>build(kind,i,source('references/v1/'+sha+'/'+kind+'/'+i))));
  const signature=t=>JSON.stringify([t.world.panels,t.world.start,t.world.marks]);
  assert.equal(new Set(items.map(signature)).size,items.length);
  return items;
}
