// The quantities and eligibility links belong to a particular interpretation
// of an observation. Neither the ordering of its three classes nor an action
// identifier is part of the exported memory.
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(natural);
const same=(a,b)=>a?.length===b.length&&a.every((x,i)=>x===b[i]);
const kinds=['spent','any','dependent','unrelated'];
const bindings=Array.from({length:3},(_,a)=>[1,2].map(b=>[a,(a+b)%3,(a+3-b)%3])).flat();

function valid({before,exposed}){
  return vector(before)&&vector(exposed)&&exposed.every((x,i)=>x<=before[i]);
}

// One committed unit per operation. All inputs have to exist prior to
// that operation. In particular a future release cannot pay its own cost.
export function projectExchange(law,{before,exposed},query){
  if(!valid({before,exposed})||!kinds.includes(law?.kind))return;
  const [free,latent,bound]=law.roles;
  const returns=law.kind==='spent'?0:law.kind==='any'?before[latent]:
    law.kind==='dependent'?exposed[latent]:before[latent]-exposed[latent];
  // Only single releases are supported by this version of the hypothesis.
  const gain=Number(returns>0);
  const needs=[0,0,0],products=[0,0,0];
  needs[free]=1;
  needs[latent]=gain;
  products[free]=gain;
  products[bound]=1;
  const id='world.stock.consume';
  const projected=query.ask(id,{[id+'#holdings']:before,[id+'#needs']:needs,[id+'#products']:products},'exchange');
  if(projected.status==='found')return projected.value;
}

// A direct, same-assumptions control. It does not call the atlas.
export function localExchange(law,{before,exposed}){
  if(!valid({before,exposed})||!kinds.includes(law?.kind))return;
  const [a,b,c]=law.roles;
  if(!before[a])return;
  const held=before[b],contact=exposed[b];
  const reclaim=Number(law.kind==='any'&&held>0||law.kind==='dependent'&&contact>0||
    law.kind==='unrelated'&&held>contact);
  const result=before.slice();
  result[a]+=reclaim-1;
  result[b]-=reclaim;
  result[c]++;
  return result;
}

export function induceExchange(records,makeQuery){
  let live=bindings.flatMap(roles=>kinds.map(kind=>({roles,kind})));
  const journal=[];
  for(const observation of records){
    if(!valid(observation)||!vector(observation.after))throw Error('Incomplete exchange');
    const q=makeQuery?.();
    const predictions=live.map(h=>q?projectExchange(h,observation,q):localExchange(h,observation));
    if(q&&q.records.some(t=>!['found','inapplicable'].includes(t.status)))
      return {reason:'unavailable',journal};
    const surviving=live.filter((_,i)=>same(predictions[i],observation.after));
    journal.push({before:live.length,after:surviving.length,contradicted:live.filter((_,i)=>
      !same(predictions[i],observation.after)),questions:q?.cost.questions??live.length});
    live=surviving;
  }
  if(live.length!==1)return {reason:live.length?'ambiguous':'contradiction',live,journal};
  const relation=live[0],latent=relation.roles[1];
  const cases=records.map(r=>[r.before[latent],r.exposed[latent]]);
  const positive=cases.filter(([,x])=>x===1).length;
  const negative=cases.filter(([n,x])=>n>0&&!x).length;
  if(!positive||!negative||cases.some(([,x])=>x>1))return {reason:'contrast-missing',live,journal};
  // Publish a rule, never a source binding, inventory, image or episode.
  const memory={kind:relation.kind,paid:1,committed:1,capacity:1,
    requires:'available-before',scope:'one-link',until:'first-disagreement',
    evidence:{positive,negative}};
  return {reason:'identified',roles:relation.roles,journal,memory};
}
