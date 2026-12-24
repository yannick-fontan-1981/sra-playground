// A separate, synthetic transfer family. Only the evaluator has access to
// this graph. The same first image admits four different transition laws.
import assert from 'node:assert/strict';
import { digest,evidence,read } from './harness.mjs';
import { openingShape } from './partition.mjs';

export const variants=['aligned','lateral','shifted','both'];
export const limit=64;
const move=[0,-16,16,-1,1],back=[0,2,1,4,3];
const key=p=>[p%16,Math.floor(p/16)];
function random(seed){
  let s=parseInt(digest(seed).slice(0,8),16)||1;
  return n=>{
    s^=s<<13;s^=s>>>17;s^=s<<5;
    return Math.floor((s>>>0)*n/4294967296);
  };
}
function shuffle(list,rand){
  const p=list.slice();
  for(let i=p.length-1;i>0;i--){
    const j=rand(i+1);
    [p[j],p[i]]=[p[i],p[j]];
  }
  return p;
}
function spec(seed){
  const rand=random(seed);
  const n=10+rand(3),cut=Math.floor(n/2);
  const polarity=rand(2)?1:-1;
  const last=2+rand(2);
  const gates=[],rooms=[];
  const pair=(pad=0)=>[1+rand(cut-2-pad),cut+2+rand(n-cut-3-pad)];
  for(let i=0;i<last;i++){
    const y=2+i*2;
    gates.push(pair().map(x=>16*y+x));
  }
  const [left,right]=pair();
  const source=left,goal=right+16*rand(2);
  const perm=rand(8);
  const map=([x,y])=>{
    const a=(perm&1)?n-1-x:x,b=(perm&2)?n-1-y:y;
    return perm&4?[b,a]:[a,b];
  };
  const rotate=p=>{const [x,y]=map(key(p));return x+16*y;};
  const forward=move.indexOf(rotate(16)-rotate(0));
  // The last context alone can connect the two outer components.
  for(let z=0;z<=last;z++){
    const floor=[];
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      if(z!==last&&x===cut)continue;
      const p=x+16*y;
      const low=z===0?0:2*z,high=z===last?n-1:2+2*z;
      if(y<low||y>high)continue;
      const leave=z===0&&[source,goal].includes(p);
      const mandatory=leave||gates[z]?.some(t=>p===t||p===t-16)||
        gates[z-1]?.some(t=>[t,t+16,t+polarity,t+polarity+16].includes(p));
      if(mandatory||rand(100)>=22)floor.push(rotate(p));
    }
    rooms.push(floor);
  }
  const sensor=shuffle(Array.from({length:15},(_,i)=>i+1),rand).slice(0,7);
  const pitch=4+rand(Math.floor(64/n)-3);
  return {n,pitch,source:rotate(source),goal:rotate(goal),forward,rooms,
    gates:gates.map(pair=>pair.map(rotate)),offset:rotate(1+polarity)-rotate(1),sensor,
    origin:[rand(65-n*pitch),rand(65-n*pitch)]};
}

export function transit(world,law){
  assert(variants.includes(law));
  const loose=['lateral','both'].includes(law);
  const offset=['shifted','both'].includes(law)?world.offset:0;
  const links=world.rooms.map(()=>new Map());
  for(const [z,points]of world.gates.entries())for(const p of points){
    links[z].set(p,{zone:z+1,p:p+offset,d:world.forward,kind:1});
    links[z+1].set(p+offset,{zone:z,p,d:back[world.forward],kind:2});
  }
  function step([z,p],action){
    const on=links[z].get(p);
    if(on&&on.d===action)return [on.zone,on.p];
    if(on&&!loose&&back[on.d]!==action)return [z,p];
    const next=p+move[action];
    if(!world.rooms[z].includes(next))return [z,p];
    const gate=links[z].get(next);
    if(!gate)return [z,next];
    return gate.d===action||loose?[gate.zone,gate.p]:[z,p];
  }
  function pixels([z,p]){
    const {sensor,pitch,origin}=world;
    const [wall,road,agent,goal,positive,negative,edge]=sensor;
    const frame=Array.from({length:64},()=>Array(64).fill(wall));
    for(const site of world.rooms[z]){
      const [x,y]=key(site);
      const a=origin[0]+x*pitch,b=origin[1]+y*pitch;
      const link=links[z].get(site);
      for(let j=0;j<pitch-1;j++)for(let i=0;i<pitch-1;i++){
        const inner=i&&j&&i<pitch-2&&j<pitch-2;
        let color=road;
        if(link&&!inner){
          color=(i===0&&j===0)||(i===pitch-2&&j===pitch-2)?edge:
            link.kind===1?positive:negative;
        }
        if(inner){
          if(!z&&site===world.goal)color=goal;
          if(site===p)color=agent;
        }
        frame[b+j][a+i]=color;
      }
    }
    return frame;
  }
  return {step,pixels,links};
}

export function shortest(w,law){
  const queue=new Map([['0/'+w.source,{at:[0,w.source],depth:0}]]);
  const {step}=transit(w,law);
  for(const {at,depth}of queue.values()){
    if(at[0]===0&&at[1]===w.goal)return depth;
    for(let i=1;i<=4;i++){
      const q=step(at,i);
      if(!queue.has(q.join('/')))queue.set(q.join('/'),{at:q,depth:depth+1});
    }
  }
}
export function design(seed){
  for(let trial=0;trial<300;trial++){
    const w=spec([seed,trial]);
    const depths=variants.map(law=>shortest(w,law));
    if(!depths.every(t=>t>0&&t<=limit/2))continue;
    const shape=Array.from({length:w.n},(_,y)=>Array.from({length:w.n},(_,x)=>{
      const p=16*y+x;
      return p===w.source?2:p===w.goal?3:w.gates[0].includes(p)?4:+w.rooms[0].includes(p);
    }));
    return {seed,w,depths,layout:openingShape(shape)};
  }
  throw Error('No eligible layout');
}
export function universe(w,law){
  const {pixels,step}=transit(w,law);
  let at,finished=false;
  return {
    send({type,actionId}){
      if(type==='load'){
        assert(!at);
        at=[0,w.source];
      }else{
        assert(type==='action'&&at&&!finished);
        assert(Number.isInteger(actionId)&&actionId>=1&&actionId<=4);
        at=step(at,actionId);
        finished=at[0]===0&&at[1]===w.goal;
      }
      return {frame:pixels(at),level:1,levelCount:1,levelsCompleted:+finished,
        state:finished?'WIN':'NOT_FINISHED',availableActionIds:finished?[]:[1,2,3,4]};
    },
    close(){at=undefined;},
  };
}
export function landscapes(anchor,count,excluded=[]){
  const layouts=new Set(excluded.map(t=>t.layout));
  const seen=new Set([...read(evidence+'U28-bank.json.gz').identities,...excluded].map(t=>t.shape));
  const results=[];
  for(let i=0;i<1000&&results.length<count;i++){
    const seed=digest([anchor,i]);
    const scenario=design(seed);
    const {layout,w}=scenario;
    const initial=variants.map(law=>universe(w,law).send({type:'load'}));
    for(const x of initial)assert.deepEqual(x,initial[0]);
    const shape=openingShape(initial[0].frame);
    if(layouts.has(layout)||seen.has(shape))continue;
    layouts.add(layout);seen.add(shape);
    results.push({...scenario,shape,opening:digest(initial[0].frame)});
  }
  assert.equal(results.length,count);
  return results;
}
