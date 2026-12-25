import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {measureOrbitField,orbitValues} from '../logos-engine/v6-orbit-constraints.ts';
import {click} from './law-program.mjs';
import {orientations} from './visual-axes.mjs';
import {lanes,orderTests,pullback} from './orbit-model.mjs';
import {durations,horizon} from './quantized-reserve.mjs';

const middle=([x,y,u,v])=>[Math.round((x+u)/2),Math.round((y+v)/2)];
export const contents=(field,rows)=>orbitValues(rows,field.positions,field.size);
export const completed=(f,v)=>[...f.targets].every(([i,k])=>v[i]===k);
export const stock=v=>v.slice().sort((a,b)=>a-b);
export const arrangement=(p,v)=>p.map(i=>v[i]);

// A continuous axis and an independent row of regular marks determine
// a frame. Do not give the apparent colour of an arrow a direction.
export function markedOrbits(rows){
  const possible=[];
  for(const {basis,local,point} of orientations(rows)){
    const bar=local[0][0],units=local.length;
    if(!local.every(r=>r[0]===bar)||local.some(r=>r[1]===bar))continue;
    const entities=geometricComponents(local).map(t=>({...t,position:t.bbox.slice(0,2),palette_value:t.color}));
    const marks=entities.filter(({bbox:[x,y,u,v],rectangular})=>rectangular&&y<units/8&&u-x>v-y&&
      v-y<=1&&x>1);
    if(!marks.some(({bbox:[x,y,u,v]})=>{
      const peers=marks.filter(({bbox:[a,b,c,d]})=>b===y&&c-a===u-x&&v===d).map(t=>t.bbox[0]).sort((a,b)=>a-b);
      return peers.length>=3&&peers.every((w,i)=>i<2||w-peers[i-1]===peers[1]-peers[0]);
    }))continue;
    const field=measureOrbitField({entities},entities.filter(t=>!t.rectangular).map(t=>click(middle(t.bbox))));
    if(!field||field.positions.length>128||field.controls.size>32)continue;
    const values=contents(field,local);
    if(values.length!==field.positions.length||completed(field,values))continue;
    const available=values.slice();
    if(![...field.targets.values()].every(v=>available.includes(v)&&available.splice(available.indexOf(v),1)))continue;
    const controls=[...field.controls.values()].map(({key,box},id)=>{
      const shape=entities.find(t=>t.bbox===box);
      const pixels=shape.mask.map(([x,y])=>point([box[0]+x,box[1]+y]).join());
      const mass=shape.mask.reduce((s,[x,y])=>[s[0]+2*x+box[0]-box[2],s[1]+2*y+box[1]-box[3]],[0,0]);
      const axis=mass.findIndex(t=>t!==0);
      const direction=axis>=0&&mass[1-axis]===0?Math.sign(mass[axis]):0;
      return {id,key,box,point:point(key),pixels,face:{axis,direction}};
    });
    possible.push({basis,field,controls,values,bar,units,time:0,geometry:lanes(field.positions),
      ns:durations(units,4),models:new Map(),history:[],attempts:new Set(),proofs:new Map()});
  }
  if(possible.length===1)return possible[0];
}
export function seeArrangement(m,rows){
  if(!rows)return;
  const {local}=orientations(rows,m.basis).next().value;
  const values=contents(m.field,local);
  if(values.length!==m.field.positions.length)return;
  return {values,reserve:local.filter(r=>r[0]===m.bar).length};
}
export function options(m){
  return orderTests(m.controls,m.field,m.geometry,m.models)
    .map(t=>({...t,law:m.models.get(t.id)??[]}));
}
// A mirrored control suggests a question, never a committed inverse.
// Require mutual nearest neighbours, so equal-looking rows cannot assign
// an inverse to a different track merely because it is closer to a goal.
export function opposite(t,ops){
  const pair=x=>{
    const {axis:a,direction:d}=x.face??{};
    if(!d)return;
    const distance=y=>Math.abs(y.key[a]-x.key[a]);
    const matches=ops.filter(y=>y.face?.axis===a&&y.face.direction===-d&&
      y.key[1-a]===x.key[1-a]&&y.box[2]-y.box[0]===x.box[2]-x.box[0]&&y.box[3]-y.box[1]===x.box[3]-x.box[1])
      .sort((p,q)=>distance(p)-distance(q));
    if(matches.length&&(!matches[1]||distance(matches[0])!==distance(matches[1])))return matches[0];
  };
  const other=pair(t);
  if(other&&pair(other)?.id===t.id)return other;
}
export function inverse(p){
  const r=Array(p.length);
  p.forEach((j,i)=>{r[j]=i});return r;
}
export const allowance=(m,left)=>Math.min(left,horizon(m.ns,m.time,left));
export function backward(m,v,left,ops=options(m)){
  return pullback(v,m.field.targets,ops,left);
}
// Only use dependencies on which every surviving hypothesis agrees.
// Preserve the whole chain to distinguish a temporary removal from a
// permanently spoiled target and a common support from genuine coupling.
export function requirements(f,ops,path){
  let src=[...f.targets.keys()];
  const chain=[src];
  for(const {id} of path.slice().reverse()){
    const {law}=ops.find(t=>t.id===id);
    const next=src.map(j=>law[0][j]);
    if(!law.every(p=>src.every((j,i)=>p[j]===next[i])))return;
    src=next;chain.unshift(src);
  }
  const reserves=[];
  for(let j=0;j<src.length;j++){
    for(let start=1;start<path.length;start++){
      const k=chain[start][j];
      if(k===chain[start-1][j])continue;
      let end=start;
      while(end<path.length&&chain[end+1][j]===k)end++;
      if(end>start&&end<path.length&&chain.slice(start,end).some((p,i)=>p.some((v,t)=>v!==chain[start+i+1][t])))
        reserves.push({j,k,start,end,return:chain[end+1][j]===chain[start-1][j]});
    }
  }
  return {src,chain,reserves};
}
