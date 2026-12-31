// A cut is a hypothesis about a future need. It ceases to be an
// obligation as soon as everyone can reach a distinct destination
// without traversing the cut, even if the access is closed again.
import {closed,wins,identify} from '../../factors/processes.mjs';
import {projection} from '../../factors/role-dynamics.mjs';
import {reach} from '../../factors/travel-space.mjs';
import {possiblePlan} from '../../factors/possible-plan.mjs';
import {reasoning} from './function-relations.mjs';
import {traceSupply,delegate} from './motion-supply.mjs';
import {scopeQuestion} from './reach-witness.mjs';
import {bankNeed} from './bank-need.mjs';
import {contrastScore,reviseOrdering,sampleLimit,sharedEffect} from './score-aliases.mjs';

const dirs=[1,2,3,4];
const distinct=xs=>[...new Set(xs)];
const free=(g,s,x)=>x>=0&&!g.wall[x]&&(!g.water[x]||s.bridges.includes(x));
export function partitions(g,s,cut,budget){
  const group=new Int16Array(g.count).fill(-1);
  const capacities=[];
  const usable=x=>free(g,s,x)&&!cut.has(x);
  for(let k=0;k<g.count;k++){
    if(group[k]!==-1||!usable(k))continue;
    let n=0;
    const id=capacities.length;
    const queue=[k];
    group[k]=id;
    for(const at of queue){
      if(budget.tests<1)return;
      budget.tests--;
      if(g.sites.includes(at))n++;
      for(const d of dirs){
        const x=g.step[d][at];
        if(usable(x)&&group[x]===-1){group[x]=id;queue.push(x)}
      }
    }
    capacities.push(n);
  }
  function dependence(s){
    const surplus=capacities.slice();
    let unmatched=0;
    for(const x of s.agents){
      const i=group[x];
      if(i<0||surplus[i]--<=0)unmatched++;
    }
    return unmatched;
  }
  return {group,capacities,dependence};
}

// Vary the support of the proposed gate without acting on the board.
// Keep only effects requiring all the indicated contacts. Mixed inputs
// and mechanisms requiring an empty place remain open questions.
function loads(s,plates,install){
  const next={...s};
  for(const k of ['agents','crates','mirrors','threats','covered'])
    if(s[k])next[k]=s[k].filter(x=>!plates.includes(x));
  next.crates=next.crates.concat(install);
  return next;
}
export function accessRequirements(m,budget,options={}){
  const {state:s,g}=m;
  if(!s.crates.length||g.count>1024||g.conditions.length>32||
     !g.sites.length||g.sites.length!==s.agents.length)return [];
  // Relax the remaining substrate for a dependency query only. The
  // projection below still requires an actual mechanism for every gap.
  const further=options.spanInquiry&&g.conditions.length&&g.water.some(Boolean);
  const present=further&&partitions(g,s,new Set(),budget);
  if(further&&!present)return [];
  const abstract=!!present&&present.dependence(s)>0;
  const geography=abstract?{...g,water:[]}:g;
  const tasks=[];
  for(const [i,c]of g.conditions.entries()){
    const {plates,linked}=c;
    if(!linked.length||!plates.length||plates.length>8||!linked.some(t=>!t.submerged))continue;
    if(budget.tests<plates.length+1)return [];
    budget.tests-=plates.length+1;
    const full=loads(s,plates,plates);
    const without=plates.map(x=>loads(s,plates,plates.filter(n=>n!==x)));
    const sites=linked.filter(t=>!t.submerged&&!closed(full,t)&&without.every(z=>closed(z,t))).map(t=>t.i);
    if(!sites.length)continue;
    const boundary=partitions(geography,s,new Set(sites),budget);
    if(!boundary)return [];
    const count=boundary.dependence(s);
    if(!count)continue;
    const carriers=plates.filter(x=>s.crates.includes(x));
    tasks.push({i,plates,sites,count,carriers,boundary,...(abstract&&{abstract:true})});
  }
  if(!tasks.length)return [];
  const open=(!abstract&&present)||partitions(geography,s,new Set(),budget);
  if(!open||open.dependence(s))return [];
  return tasks;
}

const occupied=(s,x)=>s.crates.includes(x)||s.covered?.includes(x);
function pending(s,tasks,options){
  return distinct(tasks.flatMap(t=>!options.permanent&&!t.boundary.dependence(s)?[]:
    t.plates.filter(x=>!occupied(s,x))));
}
const minimum=(xs,f,otherwise)=>{
  let best=otherwise;
  for(const x of xs)best=Math.min(best,f(x));
  return best;
};

