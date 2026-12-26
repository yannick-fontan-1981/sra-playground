// One alternative per explanation. Roles contribute signed quantities to
// shared balances. Totals and inequalities can also express agreement,
// disjointness, a budget, a marginal count or a conserved resource.
export function solve(domains,limits,{accept=()=>true,limit=8192}={}){
  const rows=limits.map(([min,max=min])=>({min,max,terms:[]}));
  if(!domains.length||domains.some(a=>!a.length))return;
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
  let nodes=0,reductions=0;
  function search(open){
    if(++nodes>limit)return;
    for(let again=true;again;){
      again=false;
      for(const row of rows){
        let low=0,high=0;
        for(const term of row.terms){
          const vals=open[term.i].map(j=>term.weights[j]);
          low+=term.lo=Math.min(...vals);
          high+=term.hi=Math.max(...vals);
        }
        if(low>row.max||high<row.min)return;
        for(const {i,weights,lo,hi} of row.terms){
          if(lo===hi)continue;
          const a=open[i].filter(j=>low-lo+weights[j]<=row.max&&high-hi+weights[j]>=row.min);
          if(!a.length)return;
          if(a.length!==open[i].length){
            again=true;reductions+=open[i].length-a.length;open[i]=a;
          }
        }
      }
    }
    let i=-1;
    for(const [k,a] of open.entries())if(a.length>1&&(i<0||a.length<open[i].length))i=k;
    if(i<0){
      const choice=open.map(([j],k)=>domains[k][j]);
      if(accept(choice))return {choice,nodes,reductions,balances:rows.length};
      return;
    }
    for(const j of open[i]){
      if(nodes>=limit)return;
      const next=open.slice();next[i]=[j];
      const a=search(next);if(a)return a;
    }
  }
  return search(domains.map(a=>a.map((_,i)=>i)));
}
