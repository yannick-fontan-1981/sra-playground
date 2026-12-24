// An original family of finite, controlled interventions. The renderer and
// its latent state live exclusively in the evaluation process. No route,
// mechanism name or drawing parameter is supplied to the policy.
import assert from 'node:assert/strict';
import { digest,evidence,read } from './harness.mjs';
import { openingShape } from './partition.mjs';

export const laws=['simple','sequence','inverted','inverted-sequence'];
export const allowance=36;
function random(seed){
  let x=parseInt(digest(seed).slice(0,8),16)||1;
  return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return Math.floor((x>>>0)*n/4294967296)};
}
function take(pool,rand){return pool.splice(rand(pool.length),1)[0]}
const moves=n=>[0,-n,n,-1,1];
const column=(p,n)=>p%n;
function beside(p,q,n){
  return Math.abs(p%n-q%n)+Math.abs(Math.floor(p/n)-Math.floor(q/n))===1;
}
const points=n=>Array.from({length:n*n},(_,i)=>i);
function setup(seed){
  const rand=random(seed);
  const n=8+rand(4),pitch=4+rand(Math.floor(64/n)-3);
  const x=rand(65-n*pitch),y=rand(65-n*pitch);
  const mirror=rand(8),divide=4+rand(n-6);
  const coord=p=>{
    const a=mirror&1?n-1-p%n:p%n,b=mirror&2?n-1-Math.floor(p/n):Math.floor(p/n);
    return mirror&4?b+n*a:a+n*b;
  };
  const pool=points(n).filter(p=>p%n<divide);
  const start=1+rand(divide-2)+(1+rand(n-2))*n;
  const foil=take(pool.filter(p=>beside(start,p,n)),rand);
  const sites=pool.filter(p=>p!==start&&!beside(start,p,n));
  const first=take(sites,rand),second=take(sites,rand);
  const goal=divide+1+rand(n-divide-1)+rand(n)*n;
  const aperture=divide+n*(1+rand(n-2));
  const palette=Array.from({length:15},(_,i)=>i+1);
  const inks=Array.from({length:8},()=>take(palette,rand));
  return {n,pitch,x,y,inks,swapAxis:!!(mirror&4),target:coord(goal),actor:coord(start),
    controls:[first,second,foil].map(coord),door:coord(aperture),
    divider:points(n).filter(i=>column(i,n)===divide).map(coord),
    near:pool.map(coord)};
}

export function device(w,law){
  assert(laws.includes(law));
  const {n,pitch,x:left,y:top,inks,door}=w;
  const first=law.startsWith('inverted')?1:0;
  const multiple=law.endsWith('sequence');
  const instructions=moves(n);
  function transition([pos,stage],action){
    assert(Number.isInteger(action)&&action>=1&&action<=4);
    const q=pos+instructions[action];
    if(q<0||q>=n*n||!beside(pos,q,n))return [pos,stage];
    const hit=w.controls.indexOf(q);
    if(hit!==-1){
      if(!stage&&hit===first)return [pos,multiple?1:2];
      if(stage===1&&hit===1-first)return [pos,2];
      return [pos,stage];
    }
    if(w.divider.includes(q)&&(stage!==2||q!==door))return [pos,stage];
    return [q,stage];
  }
  function draw([pos,stage]){
    const [ground,background,wall,bar,decoy,sign,body,edge]=inks;
    const frame=Array.from({length:64},()=>Array(64).fill(edge));
    for(const p of points(n)){
      const x=left+(p%n)*pitch,y=top+Math.floor(p/n)*pitch;
      const control=w.controls.indexOf(p);
      for(let j=0;j<pitch;j++)for(let i=0;i<pitch;i++){
        const rim=!i||!j||i===pitch-1||j===pitch-1;
        let ink=w.near.includes(p)&&!stage?ground:background;
        if(w.divider.includes(p)&&!stage)ink=wall;
        if(p===door){
          const z=w.swapAxis?j:i;
          if(z===pitch-1)ink=background;
          else if(z===pitch-2||z===pitch-3)ink=stage===2?background:bar;
        }
        // All three marks have identical geometry. Only one feature
        // differentiates them. The decoy is the only one at distance one.
        if(control!==-1){
          if(i===j)ink=sign;
          else if(i===j+1||i===j-1)ink=[wall,bar,decoy][control];
        }
        if(p===w.target&&rim)ink=body;
        if(p===pos)ink=i===1&&j===1?background:body;
        frame[y+j][x+i]=ink;
      }
    }
    return frame;
  }
  return {transition,draw};
}

export function shortest(w,law){
  const {transition}=device(w,law);
  const start=[w.actor,0];
  const queue=new Map([[start.join(),{where:start,depth:0}]]);
  for(const {where,depth}of queue.values()){
    if(where[0]===w.target)return depth;
    for(let a=1;a<=4;a++){
      const next=transition(where,a);
      if(!queue.has(next.join()))queue.set(next.join(),{where:next,depth:depth+1});
    }
  }
}
export function construct(seed){
  for(let i=0;i<400;i++){
    const w=setup([seed,i]);
    const depths=laws.map(l=>shortest(w,l));
    if(depths.some(n=>!n||n>allowance*3/4))continue;
    const lattice=points(w.n).map(p=>p===w.actor?1:p===w.target?2:p===w.door?3:
      w.divider.includes(p)?4:w.controls.includes(p)?5:w.near.includes(p)?6:7);
    const layout=openingShape(Array.from({length:w.n},(_,y)=>lattice.slice(y*w.n,(y+1)*w.n)));
    const openings=laws.map(law=>device(w,law).draw([w.actor,0]));
    for(const t of openings)assert.deepEqual(t,openings[0]);
    return {seed,w,layout,depths,opening:digest(openings[0]),shape:openingShape(openings[0])};
  }
  throw Error('No design meets the predeclared limits');
}
export function sample(anchor,n,excluded=[]){
  assert(anchor&&Number.isInteger(n)&&n>=1&&n<=64);
  const blocked=new Set([...read(evidence+'U28-bank.json.gz').identities,...excluded].map(r=>r.shape));
  const used=new Set(excluded.map(t=>t.layout));
  const worlds=[];
  for(let i=0;i<1000&&worlds.length<n;i++){
    const q=construct(digest(['barrier',anchor,i]));
    if(used.has(q.layout)||blocked.has(q.shape))continue;
    worlds.push(q);
    used.add(q.layout);
    blocked.add(q.shape);
  }
  assert.equal(worlds.length,n);
  return worlds;
}
export function scene(w,law){
  const {draw,transition}=device(w,law);
  let state;
  return {
    send({type,actionId}){
      if(type==='load'){
        assert(!state);
        state=[w.actor,0];
      }else{
        assert(type==='action'&&state&&state[0]!==w.target);
        state=transition(state,actionId);
      }
      const win=state[0]===w.target;
      return {frame:draw(state),state:win?'WIN':'NOT_FINISHED',level:1,levelCount:1,
        levelsCompleted:+win,availableActionIds:win?[]:[1,2,3,4]};
    },
    close(){state=undefined},
  };
}
