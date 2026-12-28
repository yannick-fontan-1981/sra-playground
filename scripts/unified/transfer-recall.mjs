// Hidden roles selected by demonstrations, independent labels, positions,
// transformed colours and rotations. No names or scores of outside games.
import {recall} from '../../src/gsa/factors/symbols-in-use.mjs';
import {Contrasts} from '../../src/gsa/factors/reentry.mjs';
const item=(n,ink,axis)=>({identity:[n,axis,ink].join(),form:[n,axis].join(),orbit:n});
function matches(h,items,chosen,now){
  const {comparisons}=recall({items,chosen},now,new Map());
  return h.compare(now,comparisons);
}
export function contrasts(N=1800,seed=431){
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
  const result={trials:N,agreed:0,wrong:0,without:0,ambiguous:0,contradictory:0};
  for(let k=0;k<N;k++){
    const target=k%2===0?'selected':'spared',h=new Contrasts();
    const pair=[item(-1,0,0),item(-2,1,0)],lesson=[item(-2,4,2),item(-1,6,1)];
    const role=target==='selected'?1:0;
    const v=matches(h,pair,pair[0],lesson);
    h.observe(v,role,true,1,{exclusive:true});
    const items=Array.from({length:2+rand(10)},(_,i)=>item(k*20+i,rand(30),rand(4)));
    const j=rand(items.length),other=(j+1+rand(items.length-1))%items.length;
    const a=items[j],b=items[other];
    const now=Array.from({length:2+rand(12)},(_,i)=>item(50000+k*20+i,rand(30),rand(4)));
    const x=rand(now.length),y=(x+1+rand(now.length-1))%now.length;
    now[x]=item(a.orbit,rand(30),rand(4));now[y]=item(b.orbit,rand(30),rand(4));
    const goal=target==='selected'?x:y,q=matches(h,items,a,now);
    if(q.winner===goal)result.agreed++;
    else if(q.winner!=null)result.wrong++;
    if(matches(new Contrasts(),items,a,now).winner!=null)result.without++;
    // Collision and contradiction are different grounds for abstention.
    if(matches(h,items,a,[...now,{...now[goal]}]).winner==null)result.ambiguous++;
    h.observe(q,target==='selected'?y:x,true,2,{exclusive:true});
    if(matches(h,items,a,now).winner==null)result.contradictory++;
  }
  return result;
}
if(import.meta.main)console.log(contrasts());
