import {reserve} from '../exclusive-resources.ts';

// Necessary relaxation of one simple path with two specified ends.
// Each remaining site must receive exactly one incoming edge. A perfect
// matching may contain disconnected cycles, so it never licenses a move.
export function reserveRoute(edges,start,goal,open){
  if(start===goal||open.has(start)||!open.has(goal)||open.size>128)return;
  const columns=[...open],sources=[start,...columns.filter(i=>i!==goal)];
  const index=new Map(columns.map((i,k)=>[i,k]));
  const rows=sources.map(i=>[...new Set(edges[i].filter(t=>t.to!==i&&open.has(t.to)).map(t=>index.get(t.to)))]);
  const table=reserve(rows,columns.length);
  const facts=({rows,slots})=>({needs:rows.map(j=>sources[j]),offers:slots.map(k=>columns[k])});
  if(!table.exact)return {impossible:facts(table.witness())};
  let refused=0,example;
  const supported=edges.slice();
  for(const [r,i] of sources.entries()){
    supported[i]=edges[i].filter(({to})=>{
      if(to===i||!open.has(to))return false;
      const j=index.get(to);
      if(table.allowed(r,j))return true;
      refused++;
      example??={from:i,to,...facts(table.shortage(r,j))};
      return false;
    });
  }
  return {supported,refused,example};
}
