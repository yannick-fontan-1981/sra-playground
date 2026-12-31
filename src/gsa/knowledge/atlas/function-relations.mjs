// Functional readings of existing forms. An entry is indexed by the
// unresolved consequence, never by a scene, a coordinate, or an actor.
// The catalogue owns the calculations. These edges determine which
// calculations a model can recruit and what warrants their use.
const bindings=[
  ['arrival','world.goal.binding','team.arrivals',['participant','destination'],'misalignment'],
  ['indispensable','world.terrain.bridge',null,['source','target','possibleGround'],'bypass'],
  ['samePlacement','reasoning.constraints.hitting',null,['simultaneous','sameOpportunity'],'differentEffect'],
  ['shortage','reasoning.constraints.hall',null,['holders','simultaneous'],'additionalHolder'],
  ['compatible','reasoning.constraints.inject','coupling.distinct',['permitted','exclusive'],'collision'],
  ['realization','reasoning.planning.strips',null,['goals','effects','incompatible'],'brokenCondition'],
  ['interference','reasoning.planning.threats',null,['products','uses','losses'],'invalidated'],
  ['duration','mobilization.continuity.temporal',null,['current','future','active','observable'],'unmeasured']
];
const concepts=new Map(bindings.map(([effect,id,port,requires,revise])=>[effect,
  Object.freeze({effect,id,output:port??id,requires:Object.freeze(requires),revise})]));
export const meanings=Object.freeze([...concepts.values()]);
export function explainFunctions(atlas){
  return meanings.map(edge=>{
    const subject=atlas.find('id',edge.id)[0];
    if(!subject||subject.output!==edge.output)throw Error('Unbound functional relation '+edge.effect);
    return {...edge,form:atlas.explain(edge.id)};
  });
}

// Incomplete links and negative results have different meanings. An
// unusable method can leave the need open. It cannot certify impossibility.
export function reasoning(q,options={},reserve=5){
  const events=[];
  const has=key=>!options.detach?.includes(key);
  function infer(effect,observations,inputs,reason){
    const relation=concepts.get(effect);
    const entry={effect,reason};
    events.push(entry);
    const stop=(status,fields={})=>{Object.assign(entry,{status},fields)};
    if(!relation)return stop('absent');
    entry.id=relation.id;
    entry.basis=relation.requires.filter(k=>observations.has(k));
    if(!has(effect))return stop('unretrieved');
    if(entry.basis.length!==relation.requires.length)return stop('unbound');
    if(q.cost.branches+reserve>=(options.limit??32))return stop('declined',{cause:'budget'});
    const prefix=relation.id===relation.output?relation.id+'#':'';
    const values=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[prefix+k,v]));
    const answer=q.ask(relation.output,values,reason);
    const {status,value}=answer;
    if(status==='missing'||status==='incompatible'||status==='budget')
      return stop('declined',{cause:status});
    if(value===undefined)return stop('unsuccessful',{cause:status});
    entry.status='used';
    return value;
  }
  return {events,infer,has};
}

const judgment=(terminated,needed,known,applies,established)=>{
  if(terminated)return 'released';
  if(!applies||!known)return 'unknown';
  return established?'maintain':needed?'establish':'defer';
};
export function reviewFunction(claim,reading){
  // A calendar is neither evidence of completion nor proof that the
  // absence of an expected effect was caused by an inactive holder.
  if(reading?.credit||!reading||reading.channel!==claim.channel||reading.actor!==claim.actor||
    reading.generation!==claim.generation||reading.date<claim.since||reading.date>claim.until)
    return 'unknown';
  const observed=claim.entered&&reading.location!=null&&reading.location===claim.outlet&&
    reading.location!==claim.entrance&&reading.location!==claim.approach;
  if(observed)return 'released';
  if(reading.contradiction)return 'revise';
  if(reading.date>=claim.entry&&reading.location===claim.entrance)return 'await exit';
  return judgment(false,reading.date>=claim.start,reading.active!=null,reading.applicable,reading.active);
}

// Each activation publishes its outputs into the same episode. The
// declaration order is immaterial. No adapter submits a subproblem,
// a desired action, a method, or a proposed ordering.
export function closure(initial,rules,bound=32){
  const values=new Map(Object.entries(initial));
  const remaining=new Map(rules.map(r=>[r.output,r]));
  if(remaining.size!==rules.length)throw Error('Conflicting function definitions');
  const trace=[];
  while(remaining.size&&trace.length<bound){
    const applicable=[...remaining.values()].filter(r=>r.needs.every(k=>values.has(k)));
    if(!applicable.length)break;
    for(const r of applicable.sort((a,b)=>a.output<b.output?-1:1)){
      if(trace.length>=bound)break;
      remaining.delete(r.output);
      const result=r.evaluate(...r.needs.map(k=>values.get(k)));
      const status=result==null?'open':'available';
      if(result!=null)values.set(r.output,result);
      trace.push({effect:r.output,from:r.needs.slice(),status});
    }
  }
  return {values,trace,unreached:[...remaining.keys()].sort()};
}
