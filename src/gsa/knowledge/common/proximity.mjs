// Estimate the cost of an end state without changing the transition
// rule. A possible supporter is treated as available for the estimate,
// never for a physical step. An estimate alone is not a plan.
import {assignment} from '../../factors/diverse-search.mjs';

const opposite=[0,2,1,4,3];

function potential(x,m,ledger){
  const {site,layer,role}=m;
  const permitted=new Set([layer,...x.supports[layer].map(t=>t.layer)]);
  const pass=p=>p>=0&&permitted.has(x.owners[p]);
  const distance=x.owners.map(()=>Infinity);
  const queue=[site];
  distance[site]=0;
  for(const here of queue){
    if(!ledger.extend(4))return;
    for(let d=1;d<=4;d++){
      const prev=x.step[opposite[d]][here];
      if(!pass(prev)||distance[prev]<Infinity)continue;
      if(role==='cargo'){
        // Behind the load for a push, ahead of it after a pull.
        const stance=x.laws[layer]===1?x.step[opposite[d]][prev]:x.step[d][here];
        if(!pass(stance))continue;
      }
      distance[prev]=distance[here]+1;
      queue.push(prev);
    }
  }
  return distance;
}
export function estimate(x,goals,ledger){
  const tables=x.state.agents.map(()=>({places:[],loads:[],cache:new Map()}));
  for(const m of goals){
    const d=potential(x,m,ledger);
    if(!d)return;
    const group=tables[m.layer];
    if(m.role==='agent')group.places.push(d);
    else group.loads.push(d);
  }
  return s=>{
    let distance=0;
    for(const [i,{places,loads,cache}]of tables.entries()){
      // A single step can move both the actor and one load.
      const approach=places.reduce((sum,d)=>sum+d[s.agents[i]],0);
      const crates=s.boxes[i];
      const key=crates.join(',');
      let shift=cache.get(key);
      if(shift==null){
        if(!ledger.pay(loads.length*crates.length))return Infinity;
        shift=assignment(loads.map(d=>crates.map(v=>d[v])),crates.length);
        cache.set(key,shift);
      }
      if(!Number.isFinite(shift+approach))return Infinity;
      distance+=shift+Math.max(approach,shift);
    }
    return distance;
  };
}

export function frontier(){
  let minimum=Infinity;
  const levels=new Map();
  const add=(item,priority)=>{
    if(!Number.isFinite(priority))return;
    minimum=Math.min(minimum,priority);
    if(!levels.has(priority))levels.set(priority,{rows:[],j:0});
    levels.get(priority).rows.push(item);
  };
  const remove=()=>{
    if(!levels.size)return;
    const level=levels.get(minimum);
    const item=level.rows[level.j++];
    if(level.j===level.rows.length){
      levels.delete(minimum);
      minimum=Math.min(...levels.keys());
    }
    return item;
  };
  return {add,remove};
}
