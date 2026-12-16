// Private evaluator. Neither the table nor its generator is imported by the observer.
import { sha256Bytes } from '../../../../src/logos-engine/v6-hash.ts';
const keys=['teinte','forme','signe','halo'];
const compass=[[0,-1],[1,0],[0,1],[-1,0]];
const permute=xs=>xs.length ? xs.flatMap(x=>permute(xs.filter(y=>x!==y)).map(p=>[x,...p])) : [[]];
export const laws=keys.flatMap((a,i)=>keys.slice(i+1).flatMap(b=>
  permute(compass).map(table=>({a,b,table}))));

export function random(seed){
  let counter=0;
  return n=>parseInt(sha256Bytes(new TextEncoder().encode(seed+'/'+counter++)).slice(0,8),16)%n;
}
function shuffle(items,pick){
  for(let i=items.length-1;i>0;i--){
    const j=pick(i+1);
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}

export function controls(seed) {
  const pick=random(seed+'/controls');
  const combos=shuffle(Array.from({length:16},(_,i)=>i),pick);
  return combos.map((code,i)=>({
    id:'C'+String(i+1).padStart(2,'0'),
    features:Object.fromEntries(keys.map((k,j)=>[k,(code>>j)&1])),
  }));
}
export function move(law,control,[x,y]) {
  const f=control.features;
  const [dx,dy]=law.table[2*f[law.a]+f[law.b]];
  return [x+dx,y+dy];
}

// Carve a tree of corridors, with an exit at greatest depth. The depth
// independently certifies the shortest distance in this particular maze.
export function maze(seed){
  const pick=random(seed+'/maze');
  const side=11;
  const grid=Array.from({length:side},()=>Array(side).fill('#'));
  const start=[1+2*pick(5),1+2*pick(5)];
  let goal,distance=0;
  function carve(x,y,depth) {
    grid[y][x]='.';
    if(depth>distance){goal=[x,y];distance=depth;}
    for(const [dx,dy] of shuffle([...compass],pick)){
      const u=x+dx*2,v=y+dy*2;
      if(grid[v]?.[u]!=='#')continue;
      grid[y+dy][x+dx]='.';
      carve(u,v,depth+2);
    }
  }
  carve(...start,0);
  return {map:grid.map(line=>line.join('')),start,goal,distance};
}
