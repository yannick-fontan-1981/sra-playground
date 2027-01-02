// A demand denotes a service. An axis changes the meaning of an
// admissible answer. Sizes, names and evidence are local parameters.
// No student reads examples, solved tasks, activity counts or handles.
const definition={
  allocate:{
    axes:{count:['occurrences','offers','origins'],quota:['exact','minimum'],
      distribution:['joint','directed'],sharing:['free','single']},
    consequence:'feasible-selections',
    requires:['bounded-contributions','known-availability'],
    exception:'unattributed-contribution'
  },
  maintain:{
    axes:{interval:['use','continuous','bounded'],identity:['any','initial'],
      strength:['single','joint'],handover:['open','overlap','delegated']},
    consequence:'supported-at-required-times',
    requires:['discrete-clock','known-beneficiary'],
    exception:'unobserved-is-not-absent'
  }
};
for(const d of Object.values(definition)){
  for(const a of Object.values(d.axes))Object.freeze(a);
  Object.freeze(d.axes);Object.freeze(d.requires);Object.freeze(d);
}
export const domains=Object.freeze(definition);

function verify(name,known){
  if(!Object.hasOwn(domains,name)||!known||Object.getPrototypeOf(known)!==Object.prototype||
    Object.keys(known).some(k=>!Object.hasOwn(domains[name].axes,k)||!domains[name].axes[k].includes(known[k])))
    throw Error('Unknown service or restriction');
}
function contradiction(name,q){
  if(name==='maintain'&&q.interval==='use'&&q.handover&&q.handover!=='open')
    return 'a-relay-requires-an-interval';
}
export function coherent(name,values){
  verify(name,values);
  return Object.keys(values).length===Object.keys(domains[name].axes).length&&!contradiction(name,values);
}
// For examination only. The caller must choose one family. A failure
// during expansion returns no usable portfolio. An omitted value denotes
// uncertainty, never permission to merge the possible meanings.
export function specialize(name,known={},limit=32){
  verify(name,known);
  if(!Number.isSafeInteger(limit)||limit<0||limit>32)throw Error('Invalid bound');
  const candidates=[],excluded=[];
  const keys=Object.keys(domains[name].axes);
  let incomplete=false,checked=0;
  function extend(values,i){
    if(incomplete)return;
    checked++;
    const why=contradiction(name,values);
    if(why){excluded.push({values,why});return}
    if(i===keys.length){
      if(candidates.length===limit){incomplete=true;return}
      candidates.push(values);return;
    }
    const k=keys[i];
    const pool=Object.hasOwn(known,k)?[known[k]]:domains[name].axes[k];
    for(const value of pool)extend({...values,[k]:value},i+1);
  }
  extend({},0);
  return {candidates:incomplete?[]:candidates,excluded,checked,incomplete};
}
