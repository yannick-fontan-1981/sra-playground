// The agent supplies a prospective consequence, never a request to run
// a particular method. Compare endpoints only on roles in that claim.
// Tied and rejected assumptions do not warrant a veto of another plan.
import {destinationSupport} from './contact-advisor.mjs';
import {canTestRoute,forecastSupport,uncommitted} from './surface-advisor.mjs';

function obligations(goal){
  if(goal?.sites?.length&&['agents','mirrors','crates'].includes(goal.role))
    return goal.sites.map(site=>({role:goal.role,site}));
  if(!Array.isArray(goal?.destinations)||!Array.isArray(goal.sockets))return [];
  const assigned=goal.cargoOnly?[]:goal.destinations.flatMap((site,i)=>
    site==null?[]:[{role:'agents',i,site}]);
  const carried=goal.agentOnly?[]:goal.sockets.flatMap((sites,i)=>sites.map(site=>({role:'boxes',i,site})));
  return assigned.concat(carried);
}
function trueAt(state,{role,i,site}){
  const items=state?.[role];
  if(!Array.isArray(items)||!Number.isSafeInteger(site)||site<0)return;
  if(i==null)return items.includes(site);
  const xs=items[i];
  if(Array.isArray(xs))return xs.includes(site);
  if(Number.isSafeInteger(xs))return xs===site;
}
function coincide(a,b){
  if(!a||!b||a.turn!==b.turn)return false;
  // These are plain public projections with the same representation.
  for(const key of ['agents','boxes','crates','mirrors','bridges']){
    const x=a[key],y=b[key];
    if(!x&&!y)continue;
    if(!Array.isArray(x)||!Array.isArray(y)||x.length!==y.length)return false;
    if(!x.every((v,i)=>Array.isArray(v)?Array.isArray(y[i])&&v.length===y[i].length&&
        v.every((site,k)=>site===y[i][k]):v===y[i]))return false;
  }
  return true;
}
// A beginning must be admissible under a still live projection. That
// is weaker than a guaranteed effect. A non-terminal receipt will have
// to validate or contradict this interpretation after every move.
export function assessOutcome(r,complete){
  if(!r||!complete)return {status:'incomplete'};
  const {scope,prior,alternatives,op}=r.proof.evidence;
  const {goal,states}=scope;
  if(scope.intent!=='complete'||!states.length||op!==r.proof.trajectory.ops[0])
    return {status:'unbound'};
  const claims=obligations(goal);
  if(!claims.length||claims.length>32||!alternatives?.length||alternatives.length>32)
    return {status:'unbound'};
  const missing=[];
  for(const t of claims){
    const value=trueAt(prior,t);
    if(value==null||!trueAt(states.at(-1),t))return {status:'unproved'};
    if(!value)missing.push(t);
  }
  if(!missing.length)return {status:'already present'};
  const live=alternatives.filter(a=>a.live);
  const unopposed=live.filter(x=>coincide(x.positions,states[0]));
  if(!unopposed.length||coincide(prior,states[0]))return {status:'unconfirmed start'};
  return {status:'supported',missing,claims:claims.length,
    assumptions:live.length,consistent:unopposed.length};
}
// Evidence of a possible delivery is separate from an intent to
// deliver. In particular an explicit nonpositive vote is not a reason
// to abandon an observed prefix of a feasible project.
export function renewal(plan,context,options){
  const result={plan};
  if(!plan?.delivery||!options.renewModel||!context.verified)return result;
  const advice=forecastSupport(plan.delivery,true,options.testModel);
  result.advice=advice;
  if(!advice.protect)result.plan={...plan,delivery:undefined};
  return result;
}
export function openingFor(plan,context,ready,assessment){
  if(!ready||!['supported','testable'].includes(assessment?.status)||!plan||context.busy||
    !['responseTo','response'].includes(plan.relation))return false;
  if(!canTestRoute(plan,false,false)||plan?.classification||plan.possibleEnd||plan.agreement||
    plan.route?.length>1)return false;
  return true;
}

