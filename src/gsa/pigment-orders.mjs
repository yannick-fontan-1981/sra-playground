import {affected,applyInk,changed,solved} from './pigment-graph.mjs';

function paint(m,s,seed,ink,rule,path){
  if(s.ink!==ink){
    path.push({select:ink});
    s={...s,ink};
  }
  const op={seed};
  path.push(op);
  return applyInk(m,s,op,rule);
}
function gains(m,s,z){
  let n=0;
  for(const i of changed(s,z))n+=Number(z.values[i]===m.need[i])-Number(s.values[i]===m.need[i]);
  return n;
}
// A setting can connect otherwise disjoint applications. Count their
// distinct components, not the number of neighbouring pixels.
export function relays(m,s,rule){
  const candidates=[];
  for(const [seed,t] of m.regions.entries()){
    if(t.kind==='preserve')continue;
    for(const ink of new Set(t.neighbors.map(i=>s.values[i]))){
      if(s.values[seed]===ink||m.need[seed]===ink||!m.wells.some(w=>w.value===ink))continue;
      const z=applyInk(m,{...s,ink},{seed},rule);
      if(changed(s,z).some(i=>m.regions[i].kind==='preserve'))continue;
      const sets=new Map();
      for(const j of t.neighbors)if(s.values[j]===ink&&m.need[j]!==ink){
        const merged=affected(m,z.values,j,rule).join();
        if(!sets.has(merged))sets.set(merged,new Set());
        sets.get(merged).add(affected(m,s.values,j,rule).join());
      }
      const saved=[...sets.values()].reduce((a,v)=>a+v.size-1,0);
      if(saved>0)candidates.push({seed,ink,saved});
    }
  }
  return candidates.sort((a,b)=>b.saved-a.saved);
}
function direct(m,s,rule,stats){
  // In the two class-preserving hypotheses the states reached after
  // completing a set of colors are independent of their order.
  const cache=new Map();
  function visit(q){
    if(solved(m,q))return [];
    const key=q.values.join()+'/'+q.ink;
    if(cache.has(key))return cache.get(key);
    cache.set(key,undefined);
    stats.states++;
    let best;
    for(const ink of new Set(m.need.filter((v,i)=>v!==q.values[i]))){
      if(!m.wells.some(t=>t.value===ink))continue;
      let z=q;
      const path=[];
      for(const [i,v] of m.need.entries())if(ink===v&&v!==z.values[i]){
        const next=paint(m,z,i,v,rule,path);
        if(rule==='connected'&&gains(m,z,next)<1){z=undefined;break}
        z=next;
      }
      if(!z||path.length>=best?.length)continue;
      const tail=visit(z);
      if(tail&&(!best||path.length+tail.length<best.length))best=path.concat(tail);
    }
    cache.set(key,best);
    return best;
  }
  return visit(s);
}
export function pigmentOrder(m,start,rule='filtered',borrow=true){
  const stats={states:0,arrangements:0};
  const plain=direct(m,start,rule,stats);
  let path=plain,loans=[];
  const options=borrow?relays(m,start,rule).slice(0,8):[];
  function branch(s,prefix,used,from){
    if(used.length>=3)return;
    for(let i=from;i<options.length;i++){
      const t=options[i];
      if(s.values[t.seed]===t.ink)continue;
      const ops=prefix.slice(),z=paint(m,s,t.seed,t.ink,rule,ops);
      const subset=used.concat(t);
      stats.arrangements++;
      const finish=direct(m,z,rule,stats);
      if(finish&&(!path||ops.length+finish.length<path.length)){
        path=ops.concat(finish);
        loans=subset;
      }
      branch(z,ops,subset,i+1);
    }
  }
  branch(start,[],[],0);
  if(path)return {path,loans,plain:plain?.length??null,stats};
}
