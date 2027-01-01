// When the relaxed transport of the visible stock cannot span the
// distance, ask what operation could carry a participant across it.
// A line of action may cross a medium which will not support walking.
// Derive its two stances and any intermediate functions from the world.
// No stance, service, preferred action or order is an external input.
import {wet} from './surface-facts.mjs';
import {range} from './material-roles.mjs';
import {explore,meter} from './surface-search.mjs';
import {ranker,reaches} from './motion-bounds.mjs';

function land(g,s,origins,ledger,avoid=new Set()){
  const walk=i=>i>=0&&!g.wall[i]&&!wet(g,s,i)&&!avoid.has(i);
  const area=new Set(origins.filter(walk));
  for(const i of area){
    if(!ledger.pay(4))return;
    for(let d=1;d<=4;d++){
      const j=g.step[d][i];
      if(walk(j))area.add(j);
    }
  }
  return area;
}

// Consider placing an existing reflector in a position where a single
// exchange would give access to the target component. Keep ignoring
// moveable obstacles only in this inverse geometric calculation.
export function landing(g,s,ends,ledger,settings={},preparation){
  const destination=land(g,s,ends,ledger);
  if(!destination||!destination.size||s.agents.every(t=>destination.has(t)))return;
  const starts=land(g,s,s.agents,ledger);
  if(!starts)return;
  let best;
  for(const [j,origin]of s.mirrors.entries()){
    const dirs=g.reflectors[j]?.directions;
    if(!dirs||dirs.length!==2||!starts.has(origin))continue;
    const take=land(g,s,[origin],ledger);
    if(!take||!ledger.pay(take.size))return;
    for(const p of take){
      const steps=range(g,origin,p);
      if(settings.fixedOptics&&steps||!preparation&&best&&steps>best.steps)continue;
      let i=p,k=p;
      for(let radius=1;;radius++){
        if(!ledger.pay(2))return;
        i=g.step[dirs[0]][i];k=g.step[dirs[1]][k];
        if(i<0||k<0||g.wall[i]||g.wall[k])break;
        if(!preparation){
          const pair=take.has(i)&&destination.has(k)?[i,k]:
            take.has(k)&&destination.has(i)?[k,i]:null;
          if(!pair)continue;
          const [from,to]=pair;
          if(!best||steps<best.steps||steps===best.steps&&radius<best.radius)
            best={mirror:j,origin,at:p,from,to,radius,steps};
          continue;
        }
        if(!destination.has(i)&&!destination.has(k))continue;
        const [from,to]=destination.has(k)?[i,k]:[k,i];
        // An input may be made available by another service. A new
        // landing in the departure component would explain no gap.
        if(destination.has(from)||starts.has(to)||wet(g,s,from))continue;
        if(!ledger.pay(g.count))return;
        const approach=preparation.walk.to(from);
        if(!approach||approach.count>preparation.limit)continue;
        const units=approach.charges;
        if(!best||units.length<best.units.length||
           units.length===best.units.length&&(steps<best.steps||steps===best.steps&&radius<best.radius))
          best={mirror:j,origin,at:p,from,to,radius,steps,units};
      }
    }
  }
  return best;
}

// Which group would lose access to this means if all the participating
// actors were to abandon its control? A permanent support or an inactive
// holder may preserve the crossing. Never require a predetermined carrier.
export function dependencies(g,s,origin,ledger){
  const prior=land(g,s,[origin],ledger);
  if(!prior)return;
  const list=[];
  for(const c of g.conditions){
    const holes=c.linked.filter(t=>t.submerged&&!t.reversed&&!s.bridges.includes(t.i)).map(t=>t.i);
    if(!holes.length||!c.plates.length)continue;
    const cut=land(g,s,[origin],ledger,new Set(holes));
    if(!cut)return;
    const outside=s.agents.filter(p=>prior.has(p)&&!cut.has(p));
    if(outside.length&&c.plates.every(i=>!cut.has(i)))
      list.push({holes,plates:c.plates,side:outside});
  }
  return list;
}

const occupied=(z,p)=>z.crates.includes(p)||z.mirrors.includes(p);
const uncovered=(z,o)=>o.holes.filter(i=>!z.bridges.includes(i));
const held=(z,o)=>o.plates.every(p=>occupied(z,p));
const achieved=(z,o)=>held(z,o)||!uncovered(z,o).length;

function value(g,targets,plates,z,settings){
  let supply=Infinity,access=Infinity;
  for(const [i,p]of z.agents.entries()){
    for(const t of plates)access=Math.min(access,range(g,t,p));
    for(const k of z.crates)for(const t of targets)
      supply=Math.min(supply,3*range(g,k,t)+range(g,k,p)+Number(z.turn!==i));
  }
  if(!Number.isFinite(supply))supply=0;
  return supply+(settings.separateControl?0:3*access);
}

export function bridge(g,x,need,ctx,ledger,settings){
  const {cost,remaining}=ctx;
  if(!need.demand.otherMechanism||need.task.law.sample!=null||
     !ctx.menu.includes(5)||settings.noExchange||!x.state.mirrors.length||
     x.laws.some(r=>r.length!==1)||!cost.budget.walks||cost.available<8)return;
  let state=x.state;
  const local=meter(cost,true);
  const relation=landing(g,state,need.sites,local,settings);
  if(!relation)return;
  const jobs=dependencies(g,state,relation.from,local);
  if(!jobs)return;
  const info=ledger.stats.transport={relation,jobs,phases:[]};
  const legs=[];
  function phase(kind,met,estimate){
    if(cost.available<6||!cost.budget.walks)return;
    const part=meter(cost,true);
    if(!part.open())return;
    const now={...x,state},more={...ctx,remaining:remaining-legs.length};
    const h=estimate??ranker(g,now,{sites:need.sites,demand:{barriers:[]}},more,part,settings);
    const t=h&&explore(g,now,x.laws,more,part,settings,z=>met(z)?0:h(z),met);
    const {expanded,transitions,cut}=part.stats;
    ledger.stats.expanded+=expanded;
    ledger.stats.transitions+=transitions;
    info.phases.push({kind,expanded,transitions,cut:cut??null,length:t?.legs.length??null,
      ...t&&{state:t.state}});
    if(!t)return;
    state=t.state;
    legs.push(...t.legs);
    return true;
  }
  const complete=z=>reaches(z,need.sites);
  const previous=[];
  if(!settings.ignoreCrossing)for(const o of jobs){
    while(!complete(state)&&!achieved(state,o)){
      const missing=uncovered(state,o);
      if(cost.budget.walks<2)return;
      const better=z=>complete(z)||previous.every(t=>achieved(z,t))&&
        (held(z,o)||uncovered(z,o).length<(settings.atOnce?1:missing.length));
      if(!phase('secure',better,z=>value(g,missing,o.plates,z,settings)))return;
    }
    previous.push(o);
  }
  const present=z=>z.mirrors[relation.mirror]===relation.at;
  if(!complete(state)&&!present(state)){
    if(cost.budget.walks<2)return;
    const pose=z=>{
      const p=z.mirrors[relation.mirror];
      return 3*range(g,p,relation.at)+Math.min(...z.agents.map(q=>range(g,p,q)));
    };
    if(!phase('position',z=>complete(z)||present(z)&&previous.every(o=>achieved(z,o)),pose))return;
  }
  if(!complete(state)&&!phase('realize',complete))return;
  info.length=legs.length;
  if(!settings.observeTransport)return legs;
}