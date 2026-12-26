// Off-line paired interventions. A student gets only the raster, the
// availability of undo/reset, the click menu and the chargeable budget.
import assert from 'node:assert/strict';
export const laws=['cyclic','saturating','reassigned'];
export const views=['one','three'];
export const budget=18;
const indices=n=>Array.from({length:n},(_,i)=>i);
function generator(seed){
  assert(Number.isSafeInteger(seed)&&seed>=0&&seed<2**32);
  let x=seed;
  return size=>{
    x=(Math.imul(1664525,x)+1013904223)>>>0;
    return Math.floor(x/2**32*size);
  };
}
function shuffled(n,roll){
  const a=indices(n);
  for(let i=n-1;i>0;i--){
    const j=roll(i+1);
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
const start=t=>({values:t.initial,used:0});
const won=(t,s)=>t.capacity.every((c,i)=>s.values[i]===c);
function move(t,law,s,i){
  if(i<0||s.used&(1<<i))return s;
  const values=s.values.slice();
  for(const sign of t.controls[i][t.channel]){
    const j=t.assignment?.[i]?.[sign]??(law==='reassigned'?(sign+1)%values.length:sign);
    if(values[j]<t.capacity[j])values[j]++;
    else if(law!=='saturating')values[j]=0;
  }
  return {values,used:s.used|(1<<i)};
}
// Dynamic enumeration for a reference policy choosing uniformly among
// remaining controls. Absorb successes. This reference knows what the
// controls are. Unlike the pilots, it does not backtrack.
export function census(t,law){
  let layer=[{s:start(t),mass:1}],probability=0,distance=null;
  for(let k=0;k<t.controls.length;k++){
    const next=new Map();
    for(const {s,mass} of layer)for(const i of indices(t.controls.length)){
      if(s.used&(1<<i))continue;
      const z=move(t,law,s,i),p=mass/(t.controls.length-k);
      if(won(t,z)){probability+=p;distance??=k+1;continue}
      const v=next.get(z.used)??{s:z,mass:0};
      v.mass+=p;next.set(z.used,v);
    }
    layer=[...next.values()];
  }
  assert(Math.abs(layer.reduce((n,r)=>n+r.mass,probability)-1)<1e-8);
  return {distance,probability:Math.min(1,probability)};
}
export function make(seed){
  const roll=generator(seed);
  for(let trial=0;trial<2048;trial++){
    const size=3+roll(2);
    const capacity=indices(size).map(()=>1+roll(3));
    if(new Set(capacity).size===1)continue;
    const initial=capacity.map(c=>roll(c));
    const palette=shuffled(16,roll);
    const controls=indices(6+roll(3)).map(()=>indices(3).map(()=>indices(1+roll(3)).map(()=>roll(size))));
    const channel=roll(3),orientation=roll(8),order=shuffled(size,roll);
    const t={controls,channel,capacity,initial,palette,orientation,order};
    const stats=laws.map(l=>census(t,l));
    if(!stats.every(r=>r.distance>=2&&r.distance<=5))continue;
    if(Math.abs(stats[0].probability-stats[1].probability)<1e-10)continue;
    return {...t,stats};
  }
  throw Error('No eligible trial');
}
function at(t,x,y){
  if(t.orientation&1)[x,y]=[y,x];
  if(t.orientation&2)x=63-x;
  if(t.orientation&4)y=63-y;
  return [x,y];
}
const origin=i=>[21+(i%2)*21,5+Math.floor(i/2)*14];
function layout(t,view){
  const channels=view==='one'?[t.channel]:[0,1,2];
  return t.controls.map((parts,i)=>{
    const [ox,y]=origin(i);
    return {x:ox+(3-channels.length)*3,y,w:1+6*channels.length,h:9,parts:channels.map(j=>parts[j])};
  });
}
function render(t,cards,s){
  const rows=indices(64).map(()=>Array(64).fill(t.palette[0]));
  function tile(x,y,w,h,k){
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
      const [u,v]=at(t,i,j);
      rows[v][u]=t.palette[k];
    }
  }
  for(const [pos,k] of t.order.entries()){
    for(let j=0;j<t.capacity[k];j++){
      const x=1+6*j,y=4+14*pos;
      tile(x,y,5,5,k+3);
      if(j<s.values[k])tile(x+2,y+2,1,1,0);
      else tile(x+1,y+1,3,3,0);
    }
  }
  for(const [i,{x,y,w,h,parts}] of cards.entries()){
    if(s.used&(1<<i))continue;
    tile(x,y,w,h,1);
    for(const [j,signs] of parts.entries()){
      tile(x+1+j*6,y+1,5,7,2);
      for(const [d,k] of signs.entries())tile(x+3+j*6,y+2+2*d,1,1,k+3);
    }
  }
  return rows;
}
export function materialize(t,view,law){
  assert(laws.includes(law)&&views.includes(view));
  const history=[start(t)],cards=layout(t,view);
  let left=budget;
  function observe(){
    const s=history.at(-1);
    return {rows:render(t,cards,s),left,ids:[6],canUndo:history.length>1,won:won(t,s)};
  }
  function send({d,point}){
    const prior=history.at(-1);
    assert(left>0&&!won(t,prior));
    if(d==='undo'){assert(history.length>1);history.pop()}
    else if(d==='reset')history.length=1;
    else{
      assert.equal(d,6);
      assert.equal(point.length,2);
      assert(point.every(k=>Number.isInteger(k)&&k>=0&&k<64));
      const i=cards.findIndex(({x,y,w,h})=>{
        const a=at(t,x,y),b=at(t,x+w-1,y+h-1);
        return point.every((v,k)=>v>=Math.min(a[k],b[k])&&v<=Math.max(a[k],b[k]));
      });
      history.push(move(t,law,prior,i));
    }
    left--;
    return observe();
  }
  return {observe,send};
}
