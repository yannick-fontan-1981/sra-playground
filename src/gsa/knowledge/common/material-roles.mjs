// Infer capabilities needed by a mobile resource independently of the
// current identity of its handler. These are necessary intermediate
// functions in one relaxed trajectory, never a proof of a real route.
import {contactPlaces} from '../atlas/backward-supply.mjs';
import {directAccount} from '../atlas/direct.mjs';
import {advance,wet} from './surface-facts.mjs';
import {canonical} from './knowledge.mjs';

const opposite=[0,2,1,4,3];
export const range=(g,p,q)=>Math.abs(p%g.w-q%g.w)+
  Math.abs(Math.floor(p/g.w)-Math.floor(q/g.w));
function capability(g,s,i,j,d,law,inside){
  const pose=law.permute?{actor:j}:law.translation&&contactPlaces(g.step,j,d,Math.sign(law.from[0]));
  if(!pose||!inside(pose.actor)||pose.next!=null&&!inside(pose.next))return;
  const sample={turn:0,agents:[pose.actor],crates:[i],threats:[],mirrors:[],bridges:s.bridges};
  const step=law.permute?opposite[d]:d;
  const next=advance(g,sample,step,[law]);
  const delivered=wet(g,s,j)?next?.bridges:next?.crates;
  if(delivered?.includes(j))return {place:pose.actor,step};
}

function links(g,s,stock,target,laws,ledger){
  const initial=stock.available;
  if(!initial.length||!wet(g,s,target))return;
  const queue=initial.slice(),before=new Map(initial.map(k=>[k,null]));
  for(const i of queue){
    if(!ledger.pay(4*(laws.length+1)))return;
    for(let d=1;d<=4;d++){
      const j=g.step[d][i];
      if(j<0||before.has(j)||j!==target&&!stock.here(j))continue;
      const options=[];
      for(const [id,law]of laws.entries()){
        const pose=capability(g,s,i,j,d,law,stock.here);
        if(pose)options.push({id,...pose});
      }
      if(!options.length)continue;
      before.set(j,{from:i,to:j,options});
      if(j===target){
        const result=[];
        for(let t=before.get(j);t;t=before.get(t.from))result.push(t);
        return result.reverse();
      }
      queue.push(j);
    }
  }
}
function catalogue(laws){
  const dictionary=new Map(),holders=[];
  for(const [actor,row]of laws.entries())for(const [i,rule]of row.entries()){
    const id=canonical(rule);
    if(!dictionary.has(id))dictionary.set(id,{index:dictionary.size,rule});
    holders.push([dictionary.get(id).index,actor,i]);
  }
  return {rules:[...dictionary.values()].map(t=>t.rule),holders};
}

export function specialize(x,g,s,stock,target,cost,ledger,options){
  const {rules,holders}=catalogue(x.laws);
  const path=links(g,s,stock,target,rules,ledger);
  if(!path||path.length>64)return;
  const ledgerQ=cost.q??directAccount({limit:32});
  const alternatives=path.map(t=>t.options.map(u=>u.id));
  const n=new Set(alternatives.flat()).size;
  if(n>12||cost.available<10||!ledger.pay(2**n*path.length)||!cost.assess(1))return;
  const question='reasoning.constraints.hitting';
  const {value:selected}=ledgerQ.ask(question,{[question+'#alternatives']:alternatives},
    'minimum-distinct-functions');
  const report={at:target,origin:path[0].from,path:path.map(t=>t.to),alternatives,selected};
  ledger.stats.specialization=report;
  if(!selected?.length||selected.length>s.agents.length||
    !alternatives.every(row=>row.some(t=>selected.includes(t))))return;
  const roles=selected.map(id=>alternatives.flatMap((row,k)=>row.includes(id)?[k]:[]));
  const abilities=roles.flatMap((indices,k)=>rules.flatMap((_,i)=>
    indices.every(j=>alternatives[j].includes(i))?[[i,k]]:[]));
  if(!ledger.pay(holders.length*abilities.length+roles.length*s.agents.length)||!cost.assess(3))return;
  const earliest=path[0].options.filter(t=>selected.includes(t.id));
  const distance=i=>Math.min(...earliest.map(o=>range(g,o.place,s.agents[i])));
  const priority=s.agents.map((_,i)=>i).sort((a,b)=>distance(a)-distance(b)||a-b);
  const jobs=roles.map((_,i)=>i).sort((a,b)=>roles[b][0]-roles[a][0]||a-b);
  const {value,carry}=ledgerQ.ask('team.allocation',{
    'skill.projections':abilities,'skill.holders':holders,'skill.key':[0,0],
    'team.priority':priority,'team.jobs':jobs
  },'inferred-transport-responsibilities');
  if(!value||!carry||value.length!==jobs.length)return;
  const actors=roles.map((_,i)=>priority[value[jobs.indexOf(i)]]);
  report.actors=actors;
  const live=x.laws.map((row,i)=>{
    const job=actors.indexOf(i);
    if(job<0)return row;
    const eligible=row.filter((_,j)=>carry.some(([,r,k,n])=>r===job&&k===i&&j===n));
    return options.single?eligible.slice(0,1):eligible;
  });
  if(!live.every(row=>row.length)||options.unbound)return;
  return {live,path,actors,roles};
}
