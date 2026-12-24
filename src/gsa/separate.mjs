// Connect each class without silently providing a connection between
// classes. Free transit regions count even if a route does not visit them.
import { bestFirst } from './best-first.ts';
import { adjacent } from './regular-network.mjs';

function graphOf(m){
  const component=new Map(),links=new Map();
  for(const p of m.floor){
    if(component.has(p))continue;
    const visited=new Set([p]),edges=new Set();
    for(const q of visited){
      component.set(q,p);
      for(const k of adjacent(q)){
        if(m.floor.has(k))visited.add(k);
        if(m.gates.has(k))edges.add(k);
      }
    }
    links.set(p,edges);
  }
  const joins=new Map();
  for(const p of m.gates){
    const targets=new Set([p]);
    for(const k of adjacent(p)){
      if(m.gates.has(k))targets.add(k);
      if(component.has(k))for(const q of links.get(component.get(k)))targets.add(q);
    }
    joins.set(p,targets);
  }
  return {component,links,joins};
}

function connect(links,joins,terminals,banned) {
  const todo=new Set(terminals);
  todo.delete(terminals[0]);
  const gates=[];
  const accessible=new Set(links.get(terminals[0]));
  while(todo.size){
    // Shortest further branch from the entire current tree. This does
    // not assume that a multi-terminal tree has minimum total length.
    const parent=new Map();
    const offer=(p,from)=>{
      if(!parent.has(p)&&!banned.has(p))parent.set(p,from);
    };
    for(const p of accessible)offer(p,null);
    let found=false;
    for(const [p] of parent){
      const hit=[...todo].filter(t=>links.get(t).has(p));
      if(!hit.length){
        for(const k of joins.get(p))offer(k,p);
        continue;
      }
      const path=[];
      for(let x=p;x!=null;x=parent.get(x))path.push(x);
      for(const q of path.reverse())if(!gates.includes(q))gates.push(q);
      for(const q of gates)for(const x of joins.get(q))if(!gates.includes(x))accessible.add(x);
      for(const t of hit)todo.delete(t);
      found=true;
      break;
    }
    if(!found)return;
  }
  return gates;
}

export function separate(m,groups,budget,limit=12000,isolate=true) {
  const {component,links,joins}=graphOf(m);
  const terminals=groups.map(g=>[...new Set(g.map(p=>component.get(p)))]);
  if(terminals.some(t=>!t.length||t.includes(undefined)))return;
  const sites=terminals.flat();
  if(new Set(sites).size!==sites.length)return;
  const forbidden=terminals.map(t=>new Set(sites.filter(x=>!t.includes(x)).flatMap(x=>[...links.get(x)])));
  const trees=new Map();
  function make(i,bans){
    const key=[i,...[...bans].sort()].join();
    if(!trees.has(key))trees.set(key,connect(links,joins,terminals[i],bans));
    return trees.get(key);
  }
  const paths=forbidden.map((b,i)=>make(i,b));
  if(!paths.every(Boolean))return;
  const price=s=>s.paths.reduce((v,x)=>v+x.length,0);
  const key=s=>s.forbidden.map(q=>[...q].sort().join()).join('/');
  function conflict({paths}){
    for(let i=0;i<paths.length;i++)for(let j=0;j<i;j++){
      for(const p of paths[i])for(const q of paths[j]){
        if(joins.get(p).has(q))return [[i,p],[j,q]];
      }
    }
  }
  const start={paths,forbidden};
  let result,expanded=0;
  const goal=s=>{
    if(price(s)>budget)return false;
    if(isolate&&conflict(s))return false;
    result={paths:s.paths,expanded,alternatives:trees.size};
    return true;
  };
  const branch=s=>{
    expanded++;
    return (conflict(s)??[]).flatMap(([i,p])=>{
      const forbidden=s.forbidden.slice();
      forbidden[i]=new Set(forbidden[i]).add(p);
      const paths=s.paths.slice();
      paths[i]=make(i,forbidden[i]);
      return paths[i]?[{pose:{paths,forbidden},price:0,step:[i,p]}]:[];
    });
  };
  bestFirst(start,key,price,goal,branch,1,limit);
  return result;
}
