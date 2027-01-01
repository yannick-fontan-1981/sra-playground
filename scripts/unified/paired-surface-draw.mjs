// Exclude every previous signed geometry, treating the two endpoints
// symmetrically. U754 always has two nonempty extra families of sites.
import assert from 'node:assert/strict';
import {shape} from './access-arcade-draw.mjs';
import {random,sha} from './continuing-draw.mjs';
import {laws,example} from './paired-surface.mjs';

export const families=['return','shortcut','detour','ambiguous'];
const list=n=>Array.from({length:n},(_,i)=>i);
function layout(r,name){
  const cols=7,rows=r.pick([5,6,7]);
  const d=3+r.take(2),y=1+r.take(rows-2);
  const p=[d,y],from=[1,y],goal=[6,r.pick([y,r.take(rows)])];
  const others=list(rows).filter(v=>v!==y);
  const endpoint=[name==='shortcut'?5:r.pick([0,1]),r.pick(others)];
  const openings=[y];
  if(name==='detour')openings.push(r.pick(others));
  const holes=others.filter(i=>!openings.includes(i)).map(i=>[d,i]);
  const room=list(cols*rows).map(i=>[i%cols,Math.floor(i/cols)]).filter(([x,v])=>
    x!==d&&v!==y&&[from,goal,endpoint].every(([a,b])=>a!==x||b!==v));
  const free=r.shuffle(room);
  const decoys=name==='ambiguous'?[free.pop()]:[];
  holes.push(...free.slice(0,1+r.take(3)));
  return {cols,rows,from,goal,holes,contacts:[p,endpoint],screens:[],bridges:[],decoys,
    budget:r.pick([10,14,18]),merge:r.bit()};
}
function views(r){
  const rot=r.take(8),style=r.take(2);
  return [0,1].map(i=>({motion:i?(rot+1+r.take(7))%8:rot,
    style:style^i,x:7+r.take(3),y:7+r.take(3),inks:r.shuffle(list(16)).slice(0,9)}));
}
export function draw(seed){
  assert.match(seed,/^[a-f0-9]{40}$/);
  const occupied=new Set([shape(example())]),out=[];
  for(const family of families)for(const j of list(10)){
    const r=random([seed,'two-places',family,j]);
    let body,form,attempts=0;
    do{
      assert(++attempts<=512);
      body=layout(r,family);
      form=shape(body);
    }while(occupied.has(form));
    occupied.add(form);
    out.push({index:out.length,family,body,drawings:views(r),signature:sha(form),attempts});
  }
  return out;
}
export function tasks(bases){
  return bases.flatMap(({index,family,body,drawings})=>laws.flatMap(law=>drawings.map((d,view)=>({
    index,family,law,view,spec:{...body,...d,law}
  }))));
}
export const demo=()=>[{index:0,family:'demo',body:example(),
  drawings:[{motion:0,style:0},{motion:5,style:1}]}];
