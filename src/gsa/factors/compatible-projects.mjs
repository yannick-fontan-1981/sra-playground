// Two projections are comparable only after reanchoring their live
// participants and obligations. A price is not evidence of that match.
// Nothing in this file receives episode identity or a future observation.
import {ceiling} from './course-sufficiency.mjs';
import {transition,wins} from './processes.mjs';
import {displace,winning} from './layers.mjs';
import {agrees} from './public-learner.mjs';

const valid=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isSafeInteger);
const label=p=>valid(p)?p.join(','):undefined;
const unique=values=>values.every(x=>x!=null)&&new Set(values).size===values.length;
function anchors(indices,place){
  if(!Array.isArray(indices)||indices.length>ceiling.branches)return;
  const keys=indices.map(i=>label(place(i)));
  if(unique(keys))return keys;
}
function equalSet(a,b){
  return !!a&&!!b&&a.length===b.length&&a.every(x=>b.includes(x));
}
function physical(study,trial){
  const {state,scene:g,path}=study;
  if(!g?.cells||!g.sites||!state?.agents||!trial.model||g.outcomes||
    !path?.length||!path.at(-1).edge?.state||!wins(g,path.at(-1).edge.state))return;
  const place=i=>g.cells[i]?.source;
  const claims=anchors(g.sites,place);
  if(!claims?.length||claims.length!==state.agents.length)return;
  // Reflections can revise flags on a graph. The comparison may not
  // install those flags in the other reasoner's environment.
  const graph={...g};
  return {origin:state,agents:s=>s.agents,place,claims,
    advance(s,op){
      const watch={};
      const v=transition(graph,s,op,trial.model,watch);
      if(!watch.risk)return v;
    },
    done:s=>wins(graph,s)};
}
function keyed(study){
  const {g,state}=study;
  if(!g?.m?.cells||!g.roles||!state?.p||!g.docks||!g.bays)return;
  const place=i=>{
    const cell=g.m.cells[i],d=g.m.stride>>1;
    if(cell)return [cell.x+d,cell.y+d];
  };
  const assign=(nodes,symbol,slot)=>nodes.map(t=>{
    const roles=g.roles.flatMap((r,i)=>r[symbol]===t[slot]?[i]:[]);
    if(roles.length!==1)return;
    const anchor=label(place(state.p[roles[0]])),site=label(place(t.i));
    if(anchor&&site)return [slot,anchor,site].join('/');
  });
  const claims=assign(g.docks,'a','dock').concat(assign(g.bays,'b','bay'));
  if(!claims.length||claims.length>ceiling.branches||!unique(claims))return;
  return {origin:state,agents:s=>s.p,place,claims,keyed:true,
    advance(s,op){return displace(g,s,op<0?{d:6,j:-1-op}:op)},
    done:s=>winning(g,s)};
}

function requested(goal,roles,place,isKeyed){
  if(!goal)return;
  if(!isKeyed){
    if(goal.role!=='agents')return;
    return anchors(goal.sites,place);
  }
  if(!Array.isArray(goal.destinations)||!Array.isArray(goal.sockets))return;
  const claims=[];
  function add(i,site,kind){
    const spot=label(place(site));
    if(!roles[i]||!spot)return false;
    claims.push([kind,roles[i],spot].join('/'));
    return claims.length<=ceiling.branches;
  }
  if(!goal.cargoOnly)for(const [i,site]of goal.destinations.entries())
    if(site!=null&&!add(i,site,'dock'))return;
  if(!goal.agentOnly)for(const [i,sites]of goal.sockets.entries()){
    if(!Array.isArray(sites))return;
    for(const site of sites)if(!add(i,site,'bay'))return;
  }
  if(claims.length&&unique(claims))return claims;
}

export function alignProjects(peer,trajectory,evidence){
  if(!peer||!evidence?.prior||!trajectory?.agents||!trajectory?.centers)return;
  const place=i=>trajectory.centers[i],before=evidence.prior;
  const source=anchors(trajectory.agents,place),base=peer.agents(peer.origin);
  const target=anchors(base,peer.place);
  if(!source?.length||!equalSet(source,target)||!equalSet(source,anchors(before.agents,place)))return;
  const map=source.map(p=>target.indexOf(p));
  if(!before.agents.every((i,j)=>trajectory.agents[j]===i)||
    before.turn!==trajectory.turn||map[trajectory.turn]!==peer.origin.turn)return;
  const claims=requested(evidence.scope?.goal,source,place,peer.keyed);
  return {map,same:equalSet(claims,peer.claims),claims,other:peer.claims};
}

