// Interpret a marked surface as a candidate allocation problem. A
// destination can be a single seat or an entire side with a shared sign.
// All positions are relative to the inferred field, with no palette prior.
import {fields,neighbor,recesses} from './cell-field.mjs';

const axes=[1,2,3,4];
function patches(g,available){
  const cells=new Set(available),list=[];
  for(const i of cells){
    const color=g.values[i],body=[i];
    cells.delete(i);
    let x=g.w,y=g.h,r=-1,b=-1;
    for(const p of body){
      const u=p%g.w,v=p/g.w|0;
      if(x>u)x=u;if(r<u)r=u;if(y>v)y=v;if(b<v)b=v;
      for(const d of axes){
        const next=neighbor(g,p,d);
        if(g.values[next]===color&&cells.delete(next))body.push(next);
      }
    }
    list.push({body,color,x,y,w:r+1-x,h:b+1-y});
  }
  return list;
}
const rect=(g,x,y,w,h)=>Array.from({length:w*h},(_,i)=>x+i%w+g.w*(y+(i/w|0)));
function obstacles(g,parts){
  const hazards=[],marked=new Set();
  for(const {x,y,w,h,body,color}of parts){
    if(w<3||h<3||body.length!==w*h-1)continue;
    const box=rect(g,x,y,w,h);
    const label=box.find(j=>g.values[j]!==color);
    if(g.values[label]===g.ground||g.values[label]===g.outside)continue;
    if(!parts.some(p=>p.body.length===1&&p.body[0]===label))continue;
    for(const p of box)marked.add(p);
    const u=2*(label%g.w-x)+1-w,v=2*((label/g.w|0)-y)+1-h;
    hazards.push({x,y,w,h,color,ink:g.values[label],offsetX:Math.abs(u),offsetY:Math.abs(v),
      dx:Math.sign(u),dy:Math.sign(v)});
  }
  return {hazards,marked};
}

export function fieldModel(view,{expand=false}={}){
  const {sides,values,ground,marks,outside}=view;
  const pockets=recesses(view),border=new Set(sides.slice(1).filter(c=>c!==outside&&values.includes(c)));
  // A uniform frame by itself has no evidence of a type correspondence.
  if(new Set(sides.slice(1)).size<2)border.clear();
  if(!border.size&&!pockets.length)return;
  const goals=values.map(()=>[]),walls=new Set(),paint=new Map();
  for(const seat of pockets){
    for(const i of seat.outline)walls.add(i);
    goals[seat.i].push(seat.type);
  }
  for(const [i,v]of values.entries()){
    if(v===outside&&!border.has(v))walls.add(i);
    for(const d of axes)if(border.has(sides[d])&&neighbor(view,i,d)<0)goals[i].push(sides[d]);
  }
  const occupied=values.flatMap((v,i)=>v===ground||walls.has(i)?[]:[i]);
  const parts=patches(view,occupied);
  const {hazards,marked}=obstacles(view,parts.filter(p=>!border.has(p.color)));
  const objects=[];
  for(const {body,w,h,color}of parts){
    if(marked.has(body[0]))continue;
    if(border.has(color)||body.length===1&&pockets.length){
      for(const i of body)objects.push({i,type:color});
    }else if(pockets.length&&Math.min(w,h)===1){
      for(const p of body)paint.set(p,color);
    }else for(const p of body)walls.add(p);
  }
  const seats=goals.filter(c=>c.length).length;
  if(!objects.length||objects.length>12||!seats||!expand&&objects.length>seats)return;
  const compatible=type=>goals.some(g=>g.includes(type)||g.includes(null));
  if(!objects.every(o=>compatible(o.type)||[...paint.values()].some(compatible)))return;
  if(objects.every(t=>goals[t.i].some(v=>v==null||v===t.type)))return;
  // Stripes may also be walls. Require two correspondences. A packed
  // strip needs one inner mark per inferred unit, a singleton needs none.
  if(!pockets.length&&(border.size<2||parts.some(p=>border.has(p.color)&&
    p.body.length>1&&p.body.some(i=>!marks[i].length))))return;
  const start={objects,hazards,held:true,force:0};
  return {...view,goals,paint,walls,start,pockets,border};
}
export function interpret(s,options){
  for(const f of fields(s)){
    const model=fieldModel(f,options);
    if(model)return model;
  }
}
