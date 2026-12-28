// One alternative per explanation. Roles contribute signed quantities to
// shared balances. Totals and inequalities can also express agreement,
// disjointness, a budget, a marginal count or a conserved resource.
// Enumerate all admissible assignments only for questions requiring every
// explanation. A truncated set cannot rule out any unseen explanation.
export function allChoices(domains,limits,{limit=8192}={}){
  const choices=[];
  const info=visit(domains,limits,choice=>{choices.push(choice);return false},limit);
  if(!info.cut)return {choices,nodes:info.nodes,reductions:info.reductions};
}

export function solve(domains,limits,{accept=()=>true,limit=8192}={}){
  return visit(domains,limits,accept,limit).first;
}
function visit(domains,limits,accept,limit){
  const rows=limits.map(([min,max=min])=>({min,max,terms:[]}));
  if(!domains.length||domains.some(a=>!a.length))return {nodes:0,reductions:0,cut:false};
  for(let i=0;i<domains.length;i++){
    const columns=new Map();
    for(const [j,option] of domains[i].entries()){
      for(const [k,weight] of option.terms){
        if(!rows[k]||!Number.isFinite(weight))throw Error('invalid contribution');
        if(!columns.has(k))columns.set(k,Array(domains[i].length).fill(0));
        columns.get(k)[j]+=weight;
      }
    }
    for(const [k,weights] of columns)rows[k].terms.push({i,weights});
  }
  let nodes=0,reductions=0,cut=false;
  function search(open){
    if(nodes>=limit){cut=true;return}
    nodes++;
    for(let again=true;again;){
      again=false;
      for(const row of rows){
        let low=0,high=0;
        for(const term of row.terms){
          let min=Infinity,max=-Infinity;
          for(const j of open[term.i]){
            const v=term.weights[j];
            if(v<min)min=v;
            if(v>max)max=v;
          }
          low+=term.lo=min;
          high+=term.hi=max;
        }
        if(low>row.max||high<row.min)return;
        for(const {i,weights,lo,hi} of row.terms){
          if(lo===hi)continue;
          // Avoid copying a domain until the first rejected value.
          const prior=open[i],baseLow=low-lo,baseHigh=high-hi;
          let keep;
          for(let k=0;k<prior.length;k++){
            const j=prior[k],v=weights[j];
            if(baseLow+v<=row.max&&baseHigh+v>=row.min){
              if(keep)keep.push(j);
            }else if(!keep)keep=prior.slice(0,k);
          }
          if(keep){
            if(!keep.length)return;
            again=true;reductions+=prior.length-keep.length;open[i]=keep;
          }
        }
      }
    }
    let i=-1;
    for(let k=0;k<open.length;k++){
      const n=open[k].length;
      if(n>1&&(i<0||n<open[i].length))i=k;
    }
    if(i<0){
      const choice=open.map(([j],k)=>domains[k][j]);
      if(accept(choice))return {choice,nodes,reductions,balances:rows.length};
      return;
    }
    for(const j of open[i]){
      if(nodes>=limit){cut=true;return}
      const next=open.slice();next[i]=[j];
      const a=search(next);if(a)return a;
    }
  }
  const first=search(domains.map(a=>a.map((_,i)=>i)));
  return {first,nodes,reductions,cut};
}

// Include a charged resource as a constraint, not a sorting heuristic.
// The first feasible assignment is a witness. Only a completed lower
// search can certify that no cheaper assignment exists.
export function minimize(domains,limits,{price,limit=8192,ceiling=Infinity,accept=()=>true}={}){
  if(!Number.isSafeInteger(limit)||limit<1||!(ceiling>=0))throw Error('Invalid limit');
  const costs=domains.map((row,i)=>row.map(t=>price(t,i)));
  if(costs.some(r=>r.some(x=>!Number.isSafeInteger(x)||x<0)))throw Error('Invalid contribution price');
  if(!domains.length||domains.some(r=>!r.length))return {unsatisfied:true,nodes:0};
  const tag=limits.length;
  const priced=domains.map((row,i)=>row.map((t,j)=>({item:t,amount:costs[i][j],
    terms:[...t.terms,[tag,costs[i][j]]]})).sort((a,b)=>a.amount-b.amount));
  let lower=costs.reduce((a,row)=>a+Math.min(...row),0);
  let upper=Math.min(ceiling,costs.reduce((a,row)=>a+Math.max(...row),0));
  let best,nodes=0,reductions=0,trials=0,cut=false;
  while(lower<=upper){
    if(nodes>=limit){cut=true;break}
    const cap=best?Math.floor((lower+upper)/2):upper;
    const result=visit(priced,[...limits,[0,cap]],a=>accept(a.map(t=>t.item)),limit-nodes);
    trials++;nodes+=result.nodes;reductions+=result.reductions;
    if(result.cut){cut=true;break}
    if(!result.first){lower=cap+1;continue}
    const found=result.first.choice;
    const cost=found.reduce((n,t)=>n+t.amount,0);
    best={cost,choice:found.map(t=>t.item)};
    upper=cost-1;
  }
  return {...best,nodes,reductions,trials,balances:limits.length,lower,cut,
    optimal:!cut&&!!best,unsatisfied:!cut&&!best};
}

// Find values that lack any global extension. A cut retains all the
// remaining values. Local interval consistency alone is insufficient.
export function support(domains,limits,{limit=4096,accept=()=>true}={}){
  const open=domains.map(r=>r.slice()),removed=[],backed=domains.map(()=>new Set());
  let nodes=0,cut=false;
  outer:for(const [i,row] of open.entries())for(const term of [...row]){
    if(backed[i].has(term))continue;
    if(nodes>=limit){cut=true;break outer}
    const input=open.slice();input[i]=[term];
    const q=visit(input,limits,accept,limit-nodes);
    nodes+=q.nodes;
    if(q.cut){cut=true;break outer}
    if(q.first){
      q.first.choice.forEach((v,k)=>backed[k].add(v));
    }else{
      row.splice(row.indexOf(term),1);removed.push([i,domains[i].indexOf(term)]);
    }
  }
  return {open,removed,nodes,cut,unsatisfied:open.some(t=>!t.length)};
}
