// Back-chain from a goal through potential cut vertices. A passage that
// disconnects an actor even if gaps are usable suggests a control to hold.
// Projection can bypass a passage, so these are candidate obligations only.
import { relayAxes, relayControlOccupied } from '../sic/observed-relay-plan.ts';
import { bestFirst } from './best-first.ts';
import { walks, crossing } from './crossing.mjs';
import { serializeGoals } from './serial-planning.mjs';

const cost=(seq,active)=>seq.reduce((c,t,i)=>c+1+Number(t.actor!==(i?seq[i-1].actor:active)),0);
const reserve=(s,p)=>s.loads.includes(p)||s.reflectors.includes(p)||s.subjects?.includes(p);
const key=({s,i})=>[s.actors,s.loads,s.reflectors,s.supports,s.subjects??[],i].join('/');
const distance=(a,b)=>Math.abs(a%64-b%64)+Math.abs((a>>6)-(b>>6));

export function cuts(m,s){
  const flood=ban=>{
    const group=new Set(m.goals);
    for(const p of group)for(const d of relayAxes){
      const q=p+d;
      if(!ban.has(q)&&(m.floor.has(q)||m.water.has(q)))group.add(q);
    }
    return s.actors.filter(p=>group.has(p)).length;
  };
  const base=flood(new Set()),important=[];
  const controls=new Map();
  for(const g of m.gates)if(!g.closedWhenPressed&&g.control!=null){
    if(!controls.has(g.control))controls.set(g.control,new Set());
    controls.get(g.control).add(g.cell);
  }
  for(const [plate,doors] of controls)if(flood(doors)<base)important.push(plate);
  return important;
}

function preimages(m,s,p){
  const seats=[p];
  for(const [j,r] of s.reflectors.entries()){
    const arms=m.arms[j];
    for(const [from,to] of [arms,arms.slice().reverse()]){
      const n=(p-r)/from;
      if(n<=0||!Number.isInteger(n)||n>=64)continue;
      let visible=true;
      for(let i=1;i<=n;i++)for(const d of [from,to]){
        const q=r+i*d;
        if(!m.floor.has(q)&&!m.water.has(q))visible=false;
      }
      if(visible&&m.floor.has(r+n*to))seats.push(r+n*to);
    }
  }
  return seats;
}
export function secure(m,s,who,left,guard,obligations=cuts(m,s),limit=20000) {
  if(!obligations.length)return;
  const expand=walks(m,guard);
  const lens=new Map();
  const rank=({s:x})=>{
    let value=0;
    const id=x.reflectors.join();
    if(!lens.has(id))lens.set(id,obligations.map(p=>preimages(m,x,p)));
    const destinations=lens.get(id);
    for(const [j,p] of obligations.entries()){
      if(reserve(x,p))continue;
      const sites=destinations[j];
      const dist=q=>Math.min(...sites.map((t,i)=>distance(q,t)+Number(i>0)));
      value+=relayControlOccupied(x,p)?9:19+Math.min(...x.actors.map(dist));
      const off=x.reflectors.filter(t=>!obligations.includes(t));
      value+=2*Math.min(12,...[...x.loads,...off].map(dist));
    }
    return value;
  };
  let nodes=0;
  const group=bestFirst({s,i:who},key,rank,
    ({s:x})=>obligations.every(p=>reserve(x,p)),
    ({s:x,i})=>{
      nodes++;
      return expand({s:x,who:i}).map(e=>({step:e.step,price:e.price,pose:{s:e.pose.s,i:e.pose.who}}));
    },left,limit);
  const prepared=group?.flat();
  if(!prepared?.length)return {nodes,obligations};
  const last=prepared.at(-1);
  const free=left-cost(prepared,who);
  const final=serializeGoals(m,last.after,last.actor,free,t=>guard(t)&&obligations.every(p=>reserve(t.after,p)),{cap:1500});
  // Exchange of holders may itself be necessary. The continuation must
  // simulate the return to an open configuration before crossing a gate.
  const recovery=final?undefined:crossing(m,last.after,last.actor,free,guard,{cap:18000});
  const tail=final??recovery?.path;
  return {nodes:nodes+(recovery?.nodes??0),obligations,prepared,free,path:tail&&prepared.concat(tail)};
}
