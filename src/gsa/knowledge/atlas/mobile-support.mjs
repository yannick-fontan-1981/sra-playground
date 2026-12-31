// A crossing may depend on translating something that already supports
// motion. First infer where an installation would be useful. Compare an
// actor's ordinary reach with an extended translation there. A contour
// can license such a law; moving a support must still be tested in play.
import {landscape,materialAt} from './supports.mjs';
import {periphery} from './bank-need.mjs';
import {scopeQuestion,reachWitness} from './reach-witness.mjs';
import {distances,reach} from '../../factors/travel-space.mjs';

export function crossingDemand(m,q,budget,limit) {
  const {g,state:s}=m;
  if(!s.bridges.length||!g.sites.length||g.sites.length!==s.agents.length||
    g.count>1024||budget.tests<2*g.count||q.cost.branches+7>limit)return;
  budget.tests-=2*g.count;
  const map=landscape(m);
  const {classes,material,cells,links}=map;
  const a=classes[s.agents[0]],b=classes[g.sites[0]];
  if(a<0||b<0||a===b||!s.agents.every(x=>classes[x]===a&&material[x]===1)||
    !g.sites.every(x=>classes[x]===b&&material[x]===1))return;
  const stock=s.bridges.length+s.crates.length;
  if(stock>8)return;
  const response=q.ask('walk.batches',{
    'cell.links':links,'cell.bank':classes,'bank.toll':cells.map(row=>Number(material[row[0]]===2)),
    'bank.origin':a,'bank.destination':b,'supply.stock':[stock]
  },'reusable-crossings');
  if(!response.value?.[0]||!(response.carry>0))return;
  const first=periphery(map,a,budget),last=periphery(map,b,budget);
  if(!first||!last||first[b]!==response.carry||last[a]!==response.carry)return;
  // A paid vertex belongs to an optimal walk exactly when it is paid
  // once after joining the two inclusive costs. Require a single set
  // of sites. Never combine obligations from mutually exclusive paths.
  const sites=material.flatMap((v,i)=>v===2&&
    first[classes[i]]+last[classes[i]]===response.carry+1?[i]:[]);
  if(sites.length!==response.carry)return;
  let assignments=1;
  for(let i=0;i<sites.length;i++){
    assignments*=stock-i;
    if(assignments>limit)return;
  }
  const medium=Array.from(g.water,(v,i)=>!!v||!!g.barrier[i]?.submerged||s.bridges.includes(i));
  if(!sites.every(i=>medium[i]))return;
  const graph={...g,wall:medium.map(x=>!x)};
  const cost=medium.filter(Boolean).length*sites.length*4;
  if(cost>budget.tests)return;
  budget.tests-=cost;
  const routes=sites.map(site=>distances(graph,site,[],true));
  if(!routes.some(d=>s.bridges.some(x=>d[x]>0)))return;
  const positions=classes.flatMap((c,i)=>first[c]+last[c]===response.carry+Number(material[i]===2)?[i]:[]);
  const proof={sites,stock,current:s.bridges.slice(),minimum:response.carry,
    origin:s.agents.slice(),destinations:g.sites.slice(),assignments,
    assumptions:['continuous axial travel','preserve installed links','one site per unit']};
  return {proof,medium,routes,positions};
}

export function inspectReach(m,demand,seen,menu,remaining,avoid,budget,q,settings={}) {
  if(!seen||!menu.includes(6)||remaining<2||!budget.investigations||!budget.probes||
    m.live.some(row=>row.some(l=>l.area)))return;
  if(settings.switchOnly)return scopeQuestion(m,[],seen,menu,remaining,avoid,budget,q,null,{tryUnseen:true});
  const {g,state:s}=m,choices=[];
  for(const [index,place]of s.agents.entries()){
    if(index===s.turn||seen.has(index)||avoid?.has(-index-1)||g.areas?.has(g.tones[index]))continue;
    const who={index,place};
    const witnesses=[],reveals=[];
    for(const [j,field]of demand.routes.entries())for(const source of s.bridges){
      if(field[source]<=0)continue;
      const witness=reachWitness(m,who,source,demand.proof.sites[j],menu,budget,'bridges',field);
      if(!witness)continue;
      witnesses.push(witness);
      reveals.push(j);
      break;
    }
    if(witnesses.length)choices.push({who,witnesses,reveals});
  }
  if(!choices.length)return;
  const query=q.ask('attention.preferred',{
    'attention.reveals':choices.map(t=>t.reveals),
    'attention.needed':demand.routes.map((_,j)=>j),'attention.installed':[]
  },'unpriced-extent-of-installed-support');
  const candidate=choices[query.value];
  if(!candidate)return;
  budget.probes--;
  budget.investigations--;
  return {...candidate,unmet:demand.proof.sites,variants:['local','extended'],
    observe:'outline',order:query.value};
}

