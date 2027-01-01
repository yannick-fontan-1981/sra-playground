// Construct projected histories, starting with a missing condition.
// The legacy functions used below can exclude a successor or measure
// distance. Neither returns a trajectory or a favoured first command.
import {obligations,precedents} from '../../factors/continuations.mjs';
import {canonical} from './knowledge.mjs';

const linksOf=x=>x.links.map(a=>a.map(to=>({to})));
const bySize=(x,a,b)=>x.links[a].length-x.links[b].length||a-b;
const size=x=>x.links.reduce((s,a)=>s+a.length,0);
const freeAt=x=>x.places.flatMap((_,i)=>x.visited.includes(i)?[]:[i]);

// Commands and achieved locations have separate consequences. A predicted
// redirection changes the next origin, including on a rechecked suffix.
export const landing=(x,address)=>x.redirects?.find(t=>t[0]===address)?.[1]??address;
export const arrivals=(x,legs)=>x.redirects?legs.map(i=>landing(x,i)):legs;

// Access and visited positions are independent state variables. The
// same position reached after changing a prerequisite is a new state.
export function accessAfter(a,from,to,mode=0){
  if(!a)return mode;
  if(a.bans.some(e=>e[0]===from&&e[1]===to))return -1;
  if((mode?a.opened:a.closed).includes(to))return -1;
  return a.controls.includes(to)?1-mode:mode;
}
export function accessWitness(x,legs){
  const a=x.access;
  if(!a)return;
  let from=x.at,mode=0;
  const changes=[],uses=[];
  for(const [i,to]of legs.entries()){
    const next=accessAfter(a,from,to,mode);
    if(next<0)return;
    if(next!==mode)changes.push({in:i+1,cause:to,mayRelease:mode?a.opened:a.closed,
      mayClose:mode?a.closed:a.opened});
    if(a.closed.includes(to)||a.opened.includes(to)){
      uses.push({in:i+1,site:to,requires:mode,after:changes.at(-1)?.in??0});
    }
    mode=next;from=landing(x,to);
  }
  return {status:a.status,changes,uses};
}

export function validPath(x,legs,law,remaining){
  if(!legs.length||legs.length>remaining||!x.open.includes(legs[0]))return false;
  const end=law.end??law.missing[0];
  const positions=arrivals(x,legs);
  if(x.covered!=null&&positions[0]===x.covered)return false;
  if(positions.at(-1)!==end||positions.slice(0,-1).includes(end))return false;
  const seen=new Set(x.visited);
  let here=x.at,mode=0;
  for(const i of legs){
    const at=landing(x,i);
    if(!x.links[here]?.includes(i)||law.once&&seen.has(at))return false;
    mode=accessAfter(x.access,here,i,mode);
    if(mode<0)return false;
    seen.add(at);
    here=at;
  }
  return law.missing.every(i=>positions.includes(i));
}

function open(cost,stats){
  if(!cost.budget.walks||!cost.budget.search||!cost.budget.edges||!cost.open()){
    stats.cut='search-allowance';return false;
  }
  cost.budget.walks--;
  return true;
}
function expand(cost,n,stats,count=1){
  const b=cost.budget;
  if(b.search<count||b.edges<n){
    stats.cut='development-allowance';return false;
  }
  b.search-=count;
  b.edges-=n;
  stats.expanded+=count;
  stats.transitions+=n;
  return true;
}
function approach(x,end,remaining,cost,memo,stats){
  // A distance is independent of which first step is currently lit.
  // Cache this relation, never a winner or a choice for some other frame.
  const key=canonical([x.links,end]);
  if(memo.distances?.key!==key){
    if(!open(cost,stats)||!expand(cost,2*size(x),stats,x.links.length))return [];
    const {distance}=precedents(linksOf(x),end);
    memo.distances={key,distance};
  }
  const {distance}=memo.distances;
  const out=[];
  for(const i of x.open){
    if(distance[i]+1>remaining)continue;
    const legs=[i];
    while(legs.at(-1)!==end){
      const j=legs.at(-1);
      if(!cost.assess(0,x.links[j].length)){stats.cut='distance-validation';return out}
      const to=x.links[j].filter(k=>distance[k]===distance[j]-1).sort((a,b)=>a-b);
      if(!to.length)throw Error('Invalid distance certificate');
      legs.push(to[0]);
    }
    out.push(legs);
  }
  return out;
}

