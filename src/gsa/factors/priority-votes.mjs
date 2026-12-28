// A small executable policy on symbolic relations. Every comparison is
// between alternatives offered at the same instant. Repeating a vote
// doubles the relative weight of a matching option, a negative vote
// halves it. Equal ranks remain equal, including duplicates.
export function language(names){
  const fields=new Map();
  for(const [g,words]of names.entries()){
    if(words.length>30)throw Error('Too many predicates for one mask');
    for(const [j,field]of words.entries()){
      if(fields.has(field))throw Error('Ambiguous predicate');
      fields.set(field,{field,g,bit:1<<j});
    }
  }
  return fields;
}
export function compile(votes,terms){
  if(!Array.isArray(votes)||votes.length>64)throw Error('Expected a short vote program');
  let length=0;
  const seen=new Set();
  const rules=votes.map(item=>{
    if(!Array.isArray(item)||item.length!==2)throw Error('Invalid priority rule');
    const [field,w]=item;
    if(!terms.has(field)||seen.has(field)||!Number.isSafeInteger(w)||!w)throw Error('Unexpected priority');
    seen.add(field);length+=Math.abs(w);
    return {...terms.get(field),w};
  });
  if(length>64)throw Error('Unbounded vote');
  return (facts,proof)=>{
    let total=0;
    for(const {field,g,bit,w}of rules)if(facts[g]&bit){
      total+=w;
      if(proof)proof.push([field,w]);
    }
    return total;
  };
}
export function ranks(choices,vote){
  if(!choices.length)return [];
  const scores=choices.map(t=>vote(t)),top=Math.max(...scores);
  const values=scores.map(v=>2**(v-top)),sum=values.reduce((a,b)=>a+b,0);
  return scores.map((score,i)=>({score,relative:values[i]/sum,best:score===top}));
}
