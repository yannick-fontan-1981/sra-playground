// Independent finite reference. Enumerate physical states in the
// examiner. Neither the distances nor the feasibility labels can be
// observed by the child process.
import assert from 'node:assert/strict';

const loc=(s,[x,y])=>s.cols*y+x;
export function exact(s){
  const n=s.cols*s.rows,first=loc(s,s.from),goal=loc(s,s.goal);
  const ids=a=>new Set(a.map(t=>loc(s,t)));
  const a=ids(s.screens),b=ids(s.bridges),hole=ids(s.holes),change=ids(s.contacts);
  const table=new Map();
  for(let k=0;k<2*n;k++){
    const from=k%n,phase=k>=n,targets=[];
    for(let j=0;j<n;j++){
      if(hole.has(j))continue;
      const dx=Math.abs(from%s.cols-j%s.cols),dy=Math.abs(Math.floor(from/s.cols)-Math.floor(j/s.cols));
      if(dx+dy!==1)continue;
      if(!phase&&a.has(j)||phase&&s.law!=='release'&&b.has(j))continue;
      let next=phase;
      if(s.law==='alternate'||s.law==='reciprocal'&&change.has(j))next=!phase;
      if(s.law==='release'&&change.has(j))next=true;
      targets.push(j+(next?n:0));
    }
    table.set(k,targets);
  }
  const dist=new Map([[goal,0],[goal+n,0]]);
  let depth=0,more=true;
  while(more){
    more=false;
    for(const [k,list]of table)if(!dist.has(k)&&list.some(j=>dist.get(j)===depth)){
      dist.set(k,depth+1);more=true;
    }
    depth++;
    assert(depth<=2*n+1);
  }
  const minimum=dist.get(first)??null;
  const reachable=minimum!==null;
  const within=reachable&&minimum<=s.budget;
  const choices=table.get(first).filter(k=>dist.has(k)&&dist.get(k)<s.budget).map(k=>k%n);
  function check(actions){
    let state=first,misses=0,seen=0;
    for(const command of actions){
      assert(seen<s.budget&&state%n!==goal&&command.d===6);seen++;
      let [u,v]=command.p;
      for(let i=0;i<s.motion%4;i++)[u,v]=[v,63-u];
      if(s.motion>=4)v=63-v;
      const next=table.get(state).find(q=>{
        const z=q%n;
        return Math.abs(u-s.x-(z%s.cols)*8)<=3&&Math.abs(v-s.y-Math.floor(z/s.cols)*8)<=3;
      });
      if(next===undefined)misses++;
      else state=next;
    }
    const credit=state%n===goal;
    if(credit)assert(within&&minimum<=seen);
    return {credit,misses,left:s.budget-actions.length};
  }
  return {labels:{minimum,reachable,within,choices},check};
}