// This score orders the frontier. It cannot certify either failure
// or success. The full transition has the last word. Recompute the
// remaining obligations even on a transition meant for another effect.
export function obligations(m,requirements,trace,options={}){
  const {g}=m;
  const dist=reach(g),far=g.w+g.h;
  const {sites}=trace.evidence;
  const fields=new Map(sites.map((x,i)=>[x,trace.fields[i]]));
  const installed=new Set(sites);
  function approach(s){
    const missing=pending(s,requirements,options);
    const distance=g.sites.reduce((n,x)=>n+minimum(s.agents,y=>dist(x,y),far),0);
    if(!missing.length)return 2*distance;
    let movement=0,near=far;
    for(const x of missing){
      const field=fields.get(x);
      let best=far,contact=far;
      for(const k of s.crates){
        if(installed.has(k)&&!missing.includes(k))continue;
        const still=options.plainSupply?dist(k,x):field?.get(k)??far;
        if(still>best)continue;
        const here=minimum(s.agents,i=>dist(i,k)+Number(i!==s.agents[s.turn]),far);
        if(still<best){best=still;contact=here}
        else contact=Math.min(contact,here);
      }
      movement+=best;
      near=Math.min(near,contact);
    }
    // An active debt remains more urgent than the direct approach to
    // the targets. Once paid, the same search continues over all roles.
    return 2*far*g.sites.length+3*(missing.length+movement)+near+distance/(1+far*g.sites.length);
  }
  return {pending:s=>pending(s,requirements,options),approach};
}

function attempt(m,live,needed,remaining,menu,avoid,budget,options,retry=false){
  const {g,state}=m;
  const limit=Math.min(12000,Math.floor(budget.search/2));
  // The first search reserves half for a correction. A correction may
  // use this reserve within the very same per-search and episode caps.
  const transitions=Math.min(90000,retry?budget.edges:Math.floor(budget.edges/2));
  if(!limit||!transitions||!budget.walks)return;
  const joint=needed.shared;
  const reserve=joint?Math.min(limit,Math.floor(transitions/2)):0;
  if(joint&&(!reserve||menu.filter(x=>x===joint.meter.control).length!==1))return;
  const moves=menu.filter(x=>x>=1&&x<=5);
  const actions=s=>menu.includes(6)?moves.concat(s.agents.flatMap((_,i)=>i===s.turn?[]:[-1-i])):moves;
  const shopping=needed.pending(state);
  const advance=s=>{
    if(wins(g,s))return true;
    if(!options.supplyStage||options.finishSupply&&shopping.length===1)return false;
    const rest=needed.pending(s);
    return rest.length<shopping.length&&rest.every(x=>shopping.includes(x));
  };
  const r=possiblePlan(state,live,{
    identify,goal:advance,actions,
    allow:(_,op,first)=>!first||!avoid?.has(op),
    depends:(s,op)=>dirs.includes(op)?s.turn:undefined,
    project:(s,d,law)=>{
      const base=projection(g,s,d,law??{});
      return joint?joint.test(s,d,law??{},base):base;
    },
    estimate:needed.approach
  },{limit:joint?reserve:limit,transitions:transitions-reserve,remaining,retainStates:true});
  if(joint){
    if(joint.meter.checks>reserve)throw Error('Unfunded alternate transition');
    r.meter.steps+=joint.meter.checks;
  }
  budget.walks--;
  budget.search-=r.meter.expanded;
  budget.edges-=r.meter.steps;
  return r;
}

