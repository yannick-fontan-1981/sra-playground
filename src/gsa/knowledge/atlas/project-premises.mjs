// Inspect only an already proposed episode. No native observation or
// projection is requested. Time in this record is relative to the next
// unconsumed step. A null deadline means unknown, never indefinite.
const dynamic=['agents','crates','mirrors','bridges','threats'];
const sample=s=>s&&Object.fromEntries(['turn',...dynamic].map(k=>[k,s[k]]));
const relation=(goal,op)=>({actor:goal.role,unfilled:goal.missing,op});

export function inspectProject(m,goal,plan,question,remaining) {
  const steps=plan?.path??[];
  const before=m.state;
  const inputs=plan?.probeStates??plan?.foreseen??[];
  const horizon=Math.min(32,steps.length,inputs.length);
  const changes=[],spending=[],active=[],touch=new Map();
  let s=before;
  for(let i=0;i<horizon;i++){
    const t=inputs[i],op=steps[i],at=i+1;
    if(!t)break;
    const requires=op<0?-1-op:s.turn;
    active.push(requires);
    if(!touch.has(requires))touch.set(requires,at);
    for(const kind of dynamic){
      const prior=s[kind]??[],after=t[kind]??[];
      if(prior.length===after.length&&prior.every((v,j)=>after[j]===v))continue;
      const changed={at,kind,depart:prior.filter(x=>!after.includes(x)),enter:after.filter(x=>!prior.includes(x))};
      changes.push(changed);
      // A net loss of a carrier matters even when the service it now
      // performs persists. Do not claim that native reversal is impossible.
      if(after.length<prior.length)
        spending.push({at,kind,units:prior.length-after.length,scope:'projected inventory'});
    }
    s=t;
  }
  const initial=sample(before);
  const basis={
    purpose:relation(goal,plan?.intent),remaining,horizon,length:steps.length,
    initial,commands:steps.slice(0,32),firstUse:[...touch],active,changes,spending,
    pastHorizon:steps.length>horizon,reading:plan?.readout,
    premises:plan?.assumptions,assigned:plan?.assigned,investigation:plan?.investigation,
    first:sample(inputs[0]), projected:horizon?sample(inputs[horizon-1]):undefined
  };
  if(!question)return basis;
  const {site,from,members,options,readings}=question;
  const impacts=members?.map((x,i)=>{
    const owner=before.agents.indexOf(x.site),known=owner>=0;
    const assumed=options.filter(mask=>!!(mask&(1<<i)));
    const affected=changes.filter(t=>t.enter.includes(x.site)||t.depart.includes(x.site));
    return {site:x.site,owner,known,assumed,variable:assumed.length>0&&assumed.length<options.length,
      used:touch.get(owner),changed:affected[0]?.at,read:plan?.readout?.find(v=>v.sites.includes(x.site))};
  });
  return {...basis,question:{site,from,options,readings,impacts}};
}

// A use can be an observation. Distinguish the instant at which a plan
// first depends on a fact from an earlier opportunity to measure it.
// Times below are one based, relative to the next physical operation.
export function windowsFor(descriptor) {
  const {question,commands,active,length,horizon,spending,remaining}=descriptor;
  if(!question)return [];
  const initial=descriptor.initial;
  return question.impacts.map(x=>{
    const variable=x.variable;
    let transfer,operation;
    for(let i=0;i<horizon;i++){
      const actor=active[i],d=commands[i];
      if(x.owner<0||x.owner!==actor)continue;
      if(d<0) {
        const from=i?active[i-1]:initial.turn;
        if(from!==actor)transfer??=i+1;
      }else operation??=i+1;
    }
    const at=[transfer,operation,x.changed,x.read&&length].filter(Number.isSafeInteger);
    const first=at.length?Math.min(...at):null;
    // Before spending a scarce resource on the premise, an independent
    // test must be affordable. Its apparent deadline is only local to
    // this plan. A route does not prove global irreversibility.
    const spend=spending.find(t=>first!=null&&t.at<=first);
    const end=first==null?null:Math.min(first,spend?.at??first,remaining);
    const embedded=transfer!==undefined&&transfer===first&&(!spend||transfer<spend.at);
    return {site:x.site,variable,owner:x.owner,first,
      observation:transfer??null,drives:operation??null,embedded,
      priorTo:spend?.at??null,lastBefore:end,free:length<remaining,
      impact:!variable?'invariant':embedded?'measure in passing':first!=null?'conditional':
        descriptor.pastHorizon?'unassessed':'outside project'};
  });
}

export function sharedPremises(m,goal,plan,question,remaining) {
  const record=inspectProject(m,goal,plan,question,remaining);
  return {...record,windows:windowsFor(record)};
}
