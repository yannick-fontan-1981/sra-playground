// A command addresses an exposed face of a particular lattice cell.
// A second use of the same screen coordinates can mean something else.
import {at,key} from './scene.mjs';
import {refusal,projected} from './admission.mjs';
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

// Distinct roots need not share a depth origin. Derive candidate
// directions from the projection. No fixed image axis is privileged.
export const rootOrders=input=>['local','earlier','later',...input.axes.flatMap((_,i)=>[i+1,-i-1])];
function ranking(input,layers,order){
  if(order==null||order==='local')return;
  const grade=new Map();
  for(const [j,t]of layers.entries()){
    const source=layers[t.from];
    if(t.from!=null&&grade.has(source)){grade.set(t,grade.get(source));continue}
    if(order==='earlier'||order==='later')grade.set(t,order==='earlier'?-j:j);
    else{
      const axis=input.axes[Math.abs(order)-1];
      grade.set(t,Math.sign(order)*(axis[0]*t.origin[0]+axis[1]*t.origin[1]));
    }
  }
  return (a,b)=>grade.get(a)-grade.get(b)||a.depth-b.depth;
}
export function visibleFaces(input,layers,order){
  return paintLayers(layers,{
    depth:t=>t.depth,compare:ranking(input,layers,order),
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
const layered=projected(t=>t.cell,t=>t.origin);
export function extension(input,layers,hit){
  if(!hit)return;
  const from=layers.findIndex(t=>sameSequence(t.cell,hit.owner));
  if(from<0)return;
  const parent=layers[from],{axis,point:p}=hit;
  const cell=input.space.step(parent.cell,axis);
  const origin=at(parent.origin,input.axes[axis]),depth=parent.depth+1;
  if(refusal(layers,{cell,origin,depth},layered))return;
  const fits=clearance(origin,input.model.board,radius(input.axes))>0;
  return {cell,origin,p,depth,from,axis,ink:hit.c,fits};
}
// Rebind a public coordinate after changing an earlier intervention.
// A newly exposed seed can have the same projection at a different depth.
export function rebind(input,layers,p,reference,order){
  const seen=visibleFaces(input,layers,order),hit=seen.get(key(p));
  if(hit){
    const step=extension(input,layers,hit);
    return step?.fits?step:undefined;
  }
  if(layers.some(t=>masks(input,p[0]-t.origin[0],p[1]-t.origin[1])))return;
  const choices=input.model.anchors.filter(([u,v])=>input.model.sides.some(face=>
    face.cells.some(([x,y])=>x+u===p[0]&&y+v===p[1])));
  if(choices.length!==1)return;
  const [origin]=choices;
  const cell=input.space.cell(origin.map((x,j)=>x-reference[j]),0);
  if(!cell||layers.some(t=>sameSequence(t.cell,cell)))return;
  return {cell,origin,p,depth:0};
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

// An independent extension from two seeds with intersecting images can
// separate projected depth, insertion order and root position.
export function* crossingSeeds(input){
  const {anchors,sides}=input.model;
  const mark=anchor=>at(anchor,sides[0].p);
  for(const a of anchors){
    const left=rebind(input,[],mark(a),a);
    if(!left)continue;
    for(const b of anchors)if(!sameSequence(a,b)){
      const right=rebind(input,[left],mark(b),a);
      if(!right||right.depth)continue;
      const seeds=[left,right];
      for(const seed of seeds)for(const side of sides){
        const t=rebind(input,seeds,at(seed.origin,side.p),a);
        if(!t?.depth)continue;
        const layers=seeds.concat(t);
        const diff=diffLayers(visibleFaces(input,layers,'earlier'),visibleFaces(input,layers,'later'));
        if(!diff.changed.length&&!diff.hidden.length&&!diff.newly.length)continue;
        yield layers;
      }
    }
  }
}