export function supplyAccess(m,goal,remaining,menu,avoid,budget,q,options,record,inspected){
  if(goal.role!=='agents'||!budget.probes||!budget.walks||!budget.tests||!remaining)return;
  const {g,state:s}=m;
  function seek(live,needed,tasks,settings){
    const sample=[];
    let first=needed;
    const review=settings.reviewOrdering&&record.impasse?.expanded&&g.count<=1024;
    if(review&&!settings.fixedFeatures)first={...needed,approach:t=>{
      const score=needed.approach(t);
      if(sample.length<sampleLimit&&Number.isFinite(score))sample.push({state:t,score});
      return score;
    }};
    const tried=attempt(m,live,first,remaining,menu,avoid,budget,settings);
    const plan=submitted(m,needed,tried,tasks,record);
    if(plan||!review||!tried?.meter.cut||!budget.walks||!budget.search||!budget.edges||
      !budget.probes||remaining<2)return plan;
    const report=record.alias={};
    const contrast=settings.fixedFeatures?{affected:['installed','transfer','closed'],partition:false}:
      contrastScore(g,sample,menu,q,budget,report);
    if(settings.fixedFeatures)report.status='given';
    if(!contrast||settings.justMonitor)return;
    budget.probes--;
    const trace=report.trial={};
    const estimate=settings.keepScore?needed.approach:
      reviseOrdering(g,s,menu,remaining,contrast,settings,trace);
    const domain=settings.keepLaw?m.live.map((laws,i)=>{
      const chosen=m.candidates[i][record.impasse.laws?.[i]];
      return [laws.includes(chosen)?chosen:laws[0]];
    }):m.live;
    // Start at the actual state. A candidate from the lost distinction
    // is neither a sub-goal nor an instruction to execute that move.
    const shared=settings.commonEffect&&sharedEffect(g,contrast.affected,menu,trace);
    const target={pending:()=>[],approach:estimate,shared};
    const trial=attempt(m,domain,target,remaining,menu,avoid,budget,{...settings,supplyStage:false},true);
    if(!trial)return;
    trace.cost=trial.meter;
    trace.status=trial.status;
    if(!trial.path?.length)return;
    trace.conditions=trial.assumptions;
    trace.retained=trial.supported.map((row,i)=>row.map(law=>m.candidates[i].indexOf(law)));
    return {intent:'complete',path:trial.path,assumptions:trace.retained.map(laws=>laws[0]),
      foreseen:trial.projections,footprint:trial.projections.map(identify),
      uncertain:trial.status==='conditional',phases:{ordering:record}};
  }
  const inspect=record.impasse?.lookFor==='disconnected';
  if(inspect&&(!menu.includes(6)||m.live.some(row=>row.some(l=>l.area))||
    !s.agents.some((_,i)=>!inspected.has(i))))return;
  const precost=record.impasse?.lookFor==='consumption';
  const tasks=precost||record.impasse?.route?.substitute==='support'?[]:accessRequirements(m,budget,options);
  if(!tasks.length){
    if(inspect||!options.bridgeNeed)return;
    const bank=bankNeed(m,q,budget,options);
    if(!bank||precost&&(bank.need.profile!=='saturated'||bank.need.required<2))return;
    budget.probes--;
    record.bank=bank.need;
    return seek(m.live,bank,tasks,{...options,finishSupply:false,supplyStage:!options.fullBank});
  }
  const sites=distinct(tasks.flatMap(t=>t.plates));
  if(options.coupledSupply&&sites.length<2)return;
  record.cuts=tasks.map(({boundary,...r})=>r);
  const missing=pending(s,tasks,options);
  if(!missing.length){record.status='paid';return}
  if(options.reviseScope&&(inspect||!options.frontierScope)){
    const review=scopeQuestion(m,missing,inspected,menu,remaining,avoid,budget,q,
      ()=>partitions(g,s,new Set(),budget),options);
    if(review){
      record.question=review;
      record.status='test';
      return {intent:'contrast',path:[-1-review.who.index],uncertain:true,phases:{supply:record}};
    }
  }
  if(inspect){record.status='no-witness';return}
  if(sites.length>s.crates.length){record.status='short';return}
  if(sites.length>8){record.status='limited';return}
  const brain=reasoning(q,options);
  const eligible=k=>free(g,s,k)&&(!g.barrier[k]||!closed(s,g.barrier[k]));
  budget.probes--;
  // Ablation: keep the same obligations and forward planner, but use
  // walking distances instead of deriving a carrier for each effect.
  const trace=options.plainSupply?
    {status:'possible',evidence:{sites},fields:[],obligations:[]}:
    traceSupply(m,sites,eligible,()=>false,brain,budget,{...options,consult:q});
  if(!trace)return;
  record.supply=trace.evidence;
  record.status=trace.status;
  record.events=brain.events;
  if(trace.status!=='possible')return;
  const team=options.allocationFree?undefined:delegate(m,trace,brain,q,options);
  record.chain=trace.obligations;
  if(!team&&!options.allocationFree){record.status='open';return}
  const live=options.allocationFree?m.live:team.live;
  const prospects=obligations(m,tasks,trace,options);
  Object.assign(record,{assignment:team?.actors,abilities:team?.coverage,
    roles:live.map((row,i)=>row.map(u=>m.candidates[i].indexOf(u)))});
  return seek(live,prospects,tasks,tasks.some(t=>t.abstract)?{...options,finishSupply:false}:options);
}

function submitted(m,prospects,r,tasks,record){
  if(!r)return;
  const {g,state:s}=m;
  record.status=r.status;
  record.cost=r.meter;
  if(!r.path?.length)return;
  const laws=r.supported.map((row,i)=>m.candidates[i].indexOf(row[0]));
  const changes=[];
  let active=prospects.pending(s);
  for(const [i,state]of r.projections.entries()){
    const next=prospects.pending(state);
    if(next.length!==active.length||next.some(x=>!active.includes(x))){
      changes.push({after:i+1,active:next,passage:tasks.map(t=>t.boundary.dependence(state)),
        ...(record.bank&&{placed:state.bridges.filter(t=>!s.bridges.includes(t)),stock:state.crates.length})});
      active=next;
    }
  }
  record.changes=changes;
  const done=wins(g,r.projections.at(-1));
  return {intent:done?'complete':'stage',intermediate:!done,path:r.path,assumptions:laws,foreseen:r.projections,
    footprint:r.projections.map(identify),uncertain:r.status==='conditional',phases:{supply:record}};
}
