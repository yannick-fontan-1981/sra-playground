import {actions,advance,initial,credit} from './pulse-world.mjs';

// Coordinates and colours stay fixed in one pair. This key is injective
// on the visible raster of each variant. A delayed pulse is not painted.
export const visible=s=>s.units.join('')+'/'+s.free.join('');
export const exact=s=>visible(s)+'/'+s.pending;

// Complete finite graph of states reachable from the opening. This is an
// examiner computation. Terminal positions have no outgoing commands.
export function fullInformation(world){
  const open=initial(world),root={s:open,id:0,incoming:[],edges:[],distance:Infinity};
  const queue=[root],nodes=new Map([[exact(open),root]]);
  const menu=actions(world),ends=[];
  for(const vertex of queue){
    if(credit(world,vertex.s)){
      ends.push(vertex);vertex.distance=0;
      continue;
    }
    for(const act of menu){
      const s=advance(world,vertex.s,act),k=exact(s);
      if(!nodes.has(k)){
        const v={s,id:queue.length,incoming:[],edges:[],distance:Infinity};
        if(v.id>=20000)throw Error('Graph outside declared domain');
        nodes.set(k,v);
        queue.push(v);
      }
      const after=nodes.get(k);
      after.incoming.push(vertex);
      vertex.edges.push(after);
    }
  }
  for(const x of ends)for(const v of x.incoming)if(v.distance>x.distance+1){
    v.distance=x.distance+1;
    ends.push(v);
  }
  return {nodes,root,menu};
}

const finite=v=>Number.isFinite(v)?v:null;

// Existence of a policy with a common prefix, given the announced set
// of possible dynamics. This does not give the player those possibilities.
// Each call is within an opening class, with the same physical contacts.
// A single remaining world still needs a physically feasible continuation.
export function informedPair(worlds){
  const tables=worlds.map(fullInformation);
  const {menu}=tables[0],directions=menu.map((_,i)=>i);
  if(tables.some(t=>t.menu.length!==menu.length||visible(t.root.s)!==visible(tables[0].root.s))||
    worlds.some(w=>w.budget!==worlds[0].budget))throw Error('Unpaired openings');
  const roots=tables.map(t=>t.root),bank=new Map();
  function wins(nodes,left){
    if(!nodes.length)return true;
    if(nodes.some(x=>x.distance>left))return false;
    if(nodes.length===1||nodes.every(x=>!x.distance))return true;
    if(!left)return false;
    // Index within the pair is retained. Never identify two vertices
    // just because they have the same position in separate BFS queues.
    if(nodes.length>2)throw Error('Only pairs declared');
    const id=nodes.map(x=>x.id).join(',')+'/'+left;
    if(!bank.has(id))bank.set(id,directions.some(i=>survives(nodes,left,i)));
    return bank.get(id);
  }
  function survives(nodes,left,i){
    if(left<1)return false;
    const after=nodes.map(v=>v.edges[i]).filter(x=>x&&x.distance!==0);
    for(const group of Map.groupBy(after,x=>visible(x.s)).values())
      if(!wins(group,left-1))return false;
    return true;
  }
  const budget=worlds[0].budget;
  const first=(nodes,left)=>menu.filter((a,i)=>survives(nodes,left,i));
  const full=roots.map((x,i)=>({
    states:tables[i].nodes.size,min:finite(x.distance),possible:x.distance<=budget,first:first([x],budget)
  }));
  const common=first(roots,budget),possible=common.length>0;
  let shortest=null;
  if(possible){
    for(let k=1;k<=budget;k++)if(wins(roots,k)){shortest=k;break}
  }
  return {tables,full,public:{common,possible,shortest,alternatives:worlds.length,
    incompatible:!possible&&full.every(v=>v.possible)}};
}
