// Examiner in C only. This file shares no dynamics, test of a service,
// model, planner or cache with the proposing implementation.
import assert from 'node:assert/strict';
const distinct=v=>new Set(v).size===v.length;
const equal=(v,w)=>v.length===w.length&&v.every((z,i)=>w[i]===z);
const present=l=>['continuous','point','personal'].includes(l);
export function validate({start,goal,locks,groups,limit},law){
  const n=start.length,valid=i=>Number.isInteger(i)&&i>=0&&i<n;
  assert(n>=3&&n<=6&&start.every(valid)&&distinct(start));
  assert(!equal(start,goal)&&goal.length===n&&goal.every(valid)&&distinct(goal));
  assert(locks.length>0&&locks.length<=2&&distinct(locks)&&locks.every(i=>valid(i)&&start[i]&&goal[i]));
  assert(groups.length>0&&groups.length<=10&&groups.every(g=>g.length>=2&&
    g.every((x,i)=>valid(x)&&(!i||x>g[i-1]))));
  assert(law.length===locks.length&&law.every(present));
  assert(Number.isInteger(limit)&&limit>0&&limit<=16);
}

export function display(world,skin,current=world.start){
  const {goal,groups,locks}=world;
  const {across,along=4,pitch=8,radius=2,base=4,colors,reversed=false,order}=skin;
  const n=goal.length;
  assert(distinct(colors)&&colors.length>=n+1);
  const paper=colors[0],ink=colors[n];
  const frame=Array.from({length:64},()=>Array(64).fill(paper));
  const point=(i,depth)=>across?[along+i*pitch,depth]:[depth,along+i*pitch];
  const dot=([x,y],hue)=>{assert(x>=0&&y>=0&&x<64&&y<64);frame[y][x]=hue};
  function bar(i,y){
    const c=point(i,y);
    for(const d of [-1,0,1])dot([c[0]+(across?d:0),c[1]+(across?0:d)],ink);
    return c;
  }
  const gap=radius+3;
  for(const [k,row]of (reversed?[current,goal]:[goal,current]).entries()){
    for(const [i,value]of row.entries()){
      const [x,y]=point(i,base+2*k*gap);
      for(let dx=-radius;dx<=radius;dx++)for(let dy=-radius;dy<=radius;dy++){
        const depth=Math.max(Math.abs(dx),Math.abs(dy));
        if(depth===radius)dot([x+dx,y+dy],ink);
        else if(depth===0||row===current)dot([x+dx,y+dy],colors[value]);
      }
    }
  }
  for(const i of locks)bar(i,base+gap);
  const touch=groups.map((g,i)=>{
    const y=base+3*gap+(order?order.indexOf(i):i)*4;
    return g.map(k=>bar(k,y));
  });
  return {frame,touch};
}

export function advance(world,law,state,operation){
  const after=state.slice(),members=world.groups[operation];
  let last=state[members.at(-1)];
  for(const i of members){
    after[i]=last;
    last=state[i];
  }
  let blocked=false;
  for(let k=0;k<law.length;k++){
    const slot=world.locks[k];
    if(law[k]==='personal'&&after[slot]!==world.start[slot])blocked=true;
    if(law[k]==='continuous'&&after[slot]===0)blocked=true;
  }
  return blocked?state:after;
}
export function execute(world,skin,law,state,command){
  assert.equal(command.d,6);
  const {touch}=display(world,skin,state);
  const op=touch.findIndex(marks=>marks.some(p=>equal(p,command.p)));
  if(op<0)return {op,next:state,credit:false,blocked:true};
  const next=advance(world,law,state,op);
  return {op,next,credit:equal(next,world.goal),blocked:next===state};
}

export function shortest(world,law){
  validate(world,law);
  const seen=new Set([world.start.join()]),queue=[{state:world.start,d:0}];
  for(let i=0;i<queue.length;i++){
    const {state,d}=queue[i];
    for(let j=0;j<world.groups.length;j++){
      const next=advance(world,law,state,j);
      if(equal(next,world.goal))return d+1;
      if(!seen.has(next.join())){
        queue.push({state:next,d:d+1});
        seen.add(next.join());
      }
    }
  }
  return null;
}

// Offline bound only. Since all accepted permutations for an operation
// coincide, the returned image partitions the possible laws into at most
// two blocks. Solve those subproblems separately, with one fewer action.
export function ceiling(world,rules){
  const starts=rules.map(r=>shortest(world,r));
  const forward=new Map(),backward=new Map(),queue=[world.start],known=new Set([world.start.join()]);
  const goal=world.goal.join(),origin=world.start.join(),edge=()=>[];
  for(let i=0;i<queue.length;i++){
    const state=queue[i],id=state.join(),children=[];
    forward.set(id,children);
    for(let op=0;op<world.groups.length;op++){
      const allow=[],next=advance(world,world.locks.map(()=>'point'),state,op),to=next.join();
      for(const [k,law] of rules.entries()){
        // A state inconsistent with prior uninterrupted service cannot be
        // the predecessor of any valid path under this law.
        const possible=law.every((t,j)=>t==='point'||(t==='continuous'?
          state[world.locks[j]]:state[world.locks[j]]===world.start[world.locks[j]]));
        if(possible&&advance(world,law,state,op)!==state)allow.push(k);
      }
      const mask=allow.reduce((a,b)=>a|(1<<b),0);
      children.push({to,mask});
      if(!backward.has(to))backward.set(to,edge());
      backward.get(to).push({from:id,mask});
      if(!known.has(to)){known.add(to);queue.push(next)}
    }
  }
  const distance=rules.map((law,index)=>{
    const table=new Map([[goal,0]]),q=[goal];
    for(let i=0;i<q.length;i++)for(const e of backward.get(q[i])??[]){
      if(!(e.mask&(1<<index))||table.has(e.from))continue;
      q.push(e.from);table.set(e.from,table.get(q[i])+1);
    }
    assert.equal(table.get(origin)??null,starts[index]);
    return table;
  });
  const memo=new Map();
  function bound(state,left,eligible){
    if(!eligible)return 0;
    let mask=0,possible=0;
    for(let k=0;k<rules.length;k++)if((eligible&(1<<k))&&distance[k].get(state)<=left){
      mask|=1<<k;possible++;
    }
    if(state===goal||possible<=1)return possible;
    const signature=state+'/'+left+'/'+mask;
    if(memo.has(signature))return memo.get(signature);
    let high=0;
    for(const child of forward.get(state)){
      if(!(child.mask&mask))continue;
      const count=bound(child.to,left-1,mask&child.mask)+bound(state,left-1,mask&~child.mask);
      high=Math.max(high,count);
      if(high===possible)break;
    }
    memo.set(signature,high);return high;
  }
  return {starts,possible:starts.filter(t=>t!=null&&t<=world.limit).length,
    compatible:bound(origin,world.limit,(1<<rules.length)-1),states:queue.length,nodes:memo.size};
}
