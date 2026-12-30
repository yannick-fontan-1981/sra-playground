// Perceptual intervention in the examiner only. Recolour every filled
// square larger than a point when its colour also appears in a non-solid
// shape at the opening. No board region, role, goal or control is selected.
import assert from 'node:assert/strict';
import {geometricComponents} from '../../src/logos-engine/v6-native-observer.ts';
import {digest} from './harness.mjs';

const square=t=>t.rectangular&&t.area>1&&t.bbox[2]-t.bbox[0]===t.bbox[3]-t.bbox[1];
export function palette(parts,salt){
  const used=new Set(parts.map(t=>t.color));
  const outlines=new Set(parts.filter(t=>!t.rectangular).map(t=>t.color));
  const source=[...new Set(parts.filter(t=>square(t)&&outlines.has(t.color)).map(t=>t.color))];
  const names=Array.from({length:16},(_,i)=>i).filter(i=>!used.has(i));
  if(source.length<2||source.length>names.length)return [];
  const order=(a,b)=>digest([salt,a]).localeCompare(digest([salt,b]));
  names.sort(order);
  if(salt==='narrow')source.sort(order).splice(2);
  return source.sort((a,b)=>a-b).map((v,i)=>[v,names[i]]);
}
export function paint(frame,parts,keys){
  if(!keys.size)return frame;
  const occupied=new Set(parts.map(t=>t.color));
  const named=new Set(keys.values());
  const clashes=[...occupied].filter(v=>named.has(v)).sort((a,b)=>a-b);
  const free=Array.from({length:16},(_,i)=>i).filter(v=>!occupied.has(v)&&!named.has(v));
  assert(clashes.length<=free.length,'Insufficient palette for an injective image');
  const displaced=new Map(clashes.map((v,i)=>[v,free[i]]));
  const rows=frame.map(t=>t.slice());
  for(const t of parts){
    const label=square(t)&&keys.has(t.color)?keys.get(t.color):displaced.get(t.color);
    if(label==null)continue;
    const [x,y]=t.bbox;
    for(const [a,b] of t.mask){
      assert.equal(rows[y+b][x+a],t.color);
      rows[y+b][x+a]=label;
    }
  }
  return rows;
}
export function splitView(salt){
  const levels=new Map(),seen=[];
  return {
    seen,levels,
    physical:r=>r,
    observe(packet){
      const {frame,level}=packet;
      const parts=frame.length?geometricComponents(frame):[];
      if(!levels.has(level))levels.set(level,new Map(palette(parts,salt)));
      const keys=levels.get(level);
      // A transient ink can collide with a reserved name in a film.
      // Keep all reserved names fixed and displace only that extra ink.
      const view=paint(frame,parts,keys);
      seen.push([level,digest(frame),digest(view)]);
      return {...packet,frame:view};
    },
  };
}
