// Interventions on an ordered explanation. Adjacent repetitions have
// distinct addresses even when removing either gives the same sequence.
export function* varySequence(values){
  for(const [at,value]of values.entries()){
    yield {kind:'omit',at,value,values:values.filter((_,i)=>i!==at)};
    for(let to=at+1;to<values.length;to++){
      if(value===values[to])continue;
      const other=values.slice();
      other[at]=other[to];other[to]=value;
      yield {kind:'swap',at,to,values:other};
    }
  }
}

// Locate the earliest discriminating observation of each transition.
// Repeated frames cannot pay for several predicted steps. A persistent
// state, a missing frame, and an observation compatible with both
// sides are all insufficient to count a transition.
export function orderWitnesses(steps,observations,compatible,same=Object.is){
  let start=0,previous;
  const evidence=[];
  for(const [index,step]of steps.entries()){
    const {before,after}=step;
    let witness;
    if(!same(before,after)){
      for(let j=start;j<observations.length;j++){
        if(compatible(after,observations[j])===true&&compatible(before,observations[j])===false){
          witness=j;start=j+1;break;
        }
      }
    }
    const id=step.value,repeat=previous&&previous.id===id;
    if(!repeat){
      previous={id,at:index,occurrences:0,changes:0,hits:[]};
      evidence.push(previous);
    }
    previous.occurrences++;
    if(!same(before,after))previous.changes++;
    if(witness!=null)previous.hits.push(witness);
  }
  return evidence;
}

export function durationContrast(base,changed){
  if(!base||!changed||base.length!==changed.length||!base.length)return;
  if(!base.every((a,i)=>a.end===changed[i].end&&a.end!=null&&
    Number.isSafeInteger(a.frames)&&Number.isSafeInteger(changed[i].frames)))return;
  return base.map((a,i)=>a.frames-changed[i].frames);
}
