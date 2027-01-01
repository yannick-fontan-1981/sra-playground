// Solve requirements as sets of compatible input assignments. An
// unmeasured truth-table row has two possible outputs. Keep both until
// another reading rules one out. This over-approximates coherent worlds.
export const index=bits=>bits.reduce((n,b,j)=>n+b*(2**j),0);
const singleton=i=>1n<<BigInt(i);
const cardinal=(sources,all)=>{
  let bins=[all];
  for(const [no,yes]of sources){
    const next=Array(bins.length+1).fill(0n);
    for(const [n,values]of bins.entries()){
      next[n]|=values&no;next[n+1]|=values&yes;
    }
    bins=next;
  }
  return bins;
};
function outcomes(args,law,all,g){
  const v=[0n,0n];
  if(law.symmetric){
    if(!g.spend('links',(args.length+1)**2))return;
    for(const [n,set]of cardinal(args,all).entries()){
      const answer=law.counts.get(n);
      if(answer!==0)v[1]|=set;
      if(answer!==1)v[0]|=set;
    }
  }else{
    if(!g.spend('links',(args.length+1)*2**args.length))return;
    let forms=[['',all]];
    for(const pair of args)forms=forms.flatMap(([key,mask])=>
      pair.flatMap((a,j)=>mask&a?[[key+j,mask&a]]:[]));
    for(const [k,set]of forms){
      const answer=law.exact.get(k);
      if(answer!==0)v[1]|=set;
      if(answer!==1)v[0]|=set;
    }
  }
  return v;
}

const values=(pairs,i)=>pairs.map(v=>{
  const b=singleton(i);
  return v[0]&b&&v[1]&b?null:Number(!!(v[1]&b));
});
const count=n=>n.toString(2).split('1').length-1;
const first=set=>set?set.toString(2).length-1:-1;

export function propose(l,m,history,target,cost,g,remaining,options={}){
  const n=m.source.length,total=2**n,all=singleton(total)-1n;
  if(!remaining||!cost.budget.walks||cost.budget.search<total||
    !g.spend('formed',n*total+history.length*n,1))return;
  cost.budget.walks--;cost.budget.search-=total;
  const inputs=m.source.map((_,j)=>{
    const run=2**j,bit=singleton(run),yes=(all/(bit+1n))*bit;
    return [all^yes,yes];
  });
  const pool=inputs.slice();
  for(const [j,law]of m.laws.entries()){
    if(l.parents[j].length>8)return;
    const args=l.parents[j].map(i=>pool[i]);
    const row=outcomes(args,law,all,g);
    if(!row)return;
    pool.push(row);
  }
  const outputs=l.show.map((_,j)=>pool[l.parents[m.laws.length+j][0]]);
  let possible=all;
  for(const pair of outputs)possible&=pair[target];
  const past=history.reduce((set,h)=>set|singleton(index(h)),0n);
  const distance=cardinal(inputs.map((a,j)=>m.source[j]?[a[1],a[0]]:a),all);
  const doubt=cardinal(outputs.map(([a,b])=>[all^(a&b),a&b]),all);
  if(!g.spend('constraints',n*n+outputs.length**2+total))return;
  const here=index(m.source);
  let allowed=possible&~past;
  if(options.noPropagation)allowed=all&~past;
  const perfect=allowed&doubt[0];
  const reason=options.noPropagation?'test-unseen':perfect?'predicted-alignment':'uncertain-continuation';
  // Retest an uncertain representation even if the current fit
  // predicts no agreement. This never turns impossibility into fact.
  if(!allowed)allowed=all&~past;
  if(!allowed||!g.spend('comparisons',distance.length*doubt.length))return;
  let destinations;
  const eligible=perfect&&!options.noPropagation?perfect:allowed;
  for(const d of distance.slice(1,remaining+1)){
    if(d&eligible){destinations=d&eligible;break}
  }
  if(!destinations)return;
  if(!options.noPropagation)for(const bin of doubt){
    if(bin&destinations){destinations&=bin;break}
  }
  const aim=first(options.lowFirst?destinations&-destinations:destinations);
  const path=[];
  let current=here;
  const intermediates=pool.slice(n);
  const steps=[];
  const diagnostic=[];
  const measure=mask=>mask.filter(t=>t===null).length;
  const price=2*pool.length+2*outputs.length;
  for(let j=0;j<n;j++)if((here^aim)&(1<<j)){
    if(!g.spend('formed',price,1))return;
    const where=here^(1<<j),next=values(outputs,where),mid=values(intermediates,where);
    const supported=next.filter(t=>t===target).length;
    const fresh=!(past&singleton(where));
    const score=options.noPropagation?0:(fresh?2*(next.length+1):0)+2*supported+measure(next);
    diagnostic.push({j,next,mid,fresh,score});
  }
  diagnostic.sort((a,b)=>b.score-a.score||(options.lowFirst?a.j-b.j:b.j-a.j));
  for(const {j}of diagnostic){
    current^=1<<j;
    path.push(j);steps.push(current);
  }
  if(!g.spend('comparisons',diagnostic.length**2+33+total*3))return;
  const outputsForRead=outputs;
  const best=diagnostic[0],next=m.source.map((b,i)=>i===best.j?1-b:b);
  const unknown=measure(best.next)+measure(best.mid);
  return {path,reason,states:total,compatible:count(possible),certain:count(perfect),
    considered:diagnostic.length,arrival:values(outputs,aim),steps,
    projected:j=>{
      const to=here^(1<<j),outputs=values(outputsForRead,to),relays=values(intermediates,to);
      return {inputs:m.source.map((b,i)=>i===j?1-b:b),outputs,relays,uncertain:measure(outputs)+measure(relays)};
    },forecast:{inputs:next,outputs:best.next,relays:best.mid,uncertain:unknown}};
}

// Price a single supplied intervention. No search, no pending selection,
// no authority to change it. All the same unresolved values survive.
export function assessGiven(l,m,j,g){
  const inputs=m.source.map((v,i)=>i===j?1-v:v);
  const pool=inputs.map(v=>v?[0n,1n]:[1n,0n]);
  if(!g.spend('formed',inputs.length+l.middle.length+l.show.length,1))return;
  for(const [k,law] of m.laws.entries()){
    if(l.parents[k].length>8)return;
    const pair=outcomes(l.parents[k].map(i=>pool[i]),law,1n,g);
    if(!pair)return;
    pool.push(pair);
  }
  const relays=values(pool.slice(inputs.length),0);
  const outputs=values(l.show.map((_,i)=>pool[l.parents[m.laws.length+i][0]]),0);
  return {inputs,relays,outputs,uncertain:[...relays,...outputs].filter(t=>t===null).length};
}
