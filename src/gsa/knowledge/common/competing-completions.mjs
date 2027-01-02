// Ordered access to a collection of shared resources. The clauses
// contain no positions, axes or shapes. The same terminal predicate and
// priority evaluate both participants under an opposing response.
export const exposed=(parts,s)=>parts.map(p=>p.find(i=>s[i]===0)).filter(i=>i!=null);
export const done=(groups,s,who)=>groups.some(q=>q.every(i=>s[i]===who));

export function index(groups,n,g){
  const size=groups.reduce((a,v)=>a+v.length,0);
  if(!grouped(groups,n)||!g.spend('links',n+size))return;
  const incidence=Array.from({length:n},()=>[]);
  for(const [a,group]of groups.entries())for(const i of group)incidence[i].push(a);
  return {incidence,groups};
}
function grouped(groups,n){
  return groups.length>0&&groups.every(q=>q.length&&new Set(q).size===q.length&&
    q.every(i=>Number.isInteger(i)&&i>=0&&i<n));
}

export function select(graph,parts,marks,cost,remaining,options={}){
  const {groups,incidence}=graph;
  const stats={opened:0,edges:0,projected:0,levels:[],limited:false,stopped:false,pruned:0};
  function pay(k){
    if(k>cost.budget.edges){stats.stopped=true;return false}
    stats.edges+=k;cost.budget.edges-=k;
    return true;
  }
  const n=marks.length;
  if(!remaining||!pay(n*2+groups.length+incidence.reduce((sum,v)=>sum+v.length,0)))return;
  const first=exposed(parts,marks);
  if(!first.length)return;
  const priority=p=>incidence[p].length;
  const order=(u,v)=>priority(v)-priority(u)||(options.reverseEqual?v-u:u-v);
  const left=parts.map(line=>{
    const q=line.findIndex(i=>!marks[i]);return q<0?line.length:q;
  });
  const unclaimed=marks.reduce((v,x)=>v+Number(!x),0);
  const count=side=>groups.map(line=>line.reduce((v,i)=>v+Number(marks[i]===side),0));
  const own=count(1),other=count(-1);
  const finish=(at,positive,negative)=>incidence[at].some(j=>!negative[j]&&positive[j]+1===groups[j].length);
  const block=options.solo?[]:first.filter(i=>finish(i,other,own));
  const win=first.filter(i=>finish(i,own,other));
  const report={first,block,win,stats};
  if(win.length)return {...report,site:win.sort(order)[0],ready:true};
  if(block.length===1&&!options.ignoreBlock)return {...report,site:block[0],defense:true};
  const open=first.toSorted(order);
  if(!cost.budget.walks||options.local)return {...report,site:open[0],local:true};
  // The search receives only a fraction of the remaining physical
  // account. Reserve future consultations, including checks of replies.
  const turns=Math.min(Math.ceil(unclaimed/2),remaining,cost.budget.walks);
  const allowance=Math.floor(cost.budget.edges/(turns+1));
  const quota=Math.floor(cost.budget.search/(turns+1));
  if(!quota||!allowance)return {...report,site:open[0],local:true};
  cost.budget.walks--;
  const cap=stats.edges+allowance;
  // The next step changes only the value of clauses incident to it.
  const value=c=>Math.pow(2,Math.min(c,20))-1;
  const strength=(a,b)=>a&&b?0:value(a)-value(b);
  const rating=own.reduce((v,c,i)=>v+strength(c,other[i]),0);
  const end=(groups.length+1)*value(Math.max(...groups.map(q=>q.length)))+n;
  const rank=parts.map((line,j)=>({j,line}));
  const cells=rank.slice();
  let preferred;
  function visit(d,side,score,lo,hi,atRoot=false){
    if(stats.opened>=quota||stats.edges+parts.length>cap){stats.limited=true;return}
    stats.opened++;cost.budget.search--;
    if(!pay(parts.length))return;
    const moves=cells.filter(({j,line})=>left[j]<line.length);
    if(!moves.length)return {gain:0};
    const pos=side===1?own:other,neg=side===1?other:own;
    const point=({j,line})=>line[left[j]];
    moves.sort((u,v)=>{
      const a=point(u),b=point(v);
      return (atRoot?Number(b===preferred)-Number(a===preferred):0)||order(a,b);
    });
    let best=-Infinity,site;
    for(const q of moves){
      const p=point(q),ids=incidence[p];
      if(stats.edges+1+ids.length>cap){stats.limited=true;return}
      if(!pay(1+ids.length))return;
      stats.projected++;
      let delta=0,success=false;
      for(const k of ids){
        const a=pos[k],b=neg[k];
        delta+=strength(a+1,b)-strength(a,b);
        pos[k]++;
        if(pos[k]===groups[k].length)success=true;
      }
      left[q.j]++;
      let gain;
      if(success)gain=end+d;
      else if(d===1)gain=score+delta;
      else if(options.solo)gain=visit(d-1,side,score+delta,lo,hi)?.gain;
      else{
        const next=visit(d-1,-side,-score-delta,-hi,-lo);
        if(next)gain=-next.gain;
      }
      left[q.j]--;
      for(const k of ids)pos[k]--;
      if(gain==null)return;
      if(gain>best){best=gain;site=p}
      lo=Math.max(lo,best);
      if(lo>=hi||success){
        stats.pruned++;break;
      }
    }
    return {gain:best,site};
  }
  const depth=Math.min(unclaimed,options.solo?remaining:remaining*2-1,options.oneRound?2:Infinity);
  for(let d=1;d<=depth;d++){
    const result=visit(d,1,rating,-Infinity,Infinity,true);
    if(!result)break;
    preferred=result.site;
    stats.levels.push({d,...result});
    if(Math.abs(result.gain)>=end)break;
  }
  if(stats.stopped)return;
  return {...report,site:preferred??open[0],local:preferred==null};
}
