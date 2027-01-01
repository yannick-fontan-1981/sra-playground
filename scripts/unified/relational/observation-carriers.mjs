// The carrier is simulated in this process only. A single read yields
// a public item or silence. An attempt with a different carrier is new.
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {drawTasks,sensor} from './comparison-domain.mjs';

export function stream(seed){
  let turn=0;
  return n=>createHash('sha256').update(JSON.stringify([seed,turn++])).digest().readUInt32BE()%n;
}
export const schemes={clock:'point',strip:'band',claims:'stream'};
function offer(random,n,width){
  const list=[];
  while(list.length<width){
    const begin=1+random(n-3),end=begin+1+random(n-1-begin);
    // All quantities are visible on the offered interface. Their
    // correspondence is fixed by type; no validity bit is exposed.
    const v=[random(n),end,random(n),begin];
    if(!list.some(t=>String(t)===String(v)))list.push(v);
  }
  return list;
}
export function disclose(mode,v,payload,change='plain'){
  const [noise,last,point,first]=v;
  const n=Math.max(...v)+1;
  let present;
  switch(mode){
    case 'point':{
      let light=false;
      for(let tick=0;tick<=point;tick++){
        if(tick===first)light=true;
        if(tick===last)light=false;
      }
      present=light;
      break;
    }
    case 'band':{
      const tape=Array(n).fill(0);
      tape.splice(first,last-first,...Array(last-first).fill(1));
      present=tape[point]===1;
      break;
    }
    case 'stream':{
      // A conclusion is available only in the scope binding its premise.
      // An optional interrupt hides the support before it is restored.
      const stack=[];
      for(let i=0;i<=point;i++){
        if(i===first)stack.push('claim');
        if(i===last)stack.pop();
      }
      present=stack.length===1;
      if(change==='interrupted'&&noise===point%3)present=false;
      break;
    }
    default:throw Error('Unknown mechanism');
  }
  if(change==='opposite')present=!present;
  if(change==='none')present=false;
  if(change==='all')present=true;
  return present?payload:null;
}
export function school(seed,mode,change='plain'){
  const random=stream(seed);
  return Array.from({length:64},(_,i)=>{
    const n=mode==='point'?6+random(3):9+random(3);
    return {info:{mode,offers:offer(random,n,4)},payload:random(10000),change,hold:i>=48};
  });
}
export function lectures(seed,n=6){
  // One rendering per law and input base. Cross every carrier change
  // on the *same* laws. Variants are not independent episodes.
  const fresh=drawTasks(seed+'/consumers',n).filter(t=>['long','varied'].includes(t.setting));
  const out=[];
  for(const [i,g]of fresh.entries()){
    for(const [mode,change]of [['point','plain'],['band','plain'],['stream','plain'],
      ['stream','opposite'],['stream','interrupted'],['stream','none'],['stream','all'],
      ['point','opposite']]){
      const random=stream(seed+'/'+i+'/'+mode);
      const width=mode==='point'?7:mode==='band'?10:15;
      const offers=g.readable.map(()=>offer(random,width,4));
      out.push({g,i,mode,change,offers});
    }
  }
  assert.equal(out.length,n*112);
  return out;
}
export function returnFor(scene,index,reading){
  const {g,mode,change}=scene;
  return disclose(mode,reading,sensor(g,g.readable[index]),change);
}
