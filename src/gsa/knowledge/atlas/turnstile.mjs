// A possible carrier is not a plan. Bind roles using the current
// hypotheses. Even a complete symbolic order has to survive a joint
// physical simulation and be re-examined after each observation.
import {firstGoal} from '../../factors/search.mjs';
import {projection} from '../../factors/role-dynamics.mjs';
import {identify,wins} from '../../factors/processes.mjs';
import {composeObligations} from './causal-order.mjs';
import {requirements,distance,opposing} from './access-relations.mjs';

// Preserve the narrow C2 diagnostic for unindexed observations. It is
// never used to decide whether to invoke the compositional planner.
export function passage(g){
  const hits=[];
  for(const pair of opposing(g)){
    const c=g.conditions[pair.link],target=g.step[pair.dir][pair.second];
    if(c.plates.length===1&&g.sites.includes(target)&&!c.linked.find(t=>t.i===pair.first).reversed)
      hits.push({...pair,site:c.plates[0],target});
  }
  if(hits.length===1)return hits[0];
}

const gap=(g,x,y)=>Math.max(Math.abs(x%g.w-y%g.w),Math.abs(Math.floor(x/g.w)-Math.floor(y/g.w)));
const steps=(g,x)=>g.step.slice(1).map(v=>v[x]).filter(i=>i>=0&&!g.water[i]&&!g.wall[i]);
function allocation(m,relation,settings){
  const {state:s,g,live}=m;
  const {gate,traps,restoreFor}=relation;
  if(!s.crates.length||live.some(r=>!r.length))return;
  const free=s.agents.flatMap((x,i)=>g.sites.includes(x)?[]:[i]);
  const laws=live.map(row=>row[0]);
  const carriers=free.flatMap(i=>live[i].flatMap(law=>{
    if(!law.translation||law.ignore==='crates')return [];
    // Prefer a measured effect and a reach that can cover a remote input.
    const reach=law.area||1;
    const approach=Math.min(...s.crates.map(t=>Math.max(0,gap(g,s.agents[i],t)-reach)));
    return [{i,law,score:approach+Number(live[i].length!==1)*g.count}];
  })).sort((a,b)=>a.score-b.score);
  if(!carriers.length)return;
  const {i:operator,law}=carriers[0];
  laws[operator]=law;
  const participants=free.filter(i=>i!==operator);
  participants.sort((a,b)=>distance(g,s.agents[a],gate.first)-distance(g,s.agents[b],gate.first));
  const [first,...others]=participants;
  if(first==null)return;
  const adhesive=!!law.area&&restoreFor.length>0;
  const helper=adhesive&&!settings.noExchange?
    others.find(i=>live[i].some(t=>t.permute&&!t.range)):undefined;
  if(helper!=null)laws[helper]=live[helper].find(t=>t.permute&&!t.range);
  const active=s.crates.includes(gate.site);
  const pinned=active&&adhesive&&gap(g,s.agents[operator],gate.site)<=law.area;
  const borrowed=s.crates.length===1&&traps.some(t=>t.sites.includes(s.crates[0]));
  return {operator,first,others,helper,laws,active,pinned,adhesive,borrowed};
}

// Construct add/delete effects from this scene's polarities, destination
// entrances and participants. No list of actions or tasks is an input.
export function ordering(q,relation,roles){
  const {gate,traps,restoreFor}=relation;
  const {active,pinned,adhesive,helper,borrowed}=roles;
  const enter=gate.enterLoaded?'loaded':'unloaded';
  const exit=gate.enterLoaded?'unloaded':'loaded';
  const initial=['clear',traps.length?'exitOpen':'outside',active?'loaded':'unloaded',
    pinned?'pinned':'free'];
  function change(to){
    const set=to==='loaded';
    const pin=set&&adhesive;
    const takes=[set?'unloaded':'loaded',pin?'free':'pinned'];
    if(borrowed)takes.push('exitOpen');
    return {gives:[to,pin?'pinned':'free'],takes};
  }
  const operators=[];
  function effect(name,needs,gives,takes=[]){operators.push({name,needs,gives,takes})}
  effect('enter',[enter,'outside'],['atEntrance']);
  effect('deliver',['landed',...restoreFor.length?['loaded','free']:[]],['occupied']);
  effect('leave',['atExit'],['landed','clear'],['atExit']);
  for(const next of ['loaded','unloaded']){
    const {gives,takes}=change(next);
    effect(next==='loaded'?'press':'release',['clear',takes[0]],gives,takes);
  }
  const changed=change(exit);
  effect('transfer',[enter,'atEntrance'],['atExit',...changed.gives],
    ['atEntrance','clear',...changed.takes]);
  if(adhesive)effect(helper!=null?'separate':'withdraw',['pinned','loaded'],['free'],['pinned']);
  if(traps.length)effect('escape',['exitOpen'],['outside']);
  return composeObligations(q,initial,operators,['occupied'],{acceptUnreviewed:true});
}

export function terms(m,goals,open,q,settings){
  if(goals?.role!=='agents'||!goals.missing?.length||!m.g.sites.length)return;
  const relation=requirements(m,goals.missing,q);
  if(!relation)return;
  const closed=relation.traps.filter(t=>!t.access);
  if(closed.length){
    const inspect=open.filter(t=>closed.some(a=>a.condition===t.i));
    return {...relation,inspect};
  }
  const roles=allocation(m,relation,settings);
  if(!roles)return;
  const outline=ordering(q,relation,roles);
  if(!outline)return;
  return {...relation,...roles,outline};
}

