// C examiner. Neither the target nor the rule is encoded in a request.
// The board contains separated panels. An address in the neighbourhood
// of a miniature is an actuator. A coloured mark is a visible offset.
import assert from 'node:assert/strict';

export const ring=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
const key=(x,y)=>x+' '+y;
export const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export const sites=panels=>panels.flatMap(({x,y})=>ring.map(([u,v])=>[x+u,y+v]));
export function geometry(world,skin){
  const {zoom,z,pad,origin:[a,b]}=skin;
  const step=3*zoom+pad;
  assert([1,2].includes(zoom)&&Number.isInteger(pad)&&pad>0);
  assert(z.length===6&&z.every(t=>Number.isInteger(t)&&t>=0&&t<16)&&new Set(z).size===z.length);
  const position=([x,y])=>[a+step*x,b+step*y];
  const points=sites(world.panels).map(position);
  const centres=world.panels.map(t=>position([t.x,t.y]));
  const raw=points.concat(centres);
  assert.equal(new Set(raw.map(p=>key(...p))).size,raw.length);
  assert(raw.flat().every(v=>Number.isInteger(v)&&v>=0&&v+3*zoom<=64));
  return {points,centres};
}
export function display(world,skin,values=world.start){
  const {zoom,z}=skin,{points,centres}=geometry(world,skin);
  const img=Array.from({length:64},()=>Array(64).fill(z[0]));
  function tile([x,y],value,size,dx=0,dy=0){
    for(let k=0;k<size;k++)img[y+dy*zoom+k].fill(value,x+dx*zoom,x+dx*zoom+size);
  }
  for(const [i,{base,tokens}]of world.panels.entries()){
    tile(centres[i],z[1+base],zoom,1,1);
    for(const [j,[u,v]]of ring.entries())tile(centres[i],z[3+tokens[j]],zoom,1+u,1+v);
  }
  for(const [i,p]of points.entries()){
    tile(p,z[1+values[i]],3*zoom);
    for(const [u,v]of world.marks[i])tile(p,z[5],zoom,u+1,v+1);
  }
  return img;
}
export function address(world,skin,command){
  assert(command.d===6&&command.p.length===2&&command.p.every(Number.isInteger));
  const [u,v]=command.p,n=3*skin.zoom;
  return geometry(world,skin).points.findIndex(([x,y])=>x<=u&&u<x+n&&y<=v&&v<y+n);
}
export function effects(world,scope){
  assert(['contact','both','remote'].includes(scope));
  const points=sites(world.panels);
  const id=new Map(points.map(([x,y],i)=>[key(x,y),i]));
  return points.map(([x,y],i)=>{
    const marks=world.marks[i];
    if(!marks.length||scope==='contact')return [i];
    const result=scope==='both'?[i]:[];
    for(const [u,v]of marks){
      const j=id.get(key(x+u,y+v));
      if(j!==undefined)result.push(j);
    }
    return result.sort((a,b)=>a-b);
  });
}
export function apply(state,columns,op){
  const out=state.slice();
  if(op>=0)for(const i of columns[op])out[i]=1-state[i];
  return out;
}
export function validate(world,rules){
  assert(world.panels.length>=1&&world.panels.length<=4);
  const n=8*world.panels.length;
  const bits=(v,m)=>v.length===m&&v.every(q=>q===0||q===1);
  assert(bits(world.start,n)&&world.marks.length===n);
  for(const {tokens,base}of world.panels)assert(bits(tokens,8)&&bits([base],1));
  for(const mark of world.marks){
    assert(mark.length<=3&&mark.every(t=>ring.some(q=>same(t,q))));
    assert.equal(mark.length,new Set(mark.map(t=>key(...t))).size);
  }
  assert(Number.isInteger(world.limit)&&world.limit>=1&&world.limit<=24);
  assert.equal(rules.length,2);
  for(const {goal,scope}of rules){
    assert(bits(goal,n)&&!same(goal,world.start));
    const columns=effects(world,scope);
    for(const [i,col]of columns.entries())
      assert(col.every(j=>Math.floor(i/8)===Math.floor(j/8)));
  }
  assert(same(rules[0].goal,rules[1].goal)||rules[0].scope===rules[1].scope);
}
