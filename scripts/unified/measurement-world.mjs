// Examiner only. Generate symbolic public observations from the SHA of
// the frozen implementation. There is no call from the model to this file.
import { createHash } from 'node:crypto';
const digest = v=>createHash('sha256').update(v).digest();
export const conditions=['early','reverse','free','mutual','branch','common','one-left'];
export const series=12;
export function laboratory(sha,rep,condition) {
  if (!/^[0-9a-f]{40}$/.test(sha)||!Number.isInteger(rep)||rep<0||rep>=series||
      !conditions.includes(condition)) throw Error('Invalid frozen series');
  let cursor=0;
  const draw=n=>digest('U660/'+sha+'/'+rep+'/'+cursor++).readUInt32LE(0)%n;
  const shuffle=items=>{
    const a=items.slice();
    for(let j=a.length-1;j>0;j--){
      const k=draw(j+1);
      [a[j],a[k]]=[a[k],a[j]];
    }
    return a;
  };
  const range=n=>Array.from({length:n},(_,i)=>i);
  const rows=shuffle(range(8)),sample=shuffle(range(8));
  const code=shuffle(range(63).map(i=>i+1));
  const commands=shuffle(code.slice(0,11+rep%4));
  const [short,long,alternate,...other]=commands.slice(8);
  const finals=commands.slice(0,8);
  const menu=shuffle(commands);
  const axes=shuffle(range(3)),orient=draw(8),positions=shuffle(range(7));
  const pigments=shuffle(range(32).map(i=>i+1));
  const symbol=(field,value)=>pigments[field*2+value];
  const bits=i=>axes.map(k=>((i^orient)>>k)&1);
  function paint(...values){
    const screen=range(7).map(()=>null);
    for(const [i,c] of values.entries())if(c!=null)screen[positions[i]]=symbol(i,c);
    return screen;
  }
  const opening=(i,show)=>{
    const [x,y,z]=bits(i);
    return paint(show?x:null,show?y:null,show||condition==='one-left'?z:null,null,null,1,0);
  };
  const target=i=>finals[condition==='common'?0:i];
  function step(i,op,available) {
    if(!available.includes(op))throw Error('Unavailable');
    if(finals.includes(op))return {credit:op===target(i),menu:[],frame:paint()};
    const [x,y,z]=bits(i),exclude=[op];
    let event;
    if(op===short){
      event=paint(null,null,null,null,null,null,z);
      if(['reverse','mutual'].includes(condition))exclude.push(long);
    }else if(op===long||op===alternate&&condition==='branch'){
      // Each measured feature alone has at most two outcomes. Additional
      // fields duplicate one feature or vary its polarity. No scalar code
      // contains a pre-computed label for the vector of observations.
      const relevant=condition!=='branch'||(op===long)===(z===0);
      const a=relevant?x:0,b=relevant?y:0;
      event=paint(null,null,null,a,b,a^1);
      if(!['reverse','free'].includes(condition))exclude.push(short);
      if(condition==='branch')exclude.push(long,alternate);
    }else {
      const signal=op===alternate?x:other.indexOf(op)%2?y:0;
      event=paint(null,null,null,signal,null,signal);
    }
    return {credit:false,frame:event,menu:available.filter(a=>!exclude.includes(a))};
  }
  return {rows,sample,menu,opening,step,remaining:condition==='one-left'?2:3};
}

// Unlimited reference. Ask whether a single public decision is safe for
// every remaining world and every prefix. Do not use the reader's model
// or its choice of projected fields in this calculation.
export function exactFirst(world) {
  const {menu,remaining,opening,step}=world;
  const cache=new Map();
  let tested=0;
  const split=(xs,fn)=>{
    const by=new Map();
    for(const i of xs){
      const key=JSON.stringify(fn(i));
      if(!by.has(key))by.set(key,[]);
      by.get(key).push(i);
    }
    return [...by.values()];
  };
  const visit=(xs,ops,left)=>{
    if(!left||!ops.length)return [];
    const key=JSON.stringify([xs,ops,left]);
    if(cache.has(key))return cache.get(key);
    const good=ops.filter(op=>{
      const response=new Map(xs.map(i=>[i,step(i,op,ops)]));
      tested+=xs.length;
      for(const group of split(xs,i=>response.get(i))){
        const outcome=response.get(group[0]);
        if(!outcome.credit&&!visit(group,outcome.menu,left-1).length)return false;
      }
      return true;
    });
    cache.set(key,good);
    return good;
  };
  const choices=split(world.sample,i=>opening(i,false)).map(xs=>({xs,actions:visit(xs,menu,remaining)}));
  return {choices,tested};
}
