// A command addresses an exposed face of a particular lattice cell.
// A second use of the same screen coordinates can mean something else.
import {at,key} from './scene.mjs';
import {paintLayers,diffLayers} from './opaque-layers.mjs';
import {radius} from './lattice-sampling.mjs';
import {sameSequence} from './collections.mjs';

// The continuous projection omits some rasterised border pixels. Use
// repeated supports, not the target drawing, to identify those samples.
export function contour(input,s){
  const {anchors,zoom,board,paper,sides}=input.model;
  const [l,u,r,b]=board,seen=new Set();
  for(const side of sides)for(const cell of side.cells){
    for(const dir of [[1,0],[-1,0],[0,1],[0,-1]]){
      const p=at(cell,dir);
      if(input.sample(...p)!=null)continue;
      const samples=anchors.map(a=>at(a,p)).filter(([x,y])=>x>l&&x<r&&y>u&&y<b)
        .map(([x,y])=>s.rows[y*zoom]?.[x*zoom]);
      if(samples.length>=2&&samples[0]!=null&&samples[0]!==paper&&samples.every(c=>c===samples[0]))
        seen.add(key(p));
    }
  }
  return seen;
}
export const masks=(input,x,y)=>input.sample(x,y)!=null||!!input.contour?.has(key([x,y]));
export function clearance([x,y],[l,u,r,b],[w,h]){
  return Math.min(x-w-l,y-h-u,r-x-w,b-y-h);
}

export function visibleFaces(input,layers){
  return paintLayers(layers,{
    depth:t=>t.depth,
    covers:({origin:[u,v]},[x,y])=>masks(input,x-u,y-v),
    *paint({origin,cell}){
      for(const [axis,side]of input.model.sides.entries())
        for(const delta of side.cells)yield {point:at(origin,delta),axis,c:side.ink,owner:cell};
    }
  }).visible;
}
export function faceColors(visible){
  const colors=new Map();
  for(const [k,{point,c}]of visible)colors.set(k,[...point,c]);
  return colors;
}
export function extension(input,layers,hit){
  if(!hit)return;
  const from=layers.findIndex(t=>sameSequence(t.cell,hit.owner));
  if(from<0)return;
  const parent=layers[from],{axis,point:p}=hit;
  const cell=input.space.step(parent.cell,axis);
  if(layers.some(t=>sameSequence(t.cell,cell)))return;
  const origin=at(parent.origin,input.axes[axis]),depth=parent.depth+1;
  if(layers.some(t=>sameSequence(t.origin,origin)&&t.depth>=depth))return;
  const fits=clearance(origin,input.model.board,radius(input.axes))>0;
  return {cell,origin,p,depth,from,axis,ink:hit.c,fits};
}
function accessible(input,layers,seen){
  const t=layers.at(-1);
  if(!t)return [];
  const choices=[];
  for(const [axis,side]of input.model.sides.entries()){
    const eligible=[];
    for(const delta of side.cells){
      const hit=seen.get(key(at(t.origin,delta)));
      if(hit?.axis!==axis||!sameSequence(hit.owner,t.cell))continue;
      const step=extension(input,layers,hit);
      if(!step)continue;
      const cost=delta.reduce((n,x,j)=>n+(x-side.mean[j])**2,0);
      eligible.push({cost,step});
    }
    eligible.sort((a,b)=>a.cost-b.cost);
    if(eligible.length)choices.push(eligible[0].step);
  }
  return choices;
}
export function faceTests(input,layers,step){
  const under=visibleFaces(input,layers),after=layers.concat(step);
  const over=visibleFaces(input,after);
  const {hidden,changed,ambiguous}=diffLayers(under,over);
  const h=under.get(key(step.p)),target=extension(input,layers,h);
  const verified=layers.length?target&&sameSequence(target.cell,step.cell):!h;
  if(!verified)return;
  const again=extension(input,after,over.get(key(step.p)));
  const missing=layers.filter(t=>![...over.values()].some(u=>sameSequence(t.cell,u.owner)));
  const revisit=layers.find(t=>sameSequence(t.origin,step.origin));
  const restore=[...changed.map(t=>t.under),...hidden];
  return {previous:h?{owner:h.owner,axis:h.axis}:null,repeat:again??null,
    alternatives:accessible(input,after,over),restore:restore.length,witness:restore[0]??null,
    changed:changed.length,ambiguous:ambiguous.length,hidden:missing.map(t=>t.cell),
    collision:revisit?.cell??null};
}
