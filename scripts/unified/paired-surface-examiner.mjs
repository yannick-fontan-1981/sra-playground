// Offline reference with addressed transitions separate from landings.
// State-space generation and coordinate inversion are independent.
import assert from 'node:assert/strict';

export function exact(s){
  const key=([x,y])=>x+s.cols*y;
  const first=key(s.from),end=key(s.goal),[a,b]=s.contacts.map(key);
  const holes=new Set(s.holes.map(key)),graph=new Map();
  for(let i=0;i<s.cols*s.rows;i++){
    if(holes.has(i))continue;
    const out=new Map();
    graph.set(i,out);
    for(let j=0;j<s.cols*s.rows;j++){
      if(holes.has(j)||i===j)continue;
      const dx=Math.abs(i%s.cols-j%s.cols),dy=Math.abs(Math.floor(i/s.cols)-Math.floor(j/s.cols));
      if(dx+dy!==1)continue;
      const there=j===a&&['two-way','forward'].includes(s.law)?b:
        j===b&&['two-way','backward'].includes(s.law)?a:j;
      out.set(j,there);
    }
  }
  const back=new Map([...graph].map(([i])=>[i,new Set()]));
  for(const [i,edges]of graph)for(const j of edges.values())back.get(j).add(i);
  const frontier=[end],cost=new Map([[end,0]]);
  for(const p of frontier)for(const i of back.get(p))if(!cost.has(i)){
    cost.set(i,1+cost.get(p));frontier.push(i);
  }
  const minimum=cost.get(first)??null,reachable=minimum!==null,within=reachable&&minimum<=s.budget;
  const choices=[...graph.get(first)].filter(([,v])=>cost.get(v)<s.budget).map(([k])=>k);
  function check(actions,visits){
    let at=first,left=s.budget,misses=0;
    for(const {d,p}of actions){
      assert(left>0&&at!==end&&d===6);
      let [u,v]=p;
      for(let i=0;i<(s.motion&3);i++)[u,v]=[v,63-u];
      if(s.motion>=4)v=63-v;
      const address=[...graph.get(at).keys()].find(i=>
        Math.abs(u-s.x-i%s.cols*8)<4&&Math.abs(v-s.y-Math.floor(i/s.cols)*8)<4);
      const next=graph.get(at).get(address)??at;
      if(address===undefined)misses++;
      visits?.push({at,address,next,displaced:address!==undefined&&next!==address});
      at=next;left--;
    }
    const credit=at===end;
    if(credit)assert(within&&actions.length>=minimum);
    return {credit,misses,left};
  }
  return {labels:{minimum,reachable,within,choices},check};
}
