// Perturb a successful program by occurrence. Two uses of a single
// control can be separated by other actions and need different tests.
// No monotonicity or commutativity is assumed. Scope all conclusions to
// exactly the prefixes and orderings that have been checked.
export function perturbations(length,{exhaustive=3}={}){
  if(!Number.isSafeInteger(length)||length<1)return [];
  const all=Array.from({length},(_,i)=>i);
  const trials=new Map();
  function add(seq){
    trials.set(seq.join(','),seq);
  }
  add([]);add(all);add(all.slice().reverse());
  for(const i of all){
    add(all.filter(j=>j!==i));
    add([i]);
  }
  if(length<=Math.min(exhaustive,6)){
    function walk(seq){
      add(seq);
      for(const i of all)if(!seq.includes(i))walk([...seq,i]);
    }
    walk([]);
  }
  return [...trials.values()];
}
export function orderEvidence(length,answers){
  const all=Array.from({length},(_,i)=>i);
  const byOrder=new Map();
  for(const {seq,value}of answers){
    if(new Set(seq).size!==seq.length||!seq.every(i=>all.includes(i)))throw Error('Invalid occurrence');
    if(value!=null&&typeof value!=='boolean')throw Error('Expected true, false or unknown');
    if(byOrder.has(seq.join(',')))throw Error('Repeated order');
    byOrder.set(seq.join(','),value);
  }
  const outcome=seq=>byOrder.get(seq.join(','))??null;
  const full=answers.filter(t=>t.seq.length===length);
  const accepted=full.filter(t=>t.value===true),rejected=full.filter(t=>t.value===false);
  const proper=answers.filter(t=>t.seq.length<length);
  const shortcuts=proper.filter(t=>t.value===true);
  const expected=all.reduce((x,_,i)=>x*(i+1),1);
  const covered=Number.isSafeInteger(expected)&&accepted.length+rejected.length===expected;
  const different=accepted.length>0&&rejected.length>0;
  const necessary=[],optional=[],unresolved=[],precedence=[];
  for(const i of all){
    // Guard the stronger 'necessary' statement by coverage of all
    // ordered subsets that do not use the nominated intervention.
    const other=proper.filter(t=>!t.seq.includes(i));
    let required=1;
    for(let j=1;j<length;j++)required=1+j*required;
    if(other.some(t=>t.value===true))optional.push(i);
    else if(accepted.length&&Number.isSafeInteger(required)&&other.length===required&&
      other.every(t=>t.value===false))necessary.push(i);
    else unresolved.push(i);
    if(covered&&accepted.length)for(const j of all)if(i!==j&&
      accepted.every(t=>t.seq.indexOf(i)<t.seq.indexOf(j)))precedence.push([i,j]);
  }
  const removals=all.map(i=>outcome(all.filter(j=>j!==i)));
  return {reference:outcome(all),reverse:outcome(all.slice().reverse()),removals,
    accepted:accepted.length,rejected:rejected.length,covered,
    orderMatters:different?true:covered&&accepted.length?false:null,
    shortcuts:shortcuts.map(t=>t.seq),necessary,optional,unresolved,precedence};
}
export function analyzePlan(actions,{initial,advance,accept,terminal=()=>false},options){
  if(!actions?.length)return;
  const values=[];
  const states=new Map([['',initial]]);
  const get=seq=>{
    const key=seq.join(',');
    if(states.has(key))return states.get(key);
    const s=get(seq.slice(0,-1));
    const next=s==null||terminal(s)?undefined:advance(s,actions[seq.at(-1)]);
    states.set(key,next);
    return next;
  };
  for(const seq of perturbations(actions.length,options)){
    const s=get(seq);
    values.push({seq,value:s==null?null:accept(s)??null});
  }
  return {values,proof:orderEvidence(actions.length,values)};
}

// Proposals can contain an unobserved intermediate state. Simulating
// through an unknown termination would assert an unjustified continuation.
export function planEvidence(actions,{initial,advance,accept},budget=2048){
  const n=actions.length;
  if(!n)return;
  if(n*n+3*n>budget)return {length:n,deferred:true};
  const {proof}=analyzePlan(actions,{initial,advance,accept,
    terminal:state=>accept(state)!==false});
  return {length:n,...proof};
}
