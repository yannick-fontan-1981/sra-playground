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