// An accepted complete plan is a commitment only while its purpose,
// remaining commands and physical prefix still agree. An unrelated
// local forecast may remain correct without achieving that purpose.
export function continuationOf(previous,r){
  const p=r?.proof,ops=p?.trajectory?.ops;
  const scope=p?.evidence?.scope;
  if(!previous||!p.continuing||!ops?.length||!scope||!scope.goal)return false;
  if(previous.ops.length!==ops.length+1||!ops.every((v,i)=>v===previous.ops[i+1]))return false;
  if(!coincide(previous.projected,p.evidence.prior))return false;
  return samePurpose(scope.goal,previous.goal);
}
export function canResume(plan,context,assessment){
  if(context.busy||!context.confirmed||!['supported','testable'].includes(assessment?.status))return false;
  if(plan?.continued||plan?.receipt||plan?.access||plan?.trialInference?.terminal||
    plan?.inference?.terminal||plan?.ending||plan?.possibleEnd)return false;
  if(!plan?.agreement)return true;
  // A match of shapes suggests a destination. The host predicts credit
  // from it only at the final step (see Agent). Defer an earlier approach
  // only to a completion already under way with a verified physical prefix.
  // A new experiment, a finding or an unknown distance has no such right.
  return !!(context.compareClaims&&context.continued&&assessment.status==='supported'&&
    Array.isArray(plan.route)&&plan.route.length>1);
}
// A different proposer may have supplied the actual command. Credit its
// evidence only for a prediction made before the command and a narrowing
// that keeps exactly the projected outcome. No authority travels with it.
// continuationOf still checks the observed state, purpose and exact suffix.
export function peerForecast(assessment,complete,same,sponsored,any=false){
  if(!complete||!same||sponsored||assessment?.status!=='supported')return;
  const {consistent,assumptions}=assessment;
  if(!Number.isSafeInteger(consistent)||!Number.isSafeInteger(assumptions)||
     consistent<1||consistent>assumptions||assumptions>32)return;
  if(!any&&consistent===assumptions)return;
  return {predicted:consistent,possible:assumptions,any:!!any};
}

export function peerReceipt(forecast,reply,credit){
  if(!forecast||credit||!reply?.aligned||!reply.continued||!reply.explained||reply.scope||
    reply.status==='reopened'||reply.status==='missing')return false;
  return forecast.any||reply.status==='narrowed'&&reply.prior===forecast.possible&&
    reply.left===forecast.predicted&&reply.left>0&&reply.left<reply.prior;
}

export function pledge(r){
  const a=r?.proof?.evidence?.scope;
  if(!a?.states?.length||!a.goal)return;
  return {goal:a.goal,projected:a.states[0],ops:r.proof.trajectory.ops};
}

// A sensor can deserve a project of its own. A change of state is
// testable only if it concerns a currently unanswered relation and is
// predicted before the first move. It does not count as a victory.
export function inquiryWarrant(r,left){
  const {project:p,evidence:e,trajectory:path,open}=r?.proof??{};
  const a=e?.scope;
  if(p?.intent!=='expose'||a?.intent!==p.intent||!a.readout?.length||
    !a.goal?.missing?.length||!a.states?.length||p.length>=left||
    a.states.length!==p.length||a.horizon!==p.length||!path?.ops?.length||
    p.length!==path.ops.length||e.op!==path.ops[0])return;
  const live=e.alternatives.filter(x=>x.live);
  if(!live.some(x=>coincide(x.positions,a.states[0]))||coincide(e.prior,a.states[0]))return;
  const checks=a.readout.filter(x=>typeof x.to==='boolean'&&typeof x.from==='boolean'&&
    x.from!==x.to&&x.sites?.length&&p.conditions?.includes(x.index)&&
    open?.some(y=>y.i===x.index&&y.from===x.from&&x.sites.length===y.sites.length&&
      y.sites.every(v=>x.sites.includes(v))));
  if(!checks.length)return;
  const obstruction=a.obstruction?.filter(t=>a.goal.missing.includes(t.target)&&
    checks.some(c=>c.index===t.subject));
  return {status:'testable',checks,missing:a.goal.missing,
    ...(obstruction?.length&&{obstruction}),
    support:p.support,requirements:p.assumptions?.length??0};
}
export function samePurpose(a,b){
  if(!a||!b)return false;
  const now=obligations(a),then=obligations(b);
  return now.length>0&&now.length===then.length&&now.every((x,i)=>
    x.site===then[i].site&&x.i===then[i].i&&x.role===then[i].role);
}

export function tentative(plan,context){
  if(!plan||context.busy||plan.route?.length!==1||
    !destinationSupport(plan).tentative||plan.receipt||plan.possibleEnd||plan.agreement)return false;
  return uncommitted(plan,context.busy);
}

// The next project may continue the same question after an informative
// surprise. The evidence expires at the next decision. A new purpose
// cannot inherit authority from an unrelated measurement.
export function carryFinding(proposal,receipt){
  if(!receipt?.aligned||receipt.scope||receipt.status==='credit')return;
  const scope=proposal?.proof?.evidence?.scope;
  if(!scope?.goal)return;
  const measured=scope.readout?.filter(q=>receipt.changed?.includes(q.index));
  let basis;
  if(measured?.length)basis='anticipated change';
  else if(receipt.revision)basis='premise replaced';
  else if(receipt.explained&&receipt.left>0&&receipt.left<receipt.prior)basis='fewer alternatives';
  if(basis)return {goal:scope.goal,basis};
}
