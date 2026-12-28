// Material readings for two-factor interventions. A mechanism computes
// the result from its own conditions and public parameters. It never
// receives a target truth table or the name or result of a game.
import {sameEncoding} from '../collections.mjs';
export const range=n=>Array.from({length:n},(_,i)=>i);
export const sum=xs=>xs.reduce((a,b)=>a+b,0);
export const unique=xs=>Array.from(new Set(xs));
export const sorted=xs=>xs.slice().sort((a,b)=>a-b);
export const same=sameEncoding;
export const mod=(x,n)=>(x%n+n)%n;
export const turns=(xs,n)=>xs.slice(n).concat(xs.slice(0,n));
export const cap=(x,min,max)=>Math.max(min,Math.min(x,max));
export function measure(label,actual,expected,trace){
  if(!label||actual===undefined||expected===undefined)throw Error('Incomplete reading');
  return {label,actual,expected,value:Number(same(actual,expected)),...trace!=null&&{trace}};
}
export function compare(label,actual,relation,threshold,trace){
  const test={
    '>=':(x,y)=>x>=y,'<=':(x,y)=>x<=y,'>':(x,y)=>x>y,'<':(x,y)=>x<y,
    '≠':(x,y)=>!same(x,y),'∈':(x,y)=>y.some(t=>same(t,x))
  }[relation];
  if(!test||actual===undefined||threshold===undefined)throw Error('Incomplete comparison');
  return {label,actual,relation,expected:threshold,value:Number(test(actual,threshold)),...trace!=null&&{trace}};
}
export function unambiguous(pairs,query){
  const entries=pairs.filter(([key])=>same(key,query)).map(([,v])=>v);
  return entries.length&&entries.every(t=>same(t,entries[0]))?entries[0]:null;
}
export function components(points,touches){
  const unseen=new Set(points),groups=[];
  for(const seed of points){
    if(!unseen.delete(seed))continue;
    const members=[seed];
    for(const t of members)for(const p of unseen)if(touches(t,p)){
      unseen.delete(p);members.push(p);
    }
    groups.push(members);
  }
  return groups;
}
export const manhattan=(p,q)=>sum(p.map((x,i)=>Math.abs(x-q[i])));
export const add=(p,q)=>p.map((x,i)=>x+q[i]);
export const subtract=(p,q)=>p.map((x,i)=>x-q[i]);
export function rotate([x,y],k=1){
  for(let i=0;i<mod(k,4);i++)[x,y]=[-y,x];
  return [x||0,y||0];
}
export function bounds(points){
  const d=points[0].length,coords=range(d).map(j=>points.map(p=>p[j]));
  return {low:coords.map(xs=>Math.min(...xs)),high:coords.map(xs=>Math.max(...xs))};
}
export const normalize=points=>{
  const {low}=bounds(points);
  return points.map(p=>subtract(p,low)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
};
export function frequencies(list){
  const m=new Map();
  for(const x of list)m.set(x,1+(m.get(x)??0));
  return m;
}
export const everyPair=(items,test)=>items.every((t,i)=>items.slice(i+1).every(u=>test(t,u)));
export function groupBy(items,key){
  const groups=new Map();
  for(const item of items){
    const k=key(item);
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(item);
  }
  return groups;
}
export function walk(origin,edges,goal,{limit=10000,identify=JSON.stringify}={}){
  const queue=[{state:origin,cost:0,steps:[]}],best=new Map([[identify(origin),0]]);
  let n=0;
  while(queue.length&&n++<limit){
    queue.sort((a,b)=>a.cost-b.cost);
    const cur=queue.shift();
    if(best.get(identify(cur.state))<cur.cost)continue;
    if(goal(cur.state))return cur;
    for(const {state,action,cost=1}of edges(cur.state)){
      if(!Number.isFinite(cost)||cost<0)throw Error('Invalid route cost');
      const k=identify(state),v=cur.cost+cost;
      if((best.get(k)??Infinity)<=v)continue;
      best.set(k,v);queue.push({state,cost:v,steps:cur.steps.concat([action??state])});
    }
  }
}
export const route=(links,from,to)=>walk(from,x=>links.filter(([u])=>same(u,x))
  .map(([,state,cost])=>({state,cost})),x=>same(x,to));
export const neighbors=(links,x)=>links.flatMap(([u,v])=>same(x,u)?[v]:[]);
export const mutual=links=>links.flatMap(([u,v,...w])=>[[u,v,...w],[v,u,...w]]);
export function closure(initial,next){
  const reached=new Set(initial);
  for(const x of reached)for(const y of next(x))reached.add(y);
  return Array.from(reached);
}
export const subsets=items=>items.reduce((sets,item)=>sets.concat(sets.map(q=>q.concat([item]))),[[]]);
export const combinations=(items,size)=>subsets(items).filter(group=>group.length===size);
export const pairs=items=>items.flatMap((x,i)=>items.slice(i+1).map(y=>[x,y]));
export function run(initial,commands,step){
  const states=[initial];
  for(const [i,command]of commands.entries()){
    const next=step(states.at(-1),command,i);
    if(next==null)return {states,stopped:i,ok:false,last:states.at(-1)};
    states.push(next);
  }
  return {states,ok:true,last:states.at(-1)};
}
