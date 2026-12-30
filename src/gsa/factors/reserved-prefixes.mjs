// Project a collection of disjoint, initially empty paths onto two
// independent accounts. A path is a prefix domain, not an indivisible
// resource. Reconstructing a legal prefix remains the planner's job.
import {incidenceCapacity} from '../incidence-capacity.ts';

export function reservePrefixes(domains,coord,x,y,{prefer=true}={}){
  if(!domains.length||domains.some(row=>!row.length))return;
  const paths=domains.map(row=>row.at(-1).prefix);
  const sites=paths.flat();
  if(new Set(sites).size!==sites.length||sites.length>128||
    ![...x,...y].every(n=>Number.isSafeInteger(n)&&n>=0))return;
  const links=new Map(sites.map(i=>[i,coord(i)]));
  for(const pair of links.values()){
    if(!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isInteger)||
      x[pair[0]]==null||y[pair[1]]==null)return;
  }
  if(domains.some((row,k)=>row.some((t,j)=>t.end!==t.prefix.length||
    j>0&&row[j-1].end>=t.end||t.prefix.some((i,m)=>paths[k][m]!==i))))return;

  let open=domains;
  const rounds=[];
  for(;;){
    const left=x.slice(),right=y.slice(),variable=[];
    for(const row of open){
      for(const i of row[0].prefix){
        const [a,b]=links.get(i);
        if(--left[a]<0||--right[b]<0)return {impossible:'overfilled'};
      }
      variable.push(...row.at(-1).prefix.slice(row[0].end));
    }
    if(!variable.length){
      if(left.some(Boolean)||right.some(Boolean))return {impossible:'unfilled'};
      break;
    }
    const proof=incidenceCapacity(variable.map(i=>links.get(i)),left,right);
    if(!proof)return;
    if(!proof.possible)return {impossible:proof.reason,cut:proof.cut};
    const on=new Set(proof.active.map(j=>variable[j]));
    const off=new Set(proof.inactive.map(j=>variable[j]));
    let removed=0;
    const next=open.map((row,k)=>{
      const path=paths[k];
      const min=path.findLastIndex(i=>on.has(i))+1;
      const max=path.findIndex(i=>off.has(i));
      const keep=row.filter(t=>t.end>=min&&(max<0||t.end<=max));
      removed+=row.length-keep.length;
      return keep;
    });
    rounds.push({size:proof.size,on:[...on],off:[...off],removed,
      ...proof.refusal&&{refusal:{...proof.refusal,variable,left,right}}});
    if(next.some(row=>!row.length))return {impossible:'order'};
    if(!removed)break;
    open=next;
  }
  // Only an intervention already required by all remaining values is
  // promoted. Test the largest number of rivals at the same action cost.
  // Others may remain ambiguous. Stable order is kept on ties.
  const tests=[];
  if(prefer)for(const [k,row] of open.entries()){
    const [{prefix}]=row,path=paths[k];
    if(row.length!==1||!prefix.length||path.length<2)continue;
    const i=prefix.at(-1),rivals={local:[i],suffix:path.slice(prefix.length-1),whole:path};
    const separates=Object.keys(rivals).filter(t=>rivals[t].length!==prefix.length||
      rivals[t].some((j,h)=>prefix[h]!==j));
    tests.push({k,site:i,expect:prefix,rivals,separates});
  }
  const priority=tests.sort((a,b)=>b.separates.length-a.separates.length)[0];
  return {open,proof:{rounds,...priority&&{priority}}};
}
