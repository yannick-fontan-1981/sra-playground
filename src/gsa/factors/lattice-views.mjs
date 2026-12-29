// A site is a support in a three-axis structure. Its projection is an
// observation and can cover more than one physical address.
import {at,key} from './scene.mjs';
import {lifts,sample} from './lattice-projection.mjs';
import {visibleFaces,extension} from './lattice-faces.mjs';
import {pitch,radius,positions} from './lattice-sampling.mjs';
import {coarseIndex} from './variations/reciprocity.mjs';

const same=(a,b)=>a?.length===b?.length&&a.every((x,i)=>x===b[i]);
const cellsOf=sides=>sides.flatMap(t=>t.cells);
export const viewCounts=()=>({charts:0,cropped:0,ambiguous:0,rectangles:0,valid:0,remapped:0,rejected:0,
  admitted:0,requested:0,obscured:0,observed:0,separate:0,unknown:0,terminal:0,reordered:0,cut:0,restored:0,unseen:0,exchanged:0,distinct:0});
// W074. A partial fragment need not have the old centre of gravity.
// Preserve rival frames if the visible incidences do not separate them.
export function compatibleAxes({sides,bases}){
  if(sides.length!==3||sides.some(s=>!s.cells.length))return [];
  const result=new Map();
  for(const {basis}of bases)for(const axes of lifts(basis)){
    const read=sample(axes);
    if(!read||!sides.every((side,i)=>side.cells.every(p=>read(...p)===i)))continue;
    result.set(JSON.stringify(axes),axes);
  }
  return [...result.values()];
}
// Compare the displacement of exposed parts, independently for every
// face. Hidden and unresolved parts do not vote against a rigid motion.
export function testDisplacement(parts,delta){
  const seen=new Set(),separate=new Set();
  for(const {axis,before,after}of parts){
    if(!before||!after)continue;
    seen.add(axis);
    if(!same(at(before,delta),after))separate.add(axis);
  }
  return {examined:seen.size,separated:separate.size,
    status:separate.size?'separate':seen.size<2?'unknown':'joint'};
}
export function inspectStep(input,layers,next,prior,s){
  if(!s||!prior||!layers.length||next.from==null)return {status:'unknown'};
  const parent=layers[next.from],delta=input.axes[next.axis];
  const before=visibleFaces(input,layers),after=visibleFaces(input,layers.concat(next));
  const parts=[],{zoom}=input.model;
  for(const part of before.values()){
    if(!same(part.owner,parent.cell))continue;
    const p=at(part.point,delta),q=after.get(key(p));
    if(!q||q.axis!==part.axis||!same(q.owner,next.cell))continue;
    const [x,y]=p.map(v=>v*zoom);
    const c=s.rows[y]?.[x];
    if(prior.rows[part.point[1]*zoom]?.[part.point[0]*zoom]!==part.c)continue;
    if(c==null)continue;
    // The same pigment at the same relative position is the test.
    // Another appearance is a failed prediction, not a new object ID.
    if(c!==q.c)return {status:'separate',axis:q.axis};
    parts.push({axis:part.axis,before:part.point,after:q.point});
  }
  return testDisplacement(parts,delta);
}
// W075. Determine a role from the exposed support just before a command.
// Sharing a colour does not establish ownership of an input.
export function addressOptions(input,placed,cell,visible=visibleFaces(input,placed)){
  const possibilities=[];
  for(const hit of visible.values()){
    const t=extension(input,placed,hit);
    if(!t?.fits||!same(t.cell,cell))continue;
    const parent=placed[t.from],mean=input.model.sides[t.axis].mean;
    const distance=t.p.reduce((cost,v,i)=>cost+(v-mean[i]-parent.origin[i])**2,0);
    possibilities.push({t,distance});
  }
  return possibilities.sort((a,b)=>a.distance-b.distance).map(q=>q.t);
}
export function retarget(input,path){
  if(!path.length)return;
  const placed=[path[0]],replaced=[];
  for(const desired of path.slice(1)){
    const seen=visibleFaces(input,placed);
    const guess=extension(input,placed,seen.get(key(desired.p)));
    if(guess?.fits&&same(guess.cell,desired.cell)&&same(guess.origin,desired.origin)){
      placed.push(guess.from===desired.from&&guess.axis===desired.axis?desired:guess);continue;
    }
    const alternative=addressOptions(input,placed,desired.cell,seen).find(t=>same(t.origin,desired.origin));
    if(!alternative)return;
    replaced.push({step:placed.length,from:desired.p,to:alternative.p});
    placed.push(alternative);
  }
  return {placed,replaced};
}
// W076. Factor horizontal and vertical sampling. No fine distinction
// is licensed when different signatures have the same coarse address.
export function resolutionGroups(points,size){
  const rows=new Map();
  for(const {p,signature}of points){
    const address=key(p.map((x,i)=>coarseIndex(x,size[i])));
    const old=rows.get(address);
    if(!old)rows.set(address,{address,signatures:new Set([signature])});
    else old.signatures.add(signature);
  }
  return [...rows.values()].map(({address,signatures})=>({address,distinct:signatures.size,
    value:signatures.size===1?signatures.values().next().value:undefined}));
}
export function* unequalReadings(input,sizes=[1,2,3,4],counts){
  const [w,h]=radius(input.axes),[dx,dy]=pitch(input.axes);
  if(!dx||!dy)return;
  const {a,b}=input.target;
  for(const sx of sizes)for(const sy of sizes){
    if(sx===sy||!Number.isInteger(sx)||!Number.isInteger(sy)||sx<1||sy<1||
       (a+1)*sx<=2*w||(b+1)*sy<=2*h)continue;
    for(let x=0;x<sx;x++)for(let y=0;y<sy;y++){
      if(counts)counts.rectangles++;
      const c=positions(input,[sx,sy],[sx/2+x,sy/2+y]);
      if(!c)continue;
      if(counts)counts.valid++;
      yield c;
    }
  }
}
// W077. A completed silhouette need not contain every working position.
// Retain the origin of the first obstruction, including temporary tools.
export function workingSet(steps){
  const swept=new Map();
  for(const [stage,s]of steps.entries())for(const p of [...s.cells,...s.access??[]]){
    const point=at(s.shift,p),id=key(point);
    if(!swept.has(id))swept.set(id,{point,stage});
  }
  return [...swept.values()];
}
export function fitOrigins(model,steps){
  const [l,u,r,b]=model.board,footprint=workingSet(steps);
  const fits=model.anchors.map(origin=>{
    let margin=Infinity;
    for(const {point,stage}of footprint){
      const p=at(origin,point),[x,y]=p;
      const left=Math.min(x-l,y-u,r-x,b-y);
      if(left<=0||model.reserved?.has(key(p)))return {origin,stage,blocked:p};
      margin=Math.min(margin,left);
    }
    return {origin,margin};
  });
  const good=fits.filter(t=>!t.blocked).sort((a,b)=>b.margin-a.margin);
  return {choice:good[0]?.origin,fits};
}
export function workspace(input,state,shifts){
  const cells=cellsOf(input.model.sides);
  return fitOrigins(input.model,state.map((t,i)=>({
    shift:shifts[i],cells,access:i?[t.contact.map((v,j)=>v+shifts[t.parent][j]-shifts[i][j])]:[]
  })));
}
