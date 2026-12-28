// Distil terminal arrangements. Each successful sample ends at the
// last public input, since the succeeding frame can be a new task.
// The outcome label is the official credit, never the agent's guess.
import {samePoint as compare} from './geometry.mjs';
import {trellises} from './trellis.mjs';

export function orbit(points){
  const forms=new Map();
  for(let t=0;t<8;t++){
    const xy=points.map(([x,y])=>{
      const a=t&1?-x:x,b=t&2?-y:y;
      return t&4?[b,a]:[a,b];
    });
    const l=Math.min(...xy.map(x=>x[0])),u=Math.min(...xy.map(x=>x[1]));
    const shape=xy.map(([x,y])=>[x-l,y-u]).sort(([a,b],[c,d])=>a-c||b-d);
    forms.set(shape.join('/'),shape);
  }
  return [...forms.values()].sort((a,b)=>a.join('/')<b.join('/')?-1:1);
}
export function shapes(points,anchor,limit=5){
  // Connected subsets only. The anchor, when supplied, must take
  // part in the proposed achievement.
  const found=new Map(),seen=new Set();
  function step(ids){
    const id=ids.slice().sort((a,b)=>a-b).join('/');
    if(seen.has(id)||seen.size>4096)return;
    seen.add(id);
    const part=ids.map(i=>points[i]);
    if(part.length>1){
      const item=orbit(part)[0];
      found.set(item.join('/'),item);
    }
    if(part.length>=limit)return;
    for(const [j,[x,y]] of points.entries()){
      if(ids.includes(j))continue;
      if(part.some(([a,b])=>Math.max(Math.abs(a-x),Math.abs(b-y))===1))step([...ids,j]);
    }
  }
  if(points.length<=16)for(const [i,p] of points.entries())if(!anchor||compare(p,anchor))step([i]);
  return found;
}

// Cut when the active surface changes. Only infer an unobserved
// final inscription after repeated visible returns within this run.
export class Attendance{
  constructor({roundLaws=false}={}){this.samples=[];this.maxReply=roundLaws?3:1}
  see(s,point,after,credit,ref){
    const boards=point?trellises(s).filter(t=>t.hit(point)!=null):[];
    const g=boards.length===1?boards[0]:null;
    if(!g){this.pending=null;return}
    const site=g.hit(point),a=g.sample(s);
    if(this.pending?.id!==g.id||this.pending.next.some((v,i)=>a[i]!==v))this.pending=null;
    const x=this.pending??{id:g.id,empty:a[site],responses:[],negatives:[]};
    this.pending=null;
    const occupied=(values,v)=>values.flatMap((k,i)=>k===v?[g.p(i)]:[]);
    if(a[site]!==x.empty)return;
    if(credit){
      if(x.responses.length<2||a.some(v=>![x.empty,x.mine,x.theirs].includes(v)))return;
      const anchor=g.p(site),final=[...occupied(a,x.mine),anchor];
      if(final.length>16)return;
      const {responses,negatives}=x;
      this.samples.push({ref,responses,negatives,final,anchor});
      return;
    }
    if(!after||s.w!==after.w||s.h!==after.h)return;
    const next=g.sample(after),mine=next[site];
    const other=g.items.filter(({i})=>i!==site&&a[i]!==next[i]);
    if(mine===x.empty||other.length>this.maxReply||other.some(t=>a[t.i]!==x.empty||next[t.i]!==next[other[0].i]))return;
    const theirs=other.length?next[other[0].i]:undefined;
    if(theirs===mine||x.mine&&(x.mine!==mine||x.theirs!==theirs))return;
    x.responses.push({ref,remote:other.length});
    x.negatives.push(occupied(next,mine),occupied(next,theirs));
    this.pending={...x,mine,theirs,next};
  }
}

// Select an economical, consistent covering of all terminal samples.
// A pattern that already occurred on a continuing board is disallowed.
export function arrangements(samples){
  if(samples.length<2)return [];
  const excluded=new Set(),matches=new Map();
  for(const s of samples){
    for(const a of s.negatives)for(const k of shapes(a).keys())excluded.add(k);
    for(const [k,form] of shapes(s.final,s.anchor)){
      if(!matches.has(k))matches.set(k,{form,covered:[]});
      matches.get(k).covered.push(s);
    }
  }
  const remain=new Set(samples),clauses=[];
  while(remain.size&&clauses.length<6){
    let best;
    for(const [k,v] of matches){
      if(excluded.has(k))continue;
      const gain=v.covered.filter(s=>remain.has(s)).length/v.form.length;
      if(gain>0&&(!best||gain>best.gain))best={...v,gain};
    }
    if(!best)return [];
    clauses.push(best.form);
    for(const s of best.covered)remain.delete(s);
  }
  if(remain.size)return [];
  const responses=samples.flatMap(t=>t.responses.map(u=>u.remote));
  if(!responses.every(v=>v===responses[0]))return [];
  return [{op:'occupy',forms:clauses,reply:responses[0],n:samples.length}];
}
