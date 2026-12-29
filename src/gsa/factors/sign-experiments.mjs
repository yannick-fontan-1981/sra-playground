// A group selects operators. Argument occurrences indicate the recipients
// of their signed contributions. A selection can be visible without a tick.
export function groupMeaning(marks,resolve,width){
  const impulse=Array(width).fill(0),rate=impulse.slice(),terms=[];
  for(const [i,mark]of marks.entries()){
    const fact=resolve(mark);
    if(!fact||fact.effect.length!==mark.roles.length)return;
    for(const [slot,arg]of mark.roles.entries()){
      if(!Number.isInteger(arg)||arg<0||arg>=width||!Number.isFinite(fact.effect[slot]))return;
      const value=fact.effect[slot];
      (fact.kept?rate:impulse)[arg]+=value;
      terms.push({i,slot,arg,value,installed:!!fact.kept});
    }
  }
  return {impulse,rate,terms};
}
export function exchangeGroups(groups,selected,resolve,width,turns){
  if(!groups[selected])return;
  const selectedSet=groups[selected],order=groups.slice().reverse();
  const original=groupMeaning(selectedSet,resolve,width);
  const rival=groupMeaning(order[selected],resolve,width);
  const inverted=groupMeaning(selectedSet.map(t=>({...t,roles:t.roles.slice().reverse()})),resolve,width);
  return {original,rival,inverted,readdressed:groups.length-1-selected,
    consumes:turns?.before==null||turns.after==null?null:turns.after<turns.before};
}

export function carriedEffect(before,after,immediate,known){
  if(!Array.isArray(after)||!Array.isArray(before)||[after,immediate,known].some(t=>t?.length!==before.length))return;
  const rest=after.map((v,i)=>v-before[i]-immediate[i]-known[i]);
  if(rest.every(Number.isFinite))return rest;
}
export function isolateCarry(rows,trial){
  const pairs=[];
  for(const r of rows){
    if(r.ref===trial.ref||r.command!==trial.command||r.context!==trial.context||r.installed===trial.installed||
      !r.rest||!trial.rest||r.rest.length!==trial.rest.length)continue;
    const d=trial.rest.map((v,j)=>(v-r.rest[j])*(trial.installed?1:-1));
    pairs.push({ref:r.ref,effect:d,absent:!d.some(Boolean)});
  }
  return pairs;
}

export function signParts(term){
  if(term.roles?.length!==term.effect?.length||!term.roles||!term.effect)return;
  return {operator:term.reading?.shape??term.form,order:term.roles.slice(),parts:term.reading?.slots?.map(t=>t.parts)??[],
    changes:term.effect.slice(),duration:term.retained?'recurring':'once'};
}
export function transplant(parts,argumentsList,delays=[1,2,3]){
  if(!parts||argumentsList.length!==parts.order.length)return;
  const panels=[];
  for(const orientation of [1,-1])for(const exchange of [false,true]){
    const args=exchange?argumentsList.toReversed():argumentsList;
    const readings=delays.map(time=>{
      const total=new Map();
      for(const [i,k]of args.entries()){
        const factor=parts.duration==='recurring'?time:Number(time>0);
        total.set(k,(total.get(k)??0)+orientation*factor*parts.changes[i]);
      }
      return {time,values:[...total]};
    });
    panels.push({orientation,exchange,readings});
  }
  return panels;
}
