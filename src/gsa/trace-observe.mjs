import {pixels,focusPoint,marker} from './trace-field.mjs';
import {movement,fulfilled} from './trace-cover.mjs';

const near=(p,x,y)=>Math.max(Math.abs(p.x-x),Math.abs(p.y-y))<=1;
// Reveal a hidden centre before allocating its colour. Move the covering
// contributor away without borrowing any colour from the palette.
export function clearView(m){
  const hidden=m.marks.filter(t=>t.ink==null);
  if(!hidden.length)return;
  const a=m.s.parts[m.s.focus];
  const missing=b=>hidden.filter(p=>[...pixels(b)].some(q=>{
    const y=Math.floor((q+512)/1024);
    return near(p,q-y*1024,y);
  })).length;
  const before=missing(a);
  if(!before)return 5;
  let best;
  for(const d of [1,2,3,4]){
    const b=movement(m,a,d);
    if(!b||b.ink!==a.ink)continue;
    const lost=missing(b);
    if(!best||lost<best.lost)best={d,lost};
  }
  if(best?.lost<before)return best.d;
}

export function observed(m,s,g){
  const p=marker(m,g);
  if(!p)return;
  const i=s.parts.findIndex(a=>focusPoint(a,m.reverse).join()===p.join());
  if(i>=0)return i;
}
export function display(m,s,g){
  const focus=s.focus,a=s.parts[focus];
  const covered=new Set();
  for(const [i,b] of s.parts.entries())if(i!==focus)
    for(const p of pixels(b))covered.add(p);
  const cells=[];
  const [cx,cy]=focusPoint(a,m.reverse);
  for(const q of pixels(a)){
    if(covered.has(q))continue;
    const y=Math.floor((q+512)/1024),x=q-1024*y;
    if(x===cx&&y===cy)continue;
    if(x<0||y<0||x>=m.w||y>=m.h||g[y][x]===m.white)continue;
    cells.push(g[y][x]);
  }
  if(!cells.length)return;
  return {colours:[...new Set(cells)].sort((a,b)=>a-b),size:cells.length,
    agreement:cells.filter(v=>v===a.ink).length/cells.length};
}
export function predictions(m,d){
  const {s}=m;
  if(d===5)return;
  const i=s.focus,a=s.parts[i];
  function advance(reverse){
    const b=movement({...m,reverse},a,d);
    if(!b)return;
    const t={focus:i,parts:s.parts.with(i,b)};
    return {reverse,s:t,point:focusPoint(b,reverse),credit:fulfilled(m,t),ink:b.ink};
  }
  const options=m.reverse==null?[advance(false),advance(true)]:[advance(m.reverse)];
  return options.filter((p,i)=>p&&(!i||!options[0]||p.point.join()!==options[0].point.join()||
    JSON.stringify(p.s)!==JSON.stringify(options[0].s)));
}
// Accept only independent evidence of the choice of side at a half step.
export function identify(m,g,candidates){
  const p=marker(m,g);
  if(candidates.length<2)return candidates[0];
  const ok=candidates.filter(t=>(!p||p.join()===t.point.join())&&display(m,t.s,g)?.agreement===1);
  if(ok.length===1)return ok[0];
}
