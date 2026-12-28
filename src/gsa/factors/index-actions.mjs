// Infer an interface from repeated marks and reflected directional
// glyphs. These are candidate controls. Predict what each address
// would do, independently of which command the planner recommends.
import {contains,inside,midpoint,key,unit} from './scene.mjs';

export function frame(t){
  return !t.rectangular&&t.mask.length===2*(t.a+t.b-2)&&
    t.mask.every(([x,y])=>!x||!y||x===t.a-1||y===t.b-1);
}
export function arrow(t,d,plateaus=false){
  const height=d?t.a:t.b,width=d?t.b:t.a;
  if(t.rectangular||height<=width||width<2)return;
  const density=new Array(width).fill(0);
  for(const p of t.mask)density[p[d]]++;
  // A widening central stroke suggests a direction. Anchor the
  // unframed control at the widest end, then test the inferred
  // common pitch and the surrounding hit box by intervention.
  const k=plateaus&&density.at(-1)===height?width-1:density.indexOf(height);
  if(plateaus&&density[0]===density.at(-1))return;
  if(k!==0&&k!==width-1)return;
  const slope=k===0?1:-1;
  for(let j=k;j+slope>=0&&j+slope<width;j+=slope)
    if(density[j+slope]>density[j]||!plateaus&&density[j+slope]===density[j])return;
  return {anchor:t.bbox[d]+k,dir:slope};
}
export function controls(s,m,marks){
  const axis=+(marks[0][0]===marks.at(-1)[0]),offset=axis^1;
  const outside=(s.all??[]).filter(t=>![m.box,m.exemplar].some(b=>inside(b,t.bbox)||inside(t.bbox,b)||
    contains(b,t.p)||contains(t.bbox,midpoint(b))));
  const buttons=[];
  const arrows=outside.flatMap(t=>{const pin=arrow(t,axis);return pin?[{t,...pin}]:[]});
  for(const play of outside.filter(frame)){
    if(!outside.some(t=>!t.rectangular&&inside(t.bbox,play.bbox)))continue;
    const middle=play.p[axis],rest=play.p[offset];
    for(const a of arrows)for(const b of arrows){
      if(a.dir!==-1||b.dir!==1||a.t.p[offset]!==rest||b.t.p[offset]!==rest)continue;
      if(a.t.a!==b.t.a||a.t.b!==b.t.b||a.t.area!==b.t.area)continue;
      const delta=a.anchor-b.anchor;
      if(!delta||Math.abs(delta)!==Math.min(Math.abs(a.anchor-middle),Math.abs(b.anchor-middle))||
         Math.max(Math.abs(a.anchor-middle),Math.abs(b.anchor-middle))!==2*Math.abs(delta))continue;
      const list=[a,b].map(({anchor,dir})=>({
        dir,box:play.bbox.map((x,j)=>j%2===axis?x+anchor-middle:x)
      }));
      list.push({dir:0,box:play.bbox});
      buttons.push(list);
    }
  }
  const track=marks.map(p=>s.label?.(p)?.bbox);
  return {axis,buttons:buttons.length===1?buttons[0]:[],track};
}
export function indexEffect(m,row,panel,i,command){
  const {marks,slots}=row,n=marks.length;
  const at=j=>key(marks[j]);
  const navigate=dir=>{
    if(dir==null)return;
    if(!dir)return {event:'preview',index:i,series:Array.from({length:n},(_,j)=>(i+1+j)%n)};
    const index=Math.max(0,Math.min(n-1,i+dir));
    return {event:'step',index,bounded:i+dir!==index};
  };
  const {d,p}=command;
  if(d===5)return navigate(0);
  if(d!==6)return navigate(unit[d]?.[panel.axis]||undefined);
  const target=panel.track.findIndex(t=>t&&contains(t,p));
  if(target>=0)return {event:'index',index:target};
  const control=panel.buttons.find(t=>contains(t.box,p));
  if(control)return navigate(control.dir);
  if(contains(m.box,p)){
    const entry=slots.get(at(i));
    if(!entry||entry.hits.length>1)return;
    const yes=entry.hits.some(t=>contains(t,p));
    return {event:yes?'accept':'refuse',credit:yes,index:yes?undefined:i};
  }
  return {event:'empty',index:i};
}