function tasks(m,proposal,settings){
  const {g,state:s}=m;
  const {gate,traps,laws,operator,first,others,helper,outline}=proposal;
  const radius=laws[operator].area||1;
  const plan=[];
  function walk(i,where,kind){
    plan.push(state=>{
      const x=typeof where==='function'?where(state):where;
      return {i,x,kind,done:t=>x==null||t.agents[i]===x,rank:t=>distance(g,t.agents[i],x)*2};
    });
  }
  function control(goal,kind){
    plan.push(()=>({i:operator,kind,done:goal,rank:t=>Math.min(g.count*4,...t.crates.map(u=>
      3*distance(g,u,gate.site)+2*Math.max(0,gap(g,t.agents[operator],u)-radius)))}));
  }
  const on=t=>t.crates.includes(gate.site);
  for(const {name,restore}of outline.schedule){
    switch(name){
      case 'escape':for(const t of traps)walk(t.role,t.beyond,name);break;
      case 'press':control(on,name);break;
      case 'release':control(t=>!on(t),name);break;
      case 'enter':walk(first,gate.first,name);break;
      case 'transfer':{
        const preserve=!settings.noRecovery&&restore.includes('loaded');
        control(t=>t.agents[first]===gate.second&&on(t)!==gate.enterLoaded&&
          (!preserve||t.crates.length>=s.crates.length&&t.crates.some(v=>steps(g,gate.site).includes(v))),name);
        break;
      }
      case 'leave':walk(first,gate.target,name);break;
      case 'separate':case 'withdraw':
        plan.push(()=>({i:helper??operator,kind:name,
          done:r=>gap(g,r.agents[operator],gate.site)>radius&&on(r)&&r.agents.includes(gate.target),
          rank:()=>0}));
        break;
      case 'deliver':
        for(const role of [operator,...others])walk(role,t=>g.sites.includes(t.agents[role])?
          t.agents[role]:g.sites.filter(x=>!t.agents.includes(x))
            .sort((x,y)=>distance(g,t.agents[role],x)-distance(g,t.agents[role],y))[0],name);
        break;
      default:throw Error('Unbound stage');
    }
  }
  return plan;
}

// One joint search. Alternatives at earlier stages remain available on
// the same frontier, so a later failure can change a previous binding.
export function phased(m,menu,remaining,budget,proposal,settings,avoid){
  if(!proposal?.outline||budget.walks<=0||budget.search<=0||budget.edges<4||
    !menu.includes(6)||remaining<1)return;
  const {g,state}=m,{laws}=proposal,plan=tasks(m,proposal,settings);
  const limit=Math.min(12000,budget.search,Math.floor(budget.edges/4));
  const before=budget.edges;
  const expand=(s,k,task)=>{
    if(wins(g,s))return {s,k:plan.length};
    while(k<plan.length){
      task??=plan[k](s);
      if(!task.done(s))return {s,k,task};
      task=undefined;
      k++;
    }
  };
  const root=expand(state,0);
  if(!root?.task)return;
  budget.walks--;
  const stage=Array(plan.length).fill(0);
  function* actions({s,k,task}){
    stage[k]++;
    const directions=s.turn===task.i?[1,2,3,4]:[-1-task.i];
    for(const d of directions){
      if(!menu.includes(d<0?6:d)||k===root.k&&s===state&&avoid?.has(d))continue;
      yield {command:d,project(){
        budget.edges--;
        const r=projection(g,s,d,laws[s.turn]);
        if(r.risk||r.state===s)return;
        const next=expand(r.state,k,task);
        if(next)return {state:next,kind:task.kind};
      }};
    }
  }
  const result=firstGoal(v=>wins(g,v.s)).search(root,actions,{
    identify:v=>String.fromCharCode(v.k,v.task?.i??-1,v.task?.x??-1)+identify(v.s),
    remaining,limit,
    estimate:v=>v.task?(plan.length-v.k)*(remaining+g.count)+v.task.rank(v.s):0
  });
  budget.search-=result.expanded;
  const path=result.paths[0]?.path;
  if(!path?.length)return;
  const states=path.map(x=>x.edge.state.s);
  if(!wins(g,states.at(-1)))return;
  return {
    path:path.map(x=>x.command),
    phases:{
      gate:proposal.gate,traps:proposal.traps,restoreFor:proposal.restoreFor,
      isolated:proposal.isolated,alternatives:proposal.alternatives,
      operator:proposal.operator,first:proposal.first,helper:proposal.helper,
      outline:proposal.outline,expanded:stage,
      work:{expanded:result.expanded,edges:before-budget.edges},
      timeline:path.flatMap((x,i)=>!i||path[i-1].edge.kind!==x.edge.kind?[{i,kind:x.edge.kind}]:[])
    },
    assumptions:laws.map((law,i)=>m.candidates[i].indexOf(law)),
    intent:'complete',footprint:states.map(identify),
    ...(settings.exportEvidence||settings.exportAccess)&&{foreseen:states}
  };
}
