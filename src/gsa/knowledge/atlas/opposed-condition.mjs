// A failure in the presence of a supposed enabler only tests sufficiency.
// Check whether its necessity is still untested. A contrast may be taken
// from a first move for which all funded scenarios retain a continuation.
import {permits} from './condition-induction.mjs';
import {featuresAt,distanceTo} from './quantity-links.mjs';

// A case number is not a law. Multiple ends can be attached to one law,
// and a particular action can preserve only some of their routes.
// Join on the very same physical law AND the very same end. What this
// certifies is progress under the alternate outcome and a funded plan
// under the original forecast. It does not prove the alternate suffix.
export function witnessedProgress(scene,goals,contrast,proposal,index){
  const gains=[];
  const byModel=new Map(contrast.map(t=>[t.model,t]));
  for(const k of proposal.possible){
    const {model,goal,routes}=proposal.cases[k];
    const b=byModel.get(model),steps=routes[index]?.steps;
    if(!b||!steps?.length)continue;
    const g=goals[goal],before=distanceTo(g,scene.reading.values);
    const after=distanceTo(g,b.pass.slice(0,scene.points.length));
    if(after<before)gains.push({case:k,model,goal,before,after,length:steps.length});
  }
  return gains;
}

export function reverseOpportunity(context,proposal){
  const {relation,scene,models,options,study,goals,remaining}=context;
  if(!relation||study||remaining<2||proposal.lack||proposal.spending||
    !proposal.possible?.length||proposal.relaxation||proposal.challenge)return proposal;
  const {choices,possible}=proposal;
  const initial=choices.find(c=>c.act===proposal.act);
  if(!initial||initial.immediate)return proposal;
  // Do not treat an unknown background as a negative. Look only at models
  // in which a failed test was measurable. Another model may explain the
  // same history without any measured failure.
  const pending=models.filter(t=>t.scope?.needs&&!t.scope.enough&&
    t.scope.known?.length&&t.scope.known.every(x=>!x.effect));
  if(!pending.length||models.some(t=>t.scope?.known.some(r=>r.effect)))return proposal;
  const ids=new Set(pending.map(t=>t.id));
  const risks=[];
  for(const c of choices){
    if(c.act<0||c.repeated||c.loss.length||c.unknown.length||c.viable!==possible.length)continue;
    if(permits(relation,featuresAt(scene,scene.reading,c.act,options.ignoreFree))!==false)continue;
    const contrast=c.branches.filter(t=>ids.has(t.model)&&t.allowed===false&&t.pass.some((x,i)=>x!==t.idle[i]));
    if(!contrast.length)continue;
    // Require a possibility of progress even if the premise turns out
    // to be wrong. This extra scrutiny uses the two forecasts already paid.
    const advances=contrast.filter(t=>goals.some(g=>
      distanceTo(g,t.pass.slice(0,scene.points.length))<distanceTo(g,scene.reading.values)));
    if(!advances.length)continue;
    const joint=options.joint&&witnessedProgress(scene,goals,contrast,proposal,choices.indexOf(c));
    if(options.joint&&!joint.length)continue;
    const changes=new Set(contrast.map(t=>t.pass.join(',')));
    risks.push({act:c.act,models:contrast.map(t=>t.model),advances:advances.map(t=>t.model),
      ...(joint&&{joint}),readings:changes.size,retained:c.viable});
  }
  if(!risks.length)return proposal;
  risks.sort((a,b)=>b.advances.length-a.advances.length||b.readings-a.readings||
    b.models.length-a.models.length);
  return {...proposal,act:risks[0].act,contrast:{prior:proposal.act,scope:pending.map(t=>t.id),
    alternatives:risks,mode:'presence-unconfirmed'}};
}
