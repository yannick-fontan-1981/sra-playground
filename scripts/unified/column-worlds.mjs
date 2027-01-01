// C only. Construct abstract kinematic problems with an independent
// evaluator. There are no native images, histories or identifiers here.
import assert from 'node:assert/strict';

function random(seed){
  let x=seed>>>0;
  return n=>{
    x^=x<<13;x^=x>>>17;x^=x<<5;
    return (x>>>0)%n;
  };
}

export const variants=['linked','reversed','bypass'];
export const families=['alcove','divider','pinched','reservoir'];

// An alcove has no exit beyond the position to fill. A divider has a
// route whose availability changes in the opposite sense to the goal.
// The movable stock is not assumed to be on the useful side.
export function layout(seed,family,span,kind='linked'){
  assert(families.includes(family)&&variants.includes(kind));
  assert(Number.isInteger(span)&&span>=2&&span<=6);
  const next=random(seed),split=family!=='alcove';
  const left=split?2:0;
  const w=left+span+5+next(2),h=5+next(3),y=2+next(h-4);
  const all=Array.from({length:w*h},(_,i)=>i);
  const at=(a,b)=>a+b*w;
  const clearance=family==='reservoir'?3:family==='divider'?2:1;
  assert(span>clearance);
  const entrance=left+clearance,source=left+span;
  const exit=next(2)?1:h-2;
  const open=new Set();
  for(const i of all){
    const u=i%w,v=Math.floor(i/w);
    if(u>=w-2||!u&&!split||split&&u===entrance)continue;
    open.add(i);
  }
  const target=at(left,y),goal=at(w-1,exit),passage=goal-1,engine=at(source,y);
  const branch=at(entrance,y-1);
  const release=next(2)?at(source+1,y):at(source+1,y+1);
  const lamps=[{control:target,at:passage,opens:true,axis:[0,exit===1?1:-1]}];
  if(split){
    // A lateral recess admits an ejected occupant but no second path.
    open.delete(at(entrance+1,y-1));
    open.add(branch);
    lamps.push({control:target,at:at(entrance,y),opens:false,axis:[0,-1]});
  }
  lamps.push({control:release,at:engine,opens:false,axis:[kind==='reversed'?1:-1,0]});
  open.add(target);open.add(goal);open.add(passage);
  if(split)open.add(at(entrance,y));
  const avoid=new Set([target,goal,passage,engine,release,at(entrance,y),branch]);
  const free=all.filter(i=>open.has(i)&&!avoid.has(i));
  function take(pool){
    assert(pool.length);
    const k=pool[next(pool.length)];
    free.splice(free.indexOf(k),1);
    return k;
  }
  const agent=take(split?free.filter(i=>i%w<entrance):free);
  const cargo=split?[target]:[];
  if(family==='reservoir')cargo.push(take(free.filter(i=>i%w<entrance)));
  // Never select the layout by testing the solver or the judge.
  while(cargo.length<span){
    const candidates=split?free.filter(i=>i%w>entrance):free;
    cargo.push(take(candidates));
  }
  if(kind==='bypass'){
    const r=exit===1?exit+1:exit-1;
    open.add(at(w-2,r));open.add(at(w-1,r));
  }
  return {w,h,blocked:all.filter(i=>!open.has(i)),goal,lamps,
    initial:{agent,cargo:cargo.sort((a,b)=>a-b)}};
}

export function transpose(world){
  const {w,h,blocked,goal,lamps,initial}=world;
  const index=i=>(i%w)*h+Math.floor(i/w);
  const map=a=>a.map(index).sort((a,b)=>a-b);
  return {w:h,h:w,blocked:map(blocked),goal:index(goal),
    lamps:lamps.map(t=>({control:index(t.control),at:index(t.at),opens:t.opens,
      axis:[t.axis[1],t.axis[0]]})),initial:{agent:index(initial.agent),cargo:map(initial.cargo)}};
}

export function* sample(seed,n){
  const draw=random(seed);
  for(const family of families)for(let i=0;i<n;i++){
    const key=1+draw(0xfffffffe);
    const span=family==='reservoir'?4+i%3:(family==='divider'?3:2)+(i%4);
    for(const variant of variants){
      const world=layout(key,family,span,variant);
      yield {family,i,key,span,variant,world};
    }
  }
}