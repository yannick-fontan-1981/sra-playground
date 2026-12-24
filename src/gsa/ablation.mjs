// Registered, composable removals from a single policy. Changing a factor
// must not implicitly revert the rest of the pilot to an earlier snapshot.
const switches={
  frame:'align',reflection:'reflect',disclosure:'disclose',returns:'shareReturns',
  reserve:'reserve',induction:'induction',combination:'combinations',exchange:'reciprocal',
  shape:'recallShape',mixtures:'retainMixtures',completion:'completeMark',
  stages:'staged',switches:'switches',bounds:'bounds',project:'project',
  inference:'abduce',coupling:'coupledField',carry:'carry',rebind:'byRole',
};
const local={
  hierarchy:['translation','single'],edits:['translation','frozen'],
  expressions:['translation','local'],consistency:['translation','functional',false],
  joining:['production','noJoin'],splitting:['production','noSplit'],reuse:['production','oneProduct'],
  backward:['transport','forward'],relay:['transport','oneHop'],
  calibration:['instrument','local'],chain:['instrument','single'],
  correspondence:['instrument','simultaneous',false],
};
const movement={joint:'sync',remote:'effect',anchor:'anchor'};
export const factors=Object.freeze([...Object.keys(switches),...Object.keys(local),
  ...Object.keys(movement),'stream','arbitration','departure','revision']);

export function ablate(reference,labels){
  if(!labels.length||new Set(labels).size!==labels.length||labels.some(k=>!factors.includes(k)))
    throw Error('Unknown or duplicated intervention');
  const state=structuredClone(reference);
  for(const k of labels){
    if(Object.hasOwn(switches,k))state[switches[k]]=false;
    else if(Object.hasOwn(local,k)){
      const [field,key,value=true]=local[k];
      state[field][key]=value;
    }else if(Object.hasOwn(movement,k)){
      (state.omitMotion??=[]).push(movement[k]);
      state.omitMotion.sort();
    }else if(k==='stream')state.stream=state.world?'private':'closed';
    else if(k==='arbitration')state.ranking=undefined;
    else if(k==='revision')state.editDepth=1;
    else if(k==='departure')state.departure='unweighted';
  }
  return Object.freeze(state);
}
