// In a second coordinate system the actor is a distinctive moving
// fragment. A terminal observation can refer to the same place before
// and after the appearance of its contents has changed.
import {key,period,move,at,unit} from './scene.mjs';
import {tiles} from './tiling.mjs';
import {emblems,unique} from './marks.mjs';
import {form,orient} from './orbits.mjs';
import {describeArrivals} from './arrival.mjs';
import {precedent} from './contact-intent.mjs';
import {annotate} from './facets.mjs';

const cardinality=n=>n<=2?n:'many';
function names(values){
  const seen=new Map();
  return values.map(v=>{
    if(!seen.has(v))seen.set(v,seen.size);
    return seen.get(v);
  });
}
export function pattern(lines){
  const n=lines.length;
  const g=period(n,n,(x,y)=>lines[y][x]),a=n/g;
  const tokens=Array.from({length:a*a},(_,i)=>lines[Math.floor(i/a)*g][i%a*g]);
  const variants=[];
  for(let d=0;d<8;d++){
    const t=orient({a,b:a,tokens},d);
    variants.push(form({...t,tokens:names(t.tokens)}));
  }
  return variants.sort()[0];
}
function meanings(m,t,actor,mask){
  const colours=t.ink.slice().sort((a,b)=>a-b);
  const shape=pattern(t.lines);
  const portrait=t.fragments.map(f=>f.form).sort().join('|');
  const shared=actor.fragments.filter(f=>t.fragments.some(g=>g.tone===f.tone));
  const common=actor.fragments.filter(f=>t.fragments.some(g=>g.form===f.form));
  const relational=[shared.length,common.length,t.rim===actor.rim,t.center===actor.center].join('/');
  const fill=[t.flat,t.enclosed,t.center===t.rim,t.corners,t.ink.length].join('/');
  const repeat=cardinality(t.copies);
  const near=unit.slice(1).map(v=>m.at(at(t.p,v)));
  const neighbourhood=[near.some(x=>!x),cardinality(near.filter(x=>x?.flat).length)].join('/');
  const carrier=[t.dominant===t.rim,t.dominant===t.center,t.ink.length].join('/');
  return {shape,portrait,relational,repeat,neighbourhood,carrier,fill,visual:String(t.mask),
    ink:colours.join('/'),grouping:shape+':'+carrier,participant:String(mask),role:repeat+':'+fill};
}
export function gridView(s,mark){
  if(!mark||mark.support<2)return;
  const {d,phase,tag}=mark;
  const grid=tiles(s,d,phase);
  if(!grid)return;
  const m=emblems(grid),actor=unique(m,tag);
  if(!actor)return;
  return {m,actor,tag,d,id:d+'|'+phase.join()+'|'+tag};
}
export function chartSites(v){
  const {m,actor,tag}=v;
  const all=describeArrivals(m,tag);
  const sites=new Map();
  for(const r of all){
    const t=r.t;
    if(t===actor)continue;
    const name=key(t.p);
    sites.set(name,{name,pos:t.p,source:t.source,terms:meanings(m,t,actor,r.mask)});
  }
  return sites;
}
export function chartContact(s,c,mark,opening){
  if(!move(c.d))return;
  const v=gridView(s,mark);
  if(!v)return;
  const expected=key(at(v.actor.p,unit[c.d]));
  const sites=chartSites(v);
  const sample=precedent(sites,expected,'arrival');
  const earlier=v.id===opening?.id&&opening.sites?.get(expected);
  const first=earlier?precedent(opening.sites,expected,'before'):undefined;
  return {expected,sites,sample,first,earlier};
}
export function initialChart(s,mark){
  const v=gridView(s,mark);
  if(v)return {id:v.id,sites:chartSites(v)};
}
export function released(v,p){
  const t=annotate(v.m).at(p);
  return t?.code;
}
