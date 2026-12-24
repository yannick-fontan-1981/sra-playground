// Independent synthetic experiments, kept outside the ARC population.
// The parent chooses a hidden law. All four laws expose the same initial
// pixels and buttons. Reachability is used only to qualify a layout.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest,evidence,read,save } from './harness.mjs';
import { openingShape } from './partition.mjs';

export const laws=['unit','double','linked','both'];
export const horizon=40;
const jumps=[0,-16,16,-1,1];
const key=([a,b,c])=>a+256*(b+256*c);
const pair=([,b,c])=>b+256*c;
const sort=(a,b,c)=>b<c?[a,b,c]:[a,c,b];
function random(seed){
  let x=parseInt(digest(seed).slice(0,8),16)||1;
  return size=>{
    x^=x<<13;x^=x>>>17;x^=x<<5;
    return Math.floor((x>>>0)*size/4294967296);
  };
}
function shuffled(items,rand){
  const result=items.slice();
  for(let i=items.length-1;i>0;i--){
    const k=rand(i+1);
    [result[i],result[k]]=[result[k],result[i]];
  }
  return result;
}

export function mechanics({floor},law){
  assert(laws.includes(law));
  const allowed=new Set(floor);
  const limit=law==='double'||law==='both'?2:1;
  const linked=law==='linked'||law==='both';
  return (state,action)=>{
    const [a,b,c]=state;
    const d=jumps[action],q=a+d;
    if(!d||!allowed.has(q))return state;
    if(q!==b&&q!==c)return [q,b,c];
    let cargo=q,other=q===b?c:b;
    for(let i=0;i<limit;i++){
      const landing=cargo+d;
      if(!allowed.has(landing)||landing===other)break;
      cargo=landing;
      if(linked&&allowed.has(other+d)&&other+d!==q&&other+d!==cargo)other+=d;
    }
    if(cargo===q)return state;
    return sort(q,cargo,other);
  };
}

// No action, predecessor or policy is stored. A label of d means some
// sequence of d public steps can reach this pair of occupied sites.
export function distances(world,law,ceiling=25) {
  const move=mechanics(world,law);
  const closed=new Set([key(world.start)]);
  const costs=new Map([[pair(world.start),0]]);
  let poses=[world.start];
  for(let depth=1;depth<=ceiling&&poses.length;depth++){
    const next=[];
    for(const state of poses)for(let a=1;a<=4;a++){
      const t=move(state,a);
      const k=key(t);
      if(closed.has(k))continue;
      if(!costs.has(pair(t)))costs.set(pair(t),depth);
      next.push(t);
      closed.add(k);
    }
    poses=next;
  }
  return costs;
}

export function generate(seed){
  const rand=random(seed);
  const scale=5+rand(3);
  const width=7+rand(3),height=7+rand(3);
  const palette=shuffled(Array.from({length:16},(_,i)=>i),rand).slice(0,8);
  for(let attempt=0;attempt<120;attempt++){
    const floor=[];
    for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++)
      if(rand(10)>0)floor.push(16*y+x);
    if(floor.length<17)continue;
    const start=sort(...shuffled(floor,rand).slice(0,3));
    const source={width,height,scale,palette,floor,start};
    const costs=laws.map(l=>distances(source,l));
    const choices=[];
    for(const positions of costs[0].keys()){
      const goals=[positions%256,positions>>8];
      if(goals.some(p=>start.includes(p)))continue;
      const lengths=costs.map(d=>d.get(positions));
      if(!lengths.every(n=>n>=6&&n<=25))continue;
      // Both modifications must change the shortest achievable length
      // somewhere in this four-way comparison. Blind to all pilot results.
      if(lengths[0]===lengths[1]||lengths[0]===lengths[2])continue;
      choices.push({goals,lengths});
    }
    if(choices.length)return {...source,...choices[rand(choices.length)]};
  }
  throw Error('No jointly reachable arrangement for '+seed);
}

export function frame(world,state){
  const {width,height,scale:n,palette:p,floor,goals}=world;
  const ox=(64-n*width)>>1,oy=(64-n*height)>>1;
  const rows=Array.from({length:64},()=>Array(64).fill(p[0]));
  const c=n>>1;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const q=16*y+x,open=floor.includes(q);
    const base=goals.includes(q)?p[5]:p[1+((x+y)%2)];
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const rim=!i||!j||i===n-1||j===n-1;
      let colour=open?base:p[3+((i+j)%2)];
      if(open&&!rim){
        if(q===state[0]){if(i===c||j===c)colour=p[6];}
        else if(state.includes(q))colour=p[7];
        else if(goals.includes(q)&&i!==c&&j!==c)colour=p[7];
      }
      rows[oy+n*y+j][ox+n*x+i]=colour;
    }
  }
  return rows;
}
export function experiment(world,law){
  const transition=mechanics(world,law);
  let state,finished=false;
  return {
    send(request){
      if(request.type==='load'){
        assert(!state);
        state=world.start.slice();
      }else{
        assert(!finished&&state&&request.type==='action');
        const {actionId}=request;
        assert(Number.isInteger(actionId)&&actionId>=1&&actionId<=4);
        state=transition(state,actionId);
        finished=world.goals.every(p=>state[1]===p||state[2]===p);
      }
      return {frame:frame(world,state),level:1,levelCount:1,levelsCompleted:+finished,
        state:finished?'WIN':'NOT_FINISHED',availableActionIds:finished?[]:[1,2,3,4]};
    },
    close(){state=undefined;},
  };
}

export function catalogue(anchor,n){
  const known=read(evidence+'U28-bank.json.gz').identities;
  const seen=new Set(known.map(t=>t.shape)),layouts=new Set();
  const result=[];
  for(let i=0;i<n;i++){
    const seed=digest([anchor,i]);
    const world=generate(seed);
    const initial=frame(world,world.start);
    const shape=openingShape(initial);
    const layout=openingShape(Array.from({length:world.height},(_,y)=>
      Array.from({length:world.width},(_,x)=>{
        const k=x+16*y;
        return world.start[0]===k?2:world.start.includes(k)?3:world.goals.includes(k)?4:+world.floor.includes(k);
      })));
    assert(!seen.has(shape)&&!layouts.has(layout));
    seen.add(shape);layouts.add(layout);
    result.push({seed,world,shape,layout,opening:digest(initial)});
  }
  return result;
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [anchor,n,out]=process.argv.slice(2);
  assert(anchor&&Number.isSafeInteger(+n)&&+n>0&&+n<=100);
  const set=catalogue(anchor,+n);
  console.log(set.length,digest(set),set.map(x=>x.world.scale).join(''));
  if(out)save(out,{anchor,set});
}