// Run a translated suffix through the assumptions that produced the
// incumbent plan. Preserve real selection addresses, not just identities.
// For a single fixed set of laws each step has at most one successor.
export function replayProjection(peer,map,proof,menu,allowance){
  const {ops,centers}=proof.trajectory;
  const {scope,prior}=proof.evidence;
  const stop=(status,cost)=>({status,cost});
  if(!Array.isArray(ops)||!ops.length||ops.length!==scope?.states?.length||
    ops.length!==proof.project?.length)return stop('unbound',0);
  if(ops.length>ceiling.commands||allowance<ops.length)return stop('limited',0);
  let state=peer.origin;
  if(peer.done(state))return stop('prior completion',0);
  for(const [j,d]of ops.entries()){
    if(!Number.isSafeInteger(d)||!d||d>5)return stop('domain',j);
    let op=d;
    if(d<0){
      const old=-1-d,next=map[old];
      if(next==null)return stop('missing participant',j);
      if(!menu.includes(6)){
        if(!peer.keyed||!menu.includes(5)||map.length!==2||next===state.turn)
          return stop('selection unavailable',j);
        op=5;
      }else{
        const before=j?scope.states[j-1]:prior;
        const target=label(centers[before.agents[old]]);
        if(!target||label(peer.place(peer.agents(state)[next]))!==target)
          return stop('selection moved',j);
        op=-1-next;
      }
    }else if(!menu.includes(d))return stop('control unavailable',j);
    const successor=peer.advance(state,op);
    if(!successor)return stop('blocked',j+1);
    state=successor;
    const expected=scope.states[j],people=peer.agents(state);
    if(map[expected.turn]!==state.turn||map.some((i,k)=>{
      const at=label(centers[expected.agents[k]]);
      return !at||at!==label(peer.place(people[i]));
    }))return stop('different motion',j+1);
    if(peer.done(state))return stop(j+1===ops.length?'concordant':'earlier arrival',j+1);
  }
  return stop('different endpoint',ops.length);
}

// Prices come from existing complete projects. No replay duration,
// score, private goal of the environment or budget replenishment enters.
export function compareObligations(plan,candidate,context,rules={}){
  const {incumbent,assessment,verified,retained,menu,remaining,allowance}=context;
  if(!plan?.trialInference||!plan?.study?.path?.length||!candidate?.command||
    !incumbent||agrees(incumbent,candidate.command)||context.busy||plan.continued||
    plan.trialInference.terminal||plan.inference?.terminal||plan.access||plan.receipt||
    plan.ending||plan.possibleEnd||plan.agreement||plan.experiment||plan.transactionProof||
    assessment?.status!=='supported')return;
  const price=plan.inference?.remaining;
  const proof=candidate.proof,duration=proof?.project?.length;
  if(!Number.isSafeInteger(price)||price!==plan.study.path.length||price>remaining||
    !Number.isSafeInteger(duration)||duration<1||duration>=price||duration>remaining||
    !proof.trajectory||!proof.evidence?.scope?.states)return;
  const confirmed=!!(verified&&retained);
  const report={price,duration,confirmed,cost:0,prefer:false};
  const decline=reason=>({...report,status:reason});
  if(rules.requirePrefix&&!confirmed)return decline('untried prefix');
  if(rules.requireConsensus&&assessment.assumptions!==assessment.consistent)
    return decline('uncertain effect');
  const t=plan.trialInference;
  if(!agrees(incumbent,t.command))return decline('transformed control');
  const peer=physical(plan.study,t)??keyed(plan.study);
  if(!peer)return decline('unknown obligations');
  const alignment=alignProjects(peer,proof.trajectory,proof.evidence);
  if(!alignment)return decline('different anchor');
  report.pairs=alignment.map;
  report.claims=alignment.claims;
  report.other=alignment.other;
  if(!alignment.same)return decline('different obligations');
  if(rules.matchOnly)return {...report,status:'matched',prefer:true};
  const test=replayProjection(peer,alignment.map,proof,menu,allowance);
  return {...report,...test,prefer:test.status==='concordant'};
}
