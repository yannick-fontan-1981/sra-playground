// Finite cyclic effects commute. Solve for the number of repetitions
// of each effect, not their order. An equivalent solution never needs
// one whole extra cycle at a site. No pivot need be invertible.
const integers=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((s,x)=>s+x,0);
const mod=(x,n)=>((x%n)+n)%n;

// Columns are operation images, rows are permitted terminal residues.
// Unconstrained positions may appear as side effects of required moves.
// Charge a finite traversal before making it. If the search is truncated,
// never use the absence of a solution as evidence of impossibility.
export function repetitions(columns,allowed,width,limit,cost){
  if(!Number.isSafeInteger(width)||width<2||width>16||!Number.isSafeInteger(limit)||limit<0||
    !Array.isArray(columns)||!Array.isArray(allowed)||!columns.length||columns.length>128||
    !allowed.length||allowed.length>128)throw Error('Invalid incidence problem');
  const residues=integers(width);
  const rows=allowed.map((terms,i)=>{
    if(terms===null)return;
    if(!Array.isArray(terms)||!terms.every(t=>residues.includes(t)))throw Error('Invalid residue');
    return {id:i,want:[...new Set(terms)],indices:[]};
  });
  const active=columns.map((mask,j)=>{
    if(!Array.isArray(mask)||new Set(mask).size!==mask.length)throw Error('Invalid scope');
    const edges=[];
    for(const i of mask){
      if(!Number.isInteger(i)||i<0||i>=rows.length)throw Error('Invalid site');
      if(rows[i]&&rows[i].want.length<width){
        rows[i].indices.push(j);
        edges.push(i);
      }
    }
    return edges;
  });
  const equations=rows.filter(t=>t&&t.want.length<width);
  const work=sum(active.map(t=>t.length))+equations.length*width+columns.length;
  let cut,visited=0,branches=0,best,price=limit+1;
  if(!cost.budget.walks||!cost.assess(1,work))return {cut:'incidence-limit',visited,branches};
  cost.budget.walks--;
  function propose(vector,used){
    if(used>=price||cut)return;
    if(cost.budget.search<=0){cut='repetition-budget';return}
    cost.budget.search--;visited++;
    for(;;){
      if(!cost.assess(0,work)){cut='incidence-budget';return}
      let fixed=false,pick,alternatives;
      for(const {indices,want}of equations){
        let open=0,index,total=0;
        for(const j of indices){
          if(vector[j]<0){open++;index=j}
          else total+=vector[j];
        }
        if(!open){
          if(!want.includes(total%width))return;
          continue;
        }
        if(open!==1)continue;
        const domain=want.map(x=>mod(x-total,width)).filter(x=>x+used<price).sort((a,b)=>a-b);
        if(!domain.length)return;
        // An isolated variable cannot harm another equation. Otherwise
        // retain every admissible alternative until a witness rules it out.
        if(domain.length===1||active[index].length===1){
          vector[index]=domain[0];used+=domain[0];fixed=true;
        }else if(!alternatives||domain.length<alternatives.length){
          pick=index;alternatives=domain;
        }
      }
      if(fixed)continue;
      if(pick==null){
        for(let j=0;j<active.length;j++)if(vector[j]<0&&
          (pick==null||active[j].length>active[pick].length))pick=j;
        if(pick==null){best=vector;price=used;return}
        alternatives=residues;
      }
      // This is a genuine unresolved degree of freedom, not a pivot.
      for(const amount of alternatives){
        if(amount+used>=price||cut)break;
        if(cost.available<4||!cost.open()){cut='free-coefficient';return}
        branches++;
        const next=vector.slice();next[pick]=amount;
        propose(next,used+amount);
      }
      return;
    }
  }
  propose(active.map(t=>t.length?-1:0),0);
  return {counts:best,cut,visited,branches,complete:!cut};
}
export function increments(values,permitted,vocabulary,order){
  const n=vocabulary.length;
  const origin=values.map(t=>vocabulary.indexOf(t));
  return permitted.map((terms,i)=>terms===null?null:
    terms.map(t=>mod(order*(vocabulary.indexOf(t)-origin[i]),n)));
}