// Find a choke point by asking what splits the predicted traversable
// region. The set is rebuilt after any change of the demands.
export function estimateRelocation(m,demand,q,budget,settings={}){
  const {g,state:s}=m;
  const radii=m.live.map(row=>row.find(t=>t.area)?.area??0);
  if(!radii.some(Boolean)||!s.crates.length)return;
  const {positions,medium,routes,proof}=demand;
  const figure=positions.map(i=>g.cells[i].p);
  if(figure.length>160||budget.tests<figure.length)return;
  const term=q.lookup('articulations:cells',['figure:cells'],true);
  let fragile=[];
  if(term){
    budget.tests-=figure.length;
    const points=q.ask(term.output,{[term.inputs[0]]:figure},'preserve-approach-during-supply').value;
    if(points)fragile=points.map(([x,y])=>x+y*g.w).sort((a,b)=>a-b);
  }
  const protectedSites=new Set(settings.withoutJoints?[]:fragile);
  const scale=g.w+g.h,dry=reach(g);
  const goals=g.sites.map(i=>distances(g,i,[],true));
  // Both halves of the estimate count the nearest pairing. Bound the
  // whole residual journey so that completing an installation never
  // makes an otherwise identical state look more expensive.
  const upper=Math.max(scale,...goals.map(field=>Math.max(...field)));
  const unfinished=2*upper*(g.sites.length+s.agents.length);
  const short=v=>v<0?upper:v;
  const end=state=>state.agents.reduce((n,i)=>n+Math.min(...goals.map(d=>short(d[i]))),0)+
    goals.reduce((n,d)=>n+Math.min(...state.agents.map(i=>short(d[i]))),0);
  const near=(i,j)=>Math.max(Math.abs(i%g.w-j%g.w),Math.abs(Math.floor(i/g.w)-Math.floor(j/g.w)));
  // Before conversion a unit has to reach a suitable surface. Relax the
  // dry approach only for pricing. Every displacement, including effects
  // on third parties, is evaluated by the unchanged simulator.
  const delivery=routes.map(d=>{
    const entry=medium.flatMap((v,i)=>v&&d[i]>=0?[i]:[]);
    const prices=new Map();
    return i=>{
      if(!prices.has(i))prices.set(i,Math.min(...entry.map(k=>d[k]+dry(i,k))));
      return prices.get(i);
    };
  });
  function estimate(state){
    const objects=state.bridges.concat(state.crates),b=state.bridges.length;
    const matrix=routes.map((d,i)=>objects.map((v,j)=>{
      const cost=j<b?short(d[v]):delivery[i](v)+4;
      const approach=j<b?
        Math.min(...state.agents.map((a,n)=>radii[n]?Math.max(0,near(a,v)-radii[n]):scale)):
        Math.min(...state.agents.map(a=>Math.max(0,dry(v,a)-1)));
      return {cost,approach};
    }));
    let best=Infinity;
    function match(i,mask,paid,first){
      if(i===routes.length){
        best=Math.min(best,paid+(first<scale?first:0));
        return;
      }
      for(let j=0;j<objects.length;j++)if(!(mask&(1<<j))){
        const {cost,approach}=matrix[i][j];
        match(i+1,mask|(1<<j),paid+cost,cost?Math.min(first,approach):first);
      }
    }
    match(0,0,0,scale);
    const blocking=state.crates.filter(i=>protectedSites.has(i)).length;
    // This heuristic ranks candidates, never declares a task impossible.
    const distance=end(state);
    const price=best?unfinished+6*Math.min(3*scale,best)+.3*distance:2*distance;
    return scale*blocking+price;
  }
  return {order:()=>estimate,proof:{...proof,kind:'change-support-location',radii,
    fragile,considered:protectedSites.size,forecast:'simulate-all-moved-bodies'}};
}

// A single itinerary for a group requires a common origin component.
// Stop on the first witness of separation, before pricing a whole map.
// This is a guard on that inference only. Independent routes remain legal.
export function jointStart(m,budget){
  const {g,state:s}=m;
  if(s.agents.length<2)return true;
  const targets=new Set(s.agents.slice(1));
  const queue=[s.agents[0]],visited=new Set(queue);
  for(const at of queue){
    for(const d of [1,2,3,4]){
      const i=g.step[d][at];
      if(i<0||visited.has(i))continue;
      if(!budget.tests)return;
      budget.tests--;
      visited.add(i);
      if(materialAt(g,s,i)!==1)continue;
      targets.delete(i);
      if(!targets.size)return true;
      queue.push(i);
    }
  }
  return false;
}

export function reconsiderMobility(m,focus,menu,seen,remaining,avoid,budget,q,settings,limit,gap){
  if(focus.role!=='agents'||!budget.walks||!budget.search||!budget.edges||
    !m.state.bridges.length||!m.state.crates.length||m.state.bridges.length+m.state.crates.length>8)return;
  if(!settings.priceAllMobility){
    if(gap&&(gap.kind==='conditional'||gap.kind==='connected'))return;
    if(!m.live.some(row=>row.some(l=>l.area))&&
      (settings.noScopeSearch||!seen||!menu.includes(6)||!budget.investigations||!budget.probes||
      !m.state.agents.some((_,i)=>i!==m.state.turn&&!seen.has(i)&&!avoid?.has(-i-1))))return;
    if(!jointStart(m,budget))return;
  }
  const demand=crossingDemand(m,q,budget,limit);
  if(!demand)return;
  const record={...demand.proof};
  const question=!settings.noScopeSearch&&inspectReach(m,demand,seen,menu,remaining,avoid,budget,q,settings);
  if(question){
    const plan={intent:'contrast',path:[-1-question.who.index],uncertain:true,
      phases:{supply:{demand:record,question}}};
    return {plan,record};
  }
  if(settings.noRelocation)return {record};
  const value=estimateRelocation(m,demand,q,budget,settings);
  return {value,record:value?.proof??record};
}
