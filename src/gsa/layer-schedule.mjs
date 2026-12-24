import {act,click} from './law-program.mjs';
import {neighbor,center} from './metric-cells.mjs';
import {surface} from './layer-transfers.mjs';

export const distance=(m,p,q)=>Math.abs(p%m.w-q%m.w)+Math.abs(Math.floor(p/m.w)-Math.floor(q/m.w));

// A minimum-cost injection of the smaller set into the larger. Matching
// every visible pixel separately would count a wider tile several times.
export function inject(rows,cols,cost){
  if(rows.length>cols.length)
    return inject(cols,rows,(p,q)=>cost(q,p)).map(([p,q])=>[q,p]);
  const n=cols.length+1,u=Array(n).fill(0),v=u.slice(),a=u.slice(),prev=u.slice();
  for(let i=1;i<=rows.length;i++){
    let j=0;
    const seen=new Set(),low=Array(n).fill(Infinity);
    a[0]=i;
    do{
      seen.add(j);
      const k=a[j];
      let step=Infinity,best;
      for(let l=1;l<n;l++)if(!seen.has(l)){
        const price=cost(rows[k-1],cols[l-1])-u[k]-v[l];
        if(price<low[l]){low[l]=price;prev[l]=j}
        if(low[l]<step){best=l;step=low[l]}
      }
      if(!Number.isFinite(step))return [];
      for(let l=0;l<n;l++){
        if(seen.has(l)){u[a[l]]+=step;v[l]-=step}
        else low[l]-=step;
      }
      j=best;
    }while(a[j]);
    do{
      a[j]=a[prev[j]];
      j=prev[j];
    }while(j);
  }
  return cols.flatMap((q,j)=>a[j+1]?[[rows[a[j+1]-1],q]]:[]);
}
export function inventory(m,s,demand){
  const visible=surface(s.piles);
  const need=[],free=[],pairs=[];
  const open=[],empty=[];
  for(const [q,ink] of demand.entries()){
    if(ink===null&&visible[q]===null)empty.push(q);
    if(ink===visible[q])continue;
    if(ink!==null)open.push(q);
    if(visible[q]!==null)free.push(q);
  }
  for(const ink of new Set(open.map(q=>demand[q]))){
    const locations=open.filter(q=>demand[q]===ink);
    const ready=free.filter(q=>visible[q]===ink);
    const match=inject(ready,locations,(p,q)=>distance(m,p,q)+(p===s.selected?0:1));
    pairs.push(...match);
    need.push(...locations.filter(q=>!match.some(t=>t[1]===q)));
  }
  const excess=free.filter(p=>!pairs.some(t=>t[0]===p));
  const required=pairs.reduce((a,[p,q])=>a+distance(m,p,q)+Number(p!==s.selected),0);
  return {visible,need,open,empty,pairs,excess,required};
}
function choices(m,s,demand,o){
  const {visible,need,open,empty,pairs,excess}=o;
  const candidates=[];
  const push=(p,q,purpose,rank)=>{if(p!==q)candidates.push({p,q,purpose,rank,
    dist:distance(m,p,q)+Number(p!==s.selected)})};
  const available=q=>visible[q]===null||excess.includes(q);
  // Store surplus under a future top, before the last lid is installed.
  // A surplus already under a missing top can remain if explored.
  for(const p of excess){
    if(demand[p]!==null&&!s.unknown[p])continue;
    for(const q of open)if(available(q)&&demand[q]!==visible[p]&&
      (visible[q]===null||!s.unknown[q]))push(p,q,'store',demand[p]===null?0:1);
  }
  for(const [p,q] of pairs)if(available(q)&&(!s.unknown[q]||!need.length)){
    const exposes=need.length&&s.unknown[p];
    push(p,q,exposes?'uncover':'install',exposes?2:3);
  }
  // Break a precedence cycle or expose an unexamined bed. Avoid
  // disturbing any established contribution while a loose one suffices.
  for(const [p] of pairs)for(const q of empty)if(s.unknown[p]||pairs.some(t=>t[1]===p))
    push(p,q,'open-cycle',4);
  for(const p of excess)if(s.unknown[p]&&(need.length||open.length===1))
    for(const q of empty)push(p,q,'uncover',5);
  if(need.length)for(const [p,a] of s.piles.entries())if(a.length&&s.unknown[p])
    for(const q of empty)push(p,q,'seek-hidden',6);
  if(!open.length&&excess.length)for(const [p,ink] of demand.entries())if(ink!==null)
    for(const q of empty)push(p,q,'borrow-cover',7);
  return candidates.sort((a,b)=>a.rank-b.rank||a.dist-b.dist);
}
export function nextTransfer(m,s,target){
  const o=inventory(m,s,target.demand);
  const a=choices(m,s,target.demand,o)[0];
  if(!a)return;
  const {p,q}=a;
  const commands=s.selected===p?[]:[click(center(m,p))];
  let t=p;
  while(t!==q){
    const dir=t%m.w!==q%m.w?(t%m.w<q%m.w?4:3):(t<q?2:1);
    commands.push(act(m.axes[dir-1]));
    t=neighbor(m,t,dir);
  }
  return {...a,commands,identity:s.piles[p].at(-1),missing:o.need,surplus:o.excess,
    assigned:o.pairs,minimum:o.required};
}
