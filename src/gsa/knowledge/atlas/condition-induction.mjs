// Learn a *condition of use* independently of what a successful action
// does. Observations are compared with paired, pre-action projections.
// Neither the budget, the episode, its commands nor the local law survives
// in the portable hypothesis.
export const features=Object.freeze(['compact','elongated','nearest','own','elsewhere']);
const bit=x=>x===0||x===1;
const observed=x=>Number.isSafeInteger(x)&&x>=0;
const same=(x,y)=>x.length===y.length&&x.every((n,i)=>n===y[i]);
function call(q,term,values,why){
  const input=Object.fromEntries(Object.entries(values).map(([k,v])=>[term+'#'+k,v]));
  return q.ask(term,input,why).value;
}

// A background change can occur without a successful contact. Conversely
// an attempted operation at saturation may have no detectable effect.
// In either case the complement is the counterfactual, not an empty image.
export function discriminate(pairs,reading,q){
  if(!Array.isArray(reading)||!reading.length||!reading.every(observed)||
    !pairs.length||pairs.length>128||pairs.some(({pass,idle})=>
      [pass,idle].some(a=>!Array.isArray(a)||a.length!==reading.length||!a.every(observed))))
    throw Error('Incomplete paired observation');
  const predictions=pairs.flatMap(({pass,idle})=>[pass,idle]);
  const answer=q?q.ask('evidence.counterexample',{'evidence.forecasts':predictions,
    'evidence.return':reading,'evidence.measured':reading.map((_,i)=>i)},
    'separate-action-from-background').value:
    predictions.map(p=>p.findIndex((n,j)=>n!==reading[j]));
  if(!answer)return;
  return pairs.map((_,i)=>{
    const yes=answer[2*i]<0,no=answer[2*i+1]<0;
    return yes&&no?'unmeasured':yes?'pass':no?'idle':'refuted';
  });
}

// Evidence may become interpretable later when a prediction eliminates
// an alternative explanation. Keep the original contrast for every turn.
export function reclassify(turns,live){
  return turns.map(({outcomes,inputs,at})=>{
    const classes=new Set(live.map(k=>outcomes[k]));
    const result=classes.size===1?[...classes][0]:null;
    return {at,inputs,label:result==='pass'?1:result==='idle'?0:null};
  });
}

function bounds(values,labels){
  let low=-Infinity,high=Infinity;
  for(let i=0;i<values.length;i++)
    if(labels[i])high=Math.min(high,values[i]);
    else low=Math.max(low,values[i]+1);
  if(Number.isFinite(low)&&Number.isFinite(high)&&low<=high)return [low,high];
}

// A missing value cannot help a narrower feature win. Do not interpret
// the removal of an inference method as evidence against its candidates.
export function inferCondition(samples,q){
  const rows=samples.filter(t=>bit(t.label));
  const count=rows.length,positive=rows.filter(t=>t.label).length;
  const counts={positive,negative:count-positive,unmeasured:samples.length-count};
  if(count>4096||!positive||positive===count)return {reason:'no-contrast',counts};
  if(rows.some(t=>features.some(k=>!observed(t.inputs?.[k]))))
    return {reason:'incomplete-context',counts};
  const candidates=[],labels=rows.map(t=>t.label);
  for(const feature of features)for(const sign of [1,-1]){
    const values=rows.map(t=>sign*t.inputs[feature]);
    const interval=q?call(q,'reasoning.induction.threshold',{values,labels},
      'condition-of-a-measurable-effect'):bounds(values,labels);
    if(q&&q.records.at(-1).status!=='inapplicable'&&!interval)return {reason:'unavailable',counts};
    if(interval)candidates.push({feature,sign,interval});
  }
  if(!candidates.length)return {reason:'counterexample',counts,candidates};
  if(candidates.length>1)return {reason:'more-than-one-role',counts,candidates};
  const [{feature,sign,interval:[limit,high]}]=candidates;
  if(limit!==high)return {reason:'missing-boundary',counts,candidates};
  return {reason:'isolated',counts,candidates,relation:{feature,sign,limit}};
}

export function permits(relation,inputs){
  if(!relation||!observed(inputs?.[relation.feature]))return;
  return relation.sign*inputs[relation.feature]>=relation.limit;
}

const scope='paired-public-change';
export function adoptCondition(data){
  if(data==null)return;
  const {feature,sign,limit}=data;
  if(!features.includes(feature)||![1,-1].includes(sign)||!Number.isSafeInteger(limit)||
    data.scope!==scope||!same(Object.keys(data).sort(),['feature','limit','scope','sign']))
    throw Error('Unsupported prior');
  return Object.freeze({feature,sign,limit,scope});
}

// Test on later episodes of the source. A partial explanation, an
// untested direction of the contrast, or a fresh contradiction leaves
// no portable condition. Never store the transcript inside the learner.
export function consolidate(training,challenge,q){
  const fit=inferCondition(training,q);
  if(!fit.relation)return {fit};
  const predictions=challenge.map(t=>permits(fit.relation,t.inputs));
  const controls=challenge.map((t,i)=>bit(t.label)?predictions[i]===Boolean(t.label):null);
  const proof={fit,predictions,controls};
  if(controls.includes(false))return {...proof,reason:'contradiction'};
  if(![0,1].every(x=>challenge.some((t,i)=>t.label===x&&controls[i])))
    return {...proof,reason:'incomplete-test'};
  return {...proof,reason:'transferred-hypothesis',
    memory:adoptCondition({...fit.relation,scope})};
}
