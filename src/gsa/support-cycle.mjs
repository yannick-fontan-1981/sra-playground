import {orientation,landscape,board,dashboard,square,sorted} from './terrain-panel.mjs';
import {rail,motor,stripCarrier,readPlatform} from './rail-coupling.mjs';

export const same=(a,b)=>a.size===b.size&&[...a].every(x=>b.has(x));
const codeSignature=t=>JSON.stringify([...t]);
export function readScene(m,rows,predicted){
  const g=board(m,rows);
  const v=landscape(m,g);
  stripCarrier(m,g,v);
  // The foreground can occlude one column of a traveler. Complete
  // the observation only on the predicted cell and with a matching mask.
  if(v.actor==null&&m.rail&&predicted!=null){
    const stamps=square(m,g,predicted);
    if(stamps.filter(t=>t===m.actor).length===2&&stamps.filter(t=>t===m.rail.frame.ink).length===2){
      v.actor=predicted;v.partial=true;
    }
  }
  return {...v,g,keys:dashboard(m,g),device:motor(m,g),platform:readPlatform(m,g)};
}
export function registerControls(m,keys){
  const fresh=keys.filter(k=>!m.keys.has(k.id));
  for(const k of fresh){
    m.keys.set(k.id,k);
    if(k.kind==='latch')m.latch=k;
    else if(k.kind==='bar'&&[...m.codes.values()].some(s=>s.split('/').map(Number).includes(k.ink)))m.transit=k;
    else m.unexamined.push(k);
  }
  return fresh;
}
export function site(rows,prior){
  const m=orientation(rows,prior);
  if(!m)return;
  const v=landscape(m,m.initial);
  m.rail=rail(m,v);
  stripCarrier(m,m.initial,v);
  m.keys=new Map();m.unexamined=[];m.controllers=[];
  m.codes=v.codes;
  m.unclaimed=new Set(v.hints);
  m.base=v.walk;
  m.scene=v;
  m.s={p:m.start,phases:[],arm:0,grip:false,cargo:m.rail?.berth??0,turned:false};
  m.history=[];
  registerControls(m,m.buttons);
  return m;
}
export function scan(m){
  const key=m.unexamined[0];
  if(!key)return;
  m.study??={key,readings:[m.scene]};
  return {kind:'scan',id:key.id};
}
const visibleCodes=(m,v)=>{
  const out=new Map(m.codes);
  for(const q of m.codes.keys())if(v.codes.has(q))out.set(q,v.codes.get(q));
  return out;
};
export function continueScan(m,v){
  const {key,readings}=m.study;
  const dial=key.kind==='dial';
  const first=readings[0];
  const cycles=dial?codeSignature(visibleCodes(m,first))===codeSignature(visibleCodes(m,v)):
    same(first.walk,v.walk);
  if(!cycles){
    if(readings.length>=Math.max(m.w,m.h)){m.stuck='unresolved cycle';return}
    readings.push(v);
    return {phase:readings.length-1};
  }
  m.study=undefined;m.unexamined.shift();
  if(readings.length===1)return {still:true};
  const affected=new Set();
  for(const r of readings){
    for(const q of r.walk)if(!first.walk.has(q))affected.add(q);
    for(const q of first.walk)if(!r.walk.has(q))affected.add(q);
  }
  const states=readings.map(r=>sorted([...affected].filter(q=>r.walk.has(q))));
  const codes=dial?readings.map(r=>visibleCodes(m,r)):undefined;
  m.controllers.push({key,states,affected:sorted(affected),codes});
  m.s={...m.s,phases:m.s.phases.concat(0)};
  return {period:states.length,sites:affected.size,codes:codes?.map(q=>[...q])};
}
export function cycleWitness(m){
  return m.controllers.map(({key,states,affected})=>({id:key.id,period:states.length,sites:affected.length}));
}
