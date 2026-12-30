// Conditional revision of a conclusion. Each incompatible pair of
// observations must differ on some selected circumstance. Never choose
// a test by its spelling, its insertion order, or a future outcome.
const primitive=x=>typeof x==='boolean'||typeof x==='string'||Number.isFinite(x);
const separate=(a,b)=>a!==b;

// Generate the minimal sets of arguments that separate ALL conflicts.
// When a limit is reached the certificate is incomplete and cannot vote.
export function boundaries(history,{depth=2,limit=512}={}){
  if(!Number.isInteger(depth)||depth<0||!Number.isInteger(limit)||limit<1)throw Error('Invalid search limits');
  if(!history.length)return {rules:[],status:'empty',conflicts:0,checked:0};
  const fields=Object.keys(history[0].features).filter(k=>history.every(t=>
    Object.hasOwn(t.features,k)&&primitive(t.features[k]))).sort();
  const incompatible=[];
  const answer=history[0].answer;
  let flat=true;
  for(let i=0;i<history.length;i++){
    const a=history[i];
    if(!primitive(a.answer))throw Error('Missing observation');
    if(separate(a.answer,answer))flat=false;
    for(let j=0;j<i;j++)if(separate(a.answer,history[j].answer))incompatible.push([i,j]);
  }
  if(flat)return {rules:[[]],status:'constant',conflicts:0,checked:0};
  const conflicts=incompatible.length;
  // Equivalent terms are retained. They can disagree on a later case.
  const all=(1n<<BigInt(conflicts))-1n;
  const columns=[];
  let possible=0n;
  for(const k of fields){
    let mask=0n;
    for(const [i,[a,b]]of incompatible.entries()){
      if(history[a].features[k]!==history[b].features[k])mask|=1n<<BigInt(i);
    }
    if(mask)columns.push({k,mask});
    possible|=mask;
  }
  if(possible!==all)return {rules:[],status:'alias',conflicts,checked:0};
  const rules=[];
  let checked=0,cut=false;
  function search(start,left,keys,mask){
    if(cut)return;
    if(!left){
      if(mask===all)rules.push(keys);
      return;
    }
    for(let j=start;j<=columns.length-left&&!cut;j++){
      const column=columns[j],next=mask|column.mask;
      if(next===mask)continue;
      if(checked>=limit){cut=true;return}
      checked++;
      const selected=keys.concat(column.k);
      if(rules.some(sub=>sub.every(k=>selected.includes(k))))continue;
      search(j+1,left-1,selected,next);
    }
  }
  for(let n=1;n<=Math.min(depth,columns.length)&&!cut;n++)search(0,n,[],0n);
  return {rules,status:cut?'limit':!rules.length?'depth':'conditional',conflicts,checked};
}
export function anticipate(history,query,options={}){
  const fit=boundaries(history,options);
  if(!fit.rules.length||fit.status==='limit')return {...fit,supported:0,decision:'open'};
  const opinions=new Set();
  let supported=0;
  for(const rule of fit.rules){
    const example=history.find(t=>rule.every(k=>t.features[k]===query[k]));
    if(example){
      opinions.add(example.answer);supported++;
    }
  }
  const decision=opinions.size>1?'split':supported!==fit.rules.length?'unseen':'predict';
  return {...fit,supported,decision,...decision==='predict'&&{answer:[...opinions][0]}};
}
export function simpleComparisons(history,query,options={}){
  const strict=anticipate(history,query,options);
  const result={conditional:strict.answer,first:history[0]?.answer,recent:history.at(-1)?.answer};
  const votes=[...Map.groupBy(history,t=>t.answer).values()].sort((a,b)=>b.length-a.length);
  if(votes.length&&votes[0].length>(votes[1]?.length??0))result.majority=votes[0][0].answer;
  const exact=new Set(history.filter(t=>Object.keys(t.features).every(k=>
    t.features[k]===query[k])).map(t=>t.answer));
  if(exact.size===1)result.exact=[...exact][0];
  return {strict,result};
}
