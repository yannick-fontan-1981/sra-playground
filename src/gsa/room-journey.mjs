import {add,link,ways} from './room-atlas.mjs';

const start='0,0';
export const beginning=m=>({pos:start,stock:new Map(),taken:new Set(),opened:new Set(),
  left:m.dots.length});
export const keys=s=>[...s.stock.keys()].sort();
function inventory(stock,key,delta){
  const a=new Map(stock),n=(a.get(key)??0)+delta;
  if(n>0)a.set(key,n);else a.delete(key);
  return a;
}
function mark(set,value){return new Set([...set,value])}
function gate(m,a,b,ink,side){
  const name=link(a,b);
  if(!m.doors.has(name))m.doors.set(name,{a,b,ink,name});
  const door=m.doors.get(name);
  if(side!=null)door.side=side;
  return door;
}
export function extend(m,v){
  const here=m.s.pos;
  m.visited.add(here);
  if(v.map){
    if(v.map.pos!==here)return false;
    m.surveys.add(here);
    const {pitch,origin,locator,sites}=v.map;
    m.latest={origin,locator,pitch,size:sites.size};
    for(const {key,hue} of sites.values()){
      const existing=m.places.get(key);
      if(existing?.hue!=null&&hue!=null&&existing.hue!==hue)return false;
      if(!existing||hue!=null)m.places.set(key,{hue,from:here});
    }
    for(const {a,b,ink} of v.map.gates)gate(m,a,b,ink);
  }
  for(const [i,exit] of v.exits.entries()){
    const other=add(here,i+1),edge=link(here,other);
    if(typeof exit==='number'){
      const d=gate(m,here,other,exit,here);
      if(m.s.opened.has(d.name))m.s.opened.delete(d.name);
    }
    m.borders.set(edge,exit==='wall'?'wall':'passage');
  }
  return true;
}
export function atlas(m){
  m.places=new Map();m.doors=new Map();m.visited=new Set();
  m.borders=new Map();m.surveys=new Set();m.dangers=new Set();
  m.s=beginning(m);
  if(!extend(m,m.view))return;
  m.poi=m.places.get(start).hue;
  return m;
}
export function role(m,q){
  const t=m.places.get(q);
  if(!t)return 'unmapped';
  if(m.dangers.has(q))return 'danger';
  if(t.hue==null)return 'passage';
  if(t.hue===m.poi)return m.surveys.has(q)?'map':'landmark';
  return [...m.doors.values()].some(d=>d.ink===t.hue)?'resource':'unbound';
}
export function traverse(m,s,d){
  if(!s.left||d===7)return {s:beginning(m),event:'restart'};
  const next=add(s.pos,d),edge=link(s.pos,next),door=m.doors.get(edge),left=s.left-1;
  if(m.borders.get(edge)==='wall'||door&&!s.opened.has(edge))
    return {s:{...s,left},event:door?'locked':'wall'};
  const place=role(m,next);
  const a={...s,pos:next,left};
  if(place==='danger')return {s:beginning(m),event:'danger',attempt:next};
  if(place==='landmark')return {s:a,event:'landmark'};
  if(!left)return {s:beginning(m),event:'exhausted'};
  if(place==='resource'&&!s.taken.has(next)){
    const ink=m.places.get(next).hue;
    a.taken=mark(s.taken,next);
    a.stock=inventory(s.stock,ink,1);
    return {s:a,event:'obtain',ink};
  }
  // Entry is a distinct event, not an automatic closure of all enabled
  // conditions. A new pickup and an exchange compete for that event.
  for(const g of m.doors.values()){
    if(s.opened.has(g.name)||!s.stock.has(g.ink)||(g.side?g.side!==next:g.a!==next&&g.b!==next))continue;
    a.opened=mark(s.opened,g.name);
    a.stock=inventory(s.stock,g.ink,-1);
    return {s:a,event:'exchange',ink:g.ink,door:g.name};
  }
  return {s:a,event:place==='map'?'survey':'move'};
}
function key(s){
  return [s.pos,[...s.taken].sort().join(';'),[...s.opened].sort().join(';')].join('|');
}
export function journey(m,s,budget){
  const queue=[{s,steps:[]}],seen=new Set([key(s)]);
  let frontier;
  for(const cur of queue){
    if(cur.steps.length>=Math.min(budget,s.left)||seen.size>20000)break;
    for(const d of ways){
      const other=add(cur.s.pos,d),place=role(m,other);
      if(place==='danger')continue;
      const edge=link(cur.s.pos,other);
      if(place==='unmapped'&&m.borders.get(edge)!=='passage')continue;
      const a=traverse(m,cur.s,d);
      if(['locked','wall','exhausted','restart'].includes(a.event))continue;
      const steps=cur.steps.concat(d);
      if(place==='landmark')return {steps,aim:other,expanded:seen.size};
      if(place==='unmapped'||place==='unbound'){
        if(!m.visited.has(other))frontier??={steps,aim:other,probe:true,expanded:seen.size};
        if(!m.visited.has(other))continue;
      }
      const id=key(a.s);
      if(!seen.has(id)){
        seen.add(id);queue.push({s:a.s,steps});
      }
    }
  }
  return frontier;
}
export function reconcile(m,step,v){
  const s=step.s;
  if(v.left===m.dots.length&&v.map?.pos===start&&v.bag.length===0){
    // No residual reserve means exhaustion is also sufficient to explain
    // a reset. Retest with credit left before attributing it to a place.
    if(s.left>0&&!['restart','exhausted','danger'].includes(step.event))m.dangers.add(s.pos);
    m.s=beginning(m);
    return extend(m,v);
  }
  if(v.map&&s.pos!==v.map.pos)return false;
  if(v.left!==s.left)return false;
  if(step.event==='exchange'&&v.bag.includes(step.ink)&&!keys(s).includes(step.ink)){
    // Evidence against this endpoint. The key did not leave the store.
    const g=m.doors.get(step.door);
    g.side=g.a===s.pos?g.b:g.a;
    s.opened.delete(step.door);s.stock=m.s.stock;
  }
  for(const ink of v.bag)if(!s.stock.has(ink)){
    s.stock=inventory(s.stock,ink,1);s.taken=mark(s.taken,s.pos);
    m.places.set(s.pos,{hue:ink,from:s.pos});
  }
  for(const ink of s.stock.keys())if(!v.bag.includes(ink)){
    const gate=[...m.doors.values()].find(g=>g.ink===ink&&(g.a===s.pos||g.b===s.pos)&&!s.opened.has(g.name));
    if(!gate)return false;
    gate.side=s.pos;s.stock=inventory(s.stock,ink,-1);
    s.opened=mark(s.opened,gate.name);
  }
  m.s=s;
  return extend(m,v);
}
