// Reduce a joint state space by grouping a free walk up to the next
// intervention. An edge still has an individual prediction for each step.
// Selection has a public cost. No action is sent here.
import { relayAxes, relaySingleSteps } from '../sic/observed-relay-plan.ts';
import { minimumAssignment } from '../sic/minimum-assignment.ts';
import { bestFirst } from './best-first.ts';

const key = (v)=>[v.s.actors,v.s.loads,v.s.reflectors,v.s.supports,v.s.subjects??[],v.who].join('/');
const diff=(a,b)=>a.length!==b.length||a.some((p,i)=>p!==b[i]);
const isEvent=(t,trigger)=>t.action===trigger || ['loads','reflectors','supports'].some(k=>
  diff(t.before[k],t.after[k]))||t.before.actors.some((p,i)=>i!==t.actor&&p!==t.after.actors[i]);
export function walks(m,guard){
  const contacts=new Set(m.goals);
  for(const g of m.gates)if(g.control!=null)contacts.add(g.control);
  if(m.plate!=null)contacts.add(m.plate);
  for(const g of m.platforms??[])contacts.add(g.control);
  const lenses=m.controls.map((_,i)=>({...m,controls:m.controls.map((c,j)=>j===i?c:[])}));
  return function expand({s,who}){
    const transitions=[];
    for(const [i,local] of lenses.entries()) {
      const paths=new Map([[s.actors[i],[]]]);
      for(const [pos,path] of paths) {
        const current=path.at(-1)?.after??s;
        for(const t of relaySingleSteps(local,current)){
          if(t.actor!==i||!guard(t))continue;
          if(t.action===m.trigger&&!path.length&&i!==who)continue;
          const p=t.after.actors[i];
          const event=isEvent(t,m.trigger);
          if(!event&&paths.has(p))continue;
          const sequence=path.concat(t);
          if(!event)paths.set(p,sequence);
          if(event||contacts.has(p)||contacts.has(pos)){
            transitions.push({step:sequence,pose:{s:t.after,who:i},price:sequence.length+Number(i!==who)});
          }
        }
      }
    }
    return transitions;
  };
}

function distances(m,footholds,wet) {
  const feet=new Set(footholds);
  return m.goals.map(goal=>{
    const d=new Map([[goal,0]]),q=[goal];
    for(let i=0;i<q.length;i++){
      const p=q[i],cost=d.get(p)+(m.floor.has(p)||feet.has(p)?1:wet);
      for(const k of relayAxes){
        const x=p+k;
        if((m.floor.has(x)||m.water.has(x)) && (d.get(x)??Infinity)>cost){
          d.set(x,cost);
          q.push(x);
        }
      }
    }
    return d;
  });
}
export function crossing(m,s,who,left,guard=()=>true,{cap=15000,wet=1,weight=3,reward=4}={}) {
  const cache=new Map();
  let n=0;
  const value=({s:r})=>{
    const k=wet===1?'any':r.supports.join();
    if(!cache.has(k))cache.set(k,distances(m,r.supports,wet));
    return weight*minimumAssignment(r.actors,cache.get(k),80)-r.supports.length*reward;
  };
  const expand=walks(m,guard);
  const path=bestFirst({s,who},key,value,({s:r})=>m.goals.every(g=>r.actors.includes(g)),
    x=>{n++;return expand(x)},left,cap);
  return {nodes:n,layouts:cache.size,path:path?.flat()};
}
