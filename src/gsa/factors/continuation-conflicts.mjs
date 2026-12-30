// Distinguish explanations only to the extent that a continuation
// needs it. Each row is the set of available continuations under a
// hypothesis. Bit 0 denotes a separate "no offered means" decision.
const pop=x=>{
  let n=0;
  while(x){n++;x&=x-1}
  return n;
};
function valid(masks){
  if(!Array.isArray(masks)||!masks.length||masks.length>30||
    masks.some(a=>!Number.isSafeInteger(a)||a<=0||a>=2**30||(a!==1&&(a&1))))
    throw Error('Invalid continuation sets');
}
export const firstBit=mask=>mask&-mask;
export function common(masks,group=(1<<masks.length)-1){
  let any=0;
  for(let rest=group;rest;rest&=rest-1){
    const row=masks[31-Math.clz32(firstBit(rest))];
    any=rest===group?row:any&row;
    if(!any)break;
  }
  return any;
}
export function popular(masks){
  const counts=new Map();
  for(let a of masks)for(;a;a&=a-1){
    const b=firstBit(a);counts.set(b,(counts.get(b)??0)+1);
  }
  return [...counts].sort(([a,n],[b,m])=>m-n||a-b)[0][0];
}
// Minimal sets whose conjunction rules out every continuation.
// They are the minimal hitting sets of the reasons to reject each
// action. Only the audit needs to materialize the certificate.
export function conflicts(masks,{maximumFrontier=2048,maximumWork=200000}={}){
  valid(masks);
  if(common(masks))return {cores:[],work:0};
  let all=0;
  for(const mask of masks)all|=mask;
  const reasons=new Set();
  while(all){
    const bit=firstBit(all);
    let group=0;
    for(let i=0;i<masks.length;i++)if(!(masks[i]&bit))group|=1<<i;
    reasons.add(group);all&=all-1;
  }
  let states=[0],work=0;
  const limit=()=>({incomplete:true,work});
  for(const excluded of [...reasons].sort((a,b)=>pop(a)-pop(b))){
    const next=new Set();
    for(const c of states){
      if(c&excluded)next.add(c);
      else for(let m=excluded;m;m&=m-1)next.add(c|firstBit(m));
      if(next.size>maximumFrontier)return limit();
    }
    const keep=[];
    for(const c of [...next].sort((a,b)=>pop(a)-pop(b))){
      let minimal=true;
      for(const m of keep){
        if(++work>maximumWork)return limit();
        if((c&m)===m){minimal=false;break}
      }
      if(minimal)keep.push(c);
    }
    states=keep;
  }
  return {cores:states,work};
}
export function partitions(observations){
  const n=observations.length,m=observations[0]?.length;
  if(!n||n>30||!m||m>29||observations.some(row=>row.length!==m||row.some(x=>x==null)))
    throw Error('Missing or oversized observations');
  return Array.from({length:m},(_,j)=>{
    const cells=new Map();
    for(let i=0;i<n;i++){
      const value=JSON.stringify(observations[i][j]);
      cells.set(value,(cells.get(value)??0)|(1<<i));
    }
    const groups=[...cells.values()];
    const separated=groups.reduce((s,g)=>s+pop(g)*(n-pop(g)),0)/2;
    return {j,groups,cells,separated};
  });
}
const split=(groups,c)=>!groups.some(g=>(g&c)===c);
export function assess(masks,tests,votes,{certificate=true,...bounds}={}){
  valid(masks);
  if(!tests?.length||tests.length!==votes.length)throw Error('Invalid test set');
  const all=(1<<masks.length)-1;
  if(tests.some(t=>t.groups.reduce((s,g)=>s|g,0)!==all))throw Error('Incomplete partition');
  const immediate=common(masks);
  if(immediate)return {immediate};
  const cert=certificate?conflicts(masks,bounds):{};
  const pairs=[];
  for(let i=0;i<masks.length;i++)for(let j=0;j<i;j++)
    if(!(masks[i]&masks[j]))pairs.push((1<<i)|(1<<j));
  const options=tests.map(({groups,j,separated})=>{
    const decisions=groups.map(g=>common(masks,g));
    const coverage=groups.reduce((s,g,k)=>s+(decisions[k]?pop(g):0),0);
    const pair=pairs.filter(p=>split(groups,p)).length;
    const core=cert.cores?.filter(c=>split(groups,c)).length;
    if(cert.cores&&(core===cert.cores.length)!==(coverage===masks.length))
      throw Error('Certificate disagrees with intersections');
    return {j,coverage,pair,core,separated,votes:votes[j],decisions};
  });
  const choose=k=>options.reduce((p,t)=>t[k]>p[k]||t[k]===p[k]&&t.votes>p.votes?t:p);
  const selected={ordinary:choose('votes'),information:choose('separated'),
    pair:choose('pair'),...cert.cores&&{core:choose('core')},decision:choose('coverage')};
  return {cert,pairs:pairs.length,selected,options};
}
export function decide(masks,test,answer){
  const group=test.cells.get(JSON.stringify(answer));
  if(group===undefined)return {unknown:true};
  return {action:firstBit(common(masks,group))};
}
