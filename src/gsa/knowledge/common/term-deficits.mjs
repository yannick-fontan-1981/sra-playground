// An interchangeable fragment is a question, never a reachable value.
// A hypothetical completion may nominate an investigation, but cannot
// enter the command forecast, the witness cache or the learned effects.
import {projectTerms} from './term-relations.mjs';

const key=JSON.stringify;
const before=(a,b)=>a.some((v,i)=>v<b[i]&&a.slice(0,i).every((w,j)=>b[j]===w));
function visible(request,values,domains,all,unknown,bill,pool){
  const {words}=request.relation;
  const expanded=domains.slice(),extras=new Map(),current=new Map();
  const open=new Set(unknown);
  for(const [i]of all.entries()){
    const j=all[i].word,n=values[j].length;
    const found=new Map(domains[j].map(t=>[key(t.word),t.cost]));
    if(!bill.charge(0,n*found.size))return;
    current.set(i,found);
    if(!open.has(i))continue;
    const suggestions=new Map();
    for(const [k,word]of values.entries()){
      if(j===k||!pool&&words[j].kind!==words[k].kind)continue;
      if(!bill.charge(0,word.length))return;
      for(let from=0;from+n<=word.length;from++){
        if(!bill.charge(0,n))return;
        const target=word.slice(from,from+n),id=key(target);
        if(found.has(id)||suggestions.has(id))continue;
        suggestions.set(id,{word:target,at:k,from});
      }
    }
    if(suggestions.size){
      expanded[j]=domains[j].concat([...suggestions.values()]);
      extras.set(i,suggestions);
    }
  }
  return {expanded,extras,current};
}

function compute({request,values,domains,all,unknown,bill,options,excluded,investigated}){
  const {words}=request.relation;
  const trial=visible(request,values,domains,all,unknown,bill,options.anySource);
  if(!trial)return;
  const {expanded,extras,current}=trial;
  const result={provisional:[...extras.values()].reduce((s,t)=>s+t.size,0),consistent:0};
  if(!extras.size)return result;
  const {rows}=projectTerms(request,values,expanded,bill,options,excluded);
  if(bill.used.cut)return;
  result.consistent=rows.length;
  let best;
  for(const row of rows){
    const sites=[],support=[],newChannels=new Set();
    let cost=0;
    for(const [i,{word}]of all.entries()){
      const goal=row.target[word];
      if(!bill.charge(0,goal.length))return;
      const k=key(goal),fragment=extras.get(i)?.get(k);
      if(fragment){
        const kind=words[word].kind;
        if(!investigated.has(kind))newChannels.add(kind);
        sites.push(i);
        support.push({site:i,source:fragment.at,start:fragment.from,target:goal});
      }else{
        const v=current.get(i).get(k);
        if(v==null)throw Error('Unexplained replacement');
        cost+=v;
      }
    }
    if(!sites.length)continue;
    const price=[newChannels.size,sites.length,cost];
    if(!best||!options.firstDeficit&&before(price,best.price))
      best={sites,support,price,trace:row.trace};
  }
  if(best)result.question=best;
  return result;
}

// Moving the focus can leave the question intact. Reuse it only for
// identical inputs to the speculative projection. In particular a new
// reachable offer or an exclusion changes the query, even at equal size.
export function missingEvidence(input,memory){
  const {request,values,domains,all,unknown,bill,options,excluded,investigated}=input;
  if(!memory||options.rebuildQuestion)return compute(input);
  const {words,links}=request.relation;
  const price=words.length+links.length+unknown.length+investigated.size+excluded.size+
    domains.reduce((s,d)=>s+d.length*(1+d[0].word.length),0);
  if(!bill.charge(0,price))return;
  const signature=key([request.law.fixed,request.law.free,words.map(t=>t.kind),links,values,all,unknown,
    domains.map(d=>d.map(t=>[t.word,t.cost])),[...investigated],[...excluded],options]);
  if(memory.lastQuery?.signature===signature)return {...memory.lastQuery.result,reused:true};
  const result=compute(input);
  if(result&&!bill.used.cut)memory.lastQuery={signature,result};
  return result;
}