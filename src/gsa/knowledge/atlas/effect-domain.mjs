// A refusal at a new location is evidence against unconditional use.
// Recover a local domain only from the accepted and refused instances.
// No map of latent boundaries enters this calculation.
const identical=(p,q)=>p.every(([x,y],i)=>x===q[i][0]&&y===q[i][1]);
const value=(state,a)=>state[a.participant][a.axis]*a.sign;

export function application(rule,state){
  const condition=rule?.condition;
  if(!condition)return 'provisional';
  if(condition.kind==='instance')
    return condition.blocked.some(p=>identical(p,state))?'excluded':'provisional';
  // A threshold in [l,h] refuses values at or above that threshold.
  // An intermediate point still permits an experiment, not a promise.
  if(condition.limits.every(a=>value(state,a)>=a.range[1]))return 'excluded';
  if(condition.limits.every(a=>value(state,a)<a.range[0]))return 'inside';
  return 'unsettled';
}

export function restrictEffect(rule,state,change,q,settings,budget){
  const rejected=!change.some(([dx,dy])=>dx||dy);
  const d=rule.change??change;
  if(!settings.scopeEffect||!rule.change&&rejected||!rejected&&!identical(change,d)||rule.conflict)return;
  const samples=rule.domain??=[];
  if(samples.length>=32)return {status:'sample-limit'};
  samples.push({state,rejected:Number(rejected)});
  if(!samples.some(t=>t.rejected))return;
  if(settings.instanceOnly){
    const blocked=samples.filter(t=>t.rejected).map(t=>t.state);
    if(samples.some(t=>!t.rejected&&blocked.some(p=>identical(p,t.state))))
      return {status:'inconsistent-return'};
    return {status:'qualified',condition:{kind:'instance',blocked}};
  }
  const method=q.lookup('admissibleThreshold:i',['values:seq','labels:bits'],true);
  if(!method)return {status:'no-premise-calculation'};
  const labels=samples.map(t=>t.rejected),limits=[];
  for(const [participant,shift] of d.entries())for(const [axis,amount] of shift.entries()){
    if(!amount)continue;
    if(!budget.tests)return {status:'measurement-limit'};
    budget.tests--;
    const projection={participant,axis,sign:Math.sign(amount)};
    const values=samples.map(t=>value(t.state,projection));
    const result=q.ask(method.output,{
      [method.inputs[0]]:values,[method.inputs[1]]:labels
    },'disprove-unrestricted-motion');
    if(result.status==='budget')return {status:'branch-limit'};
    if(result.value)limits.push({...projection,range:result.value});
  }
  if(!limits.length)return {status:'no-separating-position'};
  return {status:'qualified',condition:{kind:'threshold',limits}};
}

// A similar control may be worth testing without inheriting an effect.
// Count each issued control once. A silence here describes the observed
// response, never an assertion that the action is intrinsically useless.
export function allocateInquiry(keys,options,ledger,budget){
  const families=[...new Set(options.map(t=>t.family))];
  if(families.length<2||!keys.some(k=>k.samples)||families.length>budget.tests)return;
  const method=ledger.lookup('posteriorMean:r',['confirmations:n','refutations:n','strength:r'],true);
  if(!method)return;
  const posterior=[];
  for(const family of families){
    const members=keys.filter(k=>k.family===family);
    const changed=members.filter(k=>k.change).length;
    const silent=members.filter(k=>k.rule==='silent').length;
    budget.tests--;
    const score=ledger.ask(method.output,{
      [method.inputs[0]]:changed,[method.inputs[1]]:silent,[method.inputs[2]]:1
    },'observed-control-yield').value;
    if(score==null)return;
    posterior.push({family,changed,silent,score});
  }
  const value=k=>posterior.find(t=>t.family===k.family).score;
  options.sort((a,b)=>value(b)-value(a));
  return posterior;
}
