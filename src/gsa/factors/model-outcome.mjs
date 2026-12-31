// The agent supplies a prospective consequence, never a request to run
// a particular method. Compare endpoints only on roles in that claim.
// Tied and rejected assumptions do not warrant a veto of another plan.
import {canTestRoute,forecastSupport} from './surface-advisor.mjs';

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
  if(!ready||assessment.status!=='supported'||!plan||context.busy||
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
  const now=obligations(scope.goal),then=obligations(previous.goal);
  return now.length>0&&now.length===then.length&&now.every((x,i)=>
    x.site===then[i].site&&x.i===then[i].i&&x.role===then[i].role);
}
export function canResume(plan,context,assessment){
  if(context.busy||!context.confirmed||assessment?.status!=='supported')return false;
  if(plan?.continued||plan?.receipt||plan?.access||plan?.trialInference?.terminal||
    plan?.inference?.terminal||plan?.ending||plan?.possibleEnd||plan?.agreement)return false;
  return true;
}
export function pledge(r){
  const a=r?.proof?.evidence?.scope;
  if(!a?.states?.length||!a.goal)return;
  return {goal:a.goal,projected:a.states[0],ops:r.proof.trajectory.ops};
}