// Every touched point is consumed once under this particular assumption.
// Enforce consistency of all successors before committing to one of them.
function spanning(x,end,remaining,cost,stats){
  const free=new Set(freeAt(x));
  if(free.size>remaining||!free.has(end)||!open(cost,stats))return [];
  const edges=linksOf(x),path=[],out=[],spent=new Set();
  const visit=(from,mode=0)=>{
    if(!free.size)return from===end;
    if(from===end)return false;
    const key=mode+'/'+from+'/'+[...free].sort((a,b)=>a-b).join(',');
    if(spent.has(key))return false;
    if(!expand(cost,x.links[from].length,stats))return false;
    // The ordinary graph proof would bind obligations to the addresses.
    const result=x.redirects?null:obligations(edges,from,end,free);
    if(!x.redirects)stats.constraints++;
    if(result?.impossible){
      stats.refusals[result.impossible]=(stats.refusals[result.impossible]??0)+1;
      spent.add(key);return false;
    }
    const choices=(result?.options??x.links[from]).filter(j=>free.has(landing(x,j)));
    choices.sort((a,b)=>bySize(x,a,b));
    for(const next of choices){
      const result=accessAfter(x.access,from,next,mode);
      if(result<0)continue;
      const at=landing(x,next);
      free.delete(at);
      path.push(next);
      const valid=visit(at,result);
      free.add(at);
      if(valid)return true;
      path.pop();
      if(stats.cut)return false;
    }
    spent.add(key);
    return false;
  };
  for(const i of x.open.toSorted((a,b)=>bySize(x,a,b))){
    const at=landing(x,i);
    if(!free.delete(at))continue;
    path.length=0;
    path.push(i);
    const mode=accessAfter(x.access,x.at,i);
    if(mode>=0&&visit(at,mode))out.push(path.slice());
    free.add(at);
    if(stats.cut)break;
  }
  return out;
}

// An endpoint can require some other contacts without forbidding
// revisits. Track the remaining obligations in the *same* simulated state.
function joint(x,end,members,remaining,cost,stats){
  if(members.length+1>remaining||!open(cost,stats))return [];
  const found=new Map(),visited=new Set(),frontier=[];
  const extend=(from,address)=>{
    const to=landing(x,address);
    if(!expand(cost,1,stats,0))return;
    const mode=accessAfter(x.access,from.to??x.at,address,from.mode);
    if(mode<0||!from.steps.length&&x.covered!=null&&x.covered===to){
      stats.refusals.unavailable=(stats.refusals.unavailable??0)+1;
      return;
    }
    const missing=from.missing.filter(i=>i!==to);
    if(to===end&&missing.length)return;
    const prefix=from.steps[0]??address;
    const key=[prefix,to,mode,...missing].join(',');
    if(visited.has(key))return;
    visited.add(key);
    const steps=from.steps.concat(address);
    if(to===end){found.set(prefix,steps);return}
    if(steps.length+missing.length+1<=remaining)frontier.push({to,steps,missing,mode});
  };
  if(!expand(cost,0,stats))return [];
  for(const i of x.open)extend({missing:members,steps:[]},i);
  for(const item of frontier){
    if(found.has(item.steps[0]))continue;
    if(!expand(cost,0,stats))break;
    for(const to of x.links[item.to]){
      extend(item,to);
      if(found.has(item.steps[0])||stats.cut)break;
    }
    if(stats.cut)break;
  }
  return [...found.values()];
}

// A shorter route whose continuation requires an unmeasured effect
// is only conditionally available. Look for another witness of the
// SAME obligation, keeping all physical exclusions and actual costs.
export function pendingLandings(x,legs){
  if(!x.redirects)return [];
  return x.redirects.flatMap(([address,to,seen])=>{
    if(seen)return [];
    const i=legs.indexOf(address);
    return i<0?[]:[{address,to,in:i+1,condition:'unverified-landing'}];
  });
}
export function materialize(requests,remaining,cost,memo,previous,contingencies){
  const out=[],attempts=[];
  for(const {law,relation:x,id}of requests){
    const end=law.end??law.missing[0];
    const stats={id,expanded:0,transitions:0,constraints:0,refusals:{},resumed:false};
    attempts.push(stats);
    let paths;
    if((law.once||law.contacts||x.access||x.redirects)&&previous?.length&&
      cost.assess(0,previous.length)&&validPath(x,previous,law,remaining)){
      // A checked continuation competes with the approach and other possible ends.
      paths=[previous];stats.resumed=true;
    }else if(law.once)paths=spanning(x,end,remaining,cost,stats);
    else if(law.contacts||x.access||x.redirects)paths=joint(x,end,law.contacts??[],remaining,cost,stats);
    else paths=approach(x,end,remaining,cost,memo,stats);
    if(contingencies?.bypass&&!law.once&&paths.length&&x.redirects?.some(t=>!t[2])){
      const effort=paths.reduce((n,legs)=>n+legs.length,0)*x.redirects.length;
      if(!cost.assess(0,effort))stats.cut='unmeasured-check';
      else if(paths.every(legs=>pendingLandings(x,legs).length)){
        const exclude=new Set(x.redirects.filter(t=>!t[2]).map(t=>t[0]));
        const keep=v=>!exclude.has(v);
        // Do not delete a suspect effect and pretend an ordinary arrival
        // there is guaranteed. Exclude its address throughout this trial.
        if(!cost.assess(0,size(x)+x.open.length))stats.cut='bypass-check';
        else{
          const secure={...x,open:x.open.filter(keep),links:x.links.map(a=>a.filter(keep))};
          const alternatives=secure.open.length?joint(secure,end,law.contacts??[],remaining,cost,stats):[];
          stats.bypass={avoided:[...exclude],found:alternatives.length};
          paths=paths.concat(alternatives);
        }
      }
    }
    stats.possible=paths.length;
    for(const legs of paths){
      if(!validPath(x,legs,law,remaining))throw Error('Invalid composition');
      out.push(legs);
    }
  }
  const unique=new Map(out.map(t=>[t.join(','),t]));
  return {paths:[...unique.values()],attempts};
}
