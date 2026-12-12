import type { NativeRows, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { Scene } from './expected-coherence.ts';

type Cell = { x:number; y:number; w:number; h:number; vertical?:boolean };
export type Interface = {
  background:number; ports:Cell[]; display:Cell; fields:Cell[]; buttons:Cell[];
  colours:number[]; direction:number; radius:number; idle:string; blank:string;
};
const centre = (b:Cell): NativePoint => [b.x,b.y];
const edge = (rows:NativeRows,b:Cell,d:number) => b.vertical ?
  rows.slice(b.y-b.h,b.y+b.h+1).map(row=>row[b.x+d*(b.w+1)]!) : rows[b.y+d*(b.h+1)]!.slice(b.x-b.w,b.x+b.w+1);
function dominant(values: readonly number[], except?:number) {
  const counts = new Map<number,number>();
  for(const v of values) if(v!==except) counts.set(v,1+(counts.get(v)??0));
  const list = [...counts].sort((a,b)=>b[1]-a[1]);
  return list.length && list[0]![1]!==list[1]?.[1] ? list[0]![0] : -1;
}
function sample(rows:NativeRows,b:Cell,r:number) {
  return rows.slice(b.y-r,b.y+r+1).map(row=>row.slice(b.x-r,b.x+r+1).join(',')).join('/');
}
function wells(rows:NativeRows,bg:number) {
  const width=rows[0]!.length, size=rows.length*width;
  const seen=new Uint8Array(size), result:Cell[]=[];
  for(let start=0;start<size;start++) {
    if(seen[start] || rows[Math.floor(start/width)]![start%width]!==bg) continue;
    const queue=[start];seen[start]=1;
    let x0=width,x1=0,y0=rows.length,y1=0;
    for(const i of queue){
      const x=i%width,y=Math.floor(i/width);
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      for(const j of [x>0?i-1:-1,x+1<width?i+1:-1,i-width,i+width]){
        if(j<0 || j>=size || seen[j] || rows[Math.floor(j/width)]![j%width]!==bg) continue;
        seen[j]=1;queue.push(j);
      }
    }
    const w=(x1-x0)/2,h=(y1-y0)/2;
    if(x0 && y0 && x1<width-1 && y1<rows.length-1 && w>=2 && h>=2 &&
       Number.isInteger(w) && Number.isInteger(h) && queue.length*2>(2*w+1)*(2*h+1))
      result.push({x:x0+w,y:y0+h,w,h});
  }
  return result.filter(b=>!result.some(c=>c!==b && Math.abs(b.x-c.x)+b.w<=c.w && Math.abs(b.y-c.y)+b.h<=c.h));
}

/** Visual adapter for parallel banks of bounded cells. Axis, addresses, ink
 * and glyph size come from the current view. Require a unique interpretation. */
export function locateDisplays(rows:NativeRows):Interface|null {
  if (!rows.length || !rows[0]?.length) return null;
  const background=dominant(rows.flat());
  if(background<0) return null;
  const cells=wells(rows,background);
  if(cells.length<7 || cells.length>48) return null;
  const horizontal=layouts(rows,cells,background);
  // Try the other axis without assigning any meaning to a screen direction.
  // A second viable reading of the interface makes its roles ambiguous.
  const swapped=({x,y,w,h}:Cell):Cell=>({x:y,y:x,w:h,h:w});
  const vertical=layouts(rows[0].map((_,i)=>rows.map(row=>row[i]!)),cells.map(swapped),background);
  if(horizontal.length+vertical.length!==1) return null;
  if(horizontal.length) return horizontal[0]!;
  const m=vertical[0]!;
  const rotate=(b:Cell)=>({...swapped(b),vertical:true});
  const buttons=m.buttons.map(rotate), display=rotate(m.display);
  return {...m,ports:m.ports.map(rotate),fields:m.fields.map(rotate),buttons,display,
    blank:sample(rows,display,m.radius),idle:sample(rows,buttons[0]!,m.radius)};
}

function layouts(rows:NativeRows,cells:Cell[],background:number) {
  const pairs=cells.flatMap(a=>cells.filter(b=>b.y===a.y && b.x>a.x+a.w+b.w &&
    a.h===b.h && a.w===b.w).map(b=>[a,b] as const));
  const results:Interface[]=[];
  for(const ports of pairs) {
    const [left,right]=ports;
    const between=cells.filter(c=>c.y===left.y && c.x>left.x && c.x<right.x);
    if(between.length!==1) continue;
    const display=between[0]!;
    for(const fields of pairs) {
      const direction=Math.sign(fields[0].y-display.y);
      if(!direction) continue;
      const colours=ports.map(b=>dominant(edge(rows,b,direction),background));
      if(colours.includes(-1) || new Set(colours).size!==ports.length) continue;
      const links=colours.map(v=>fields.filter(b=>edge(rows,b,-direction).includes(v)));
      if(links.some(list=>list.length!==1)) continue;
      // At entry the unmeasured fields must agree. A decorative line or
      // unrelated panel with different contents is insufficient.
      const core=(b:Cell)=>sample(rows,b,Math.min(b.w,b.h)-1);
      if(core(fields[0])!==core(fields[1])) continue;
      for(const buttons of pairs){
        if(Math.sign(buttons[0].y-display.y)!==-direction) continue;
        const radius=Math.min(display.w,display.h,buttons[0].h,buttons[0].w)-1;
        const idle=sample(rows,buttons[0],radius),blank=sample(rows,display,radius);
        if(radius<1 || idle!==sample(rows,buttons[1],radius) || idle===blank ||
          blank!==Array.from({length:radius*2+1},()=>Array(radius*2+1).fill(background).join(',')).join('/')) continue;
        results.push({background,ports:[...ports],display,fields:[...fields],buttons:[...buttons],
          colours,direction,radius,idle,blank});
      }
    }
  }
  return results;
}

export const fieldState=(rows:NativeRows,m:Interface)=>m.fields.map(f=>dominant(edge(rows,f,m.direction),m.background));
export function reading(rows:NativeRows,m:Interface) {
  const value=sample(rows,m.display,m.radius);
  return value===m.blank?null:value;
}
export function observeLinks(rows:NativeRows,m:Interface):Scene|null {
  if(m.ports.some((p,i)=>dominant(edge(rows,p,m.direction),m.background)!==m.colours[i]))return null;
  const sources=m.fields.map(b=>centre(b).join(','));
  const links=m.ports.flatMap((p,i)=>m.fields.flatMap((b,j)=>
    edge(rows,b,-m.direction).includes(m.colours[i]!)?[{control:centre(p).join(','),source:sources[j]!}]:[]));
  const choices=m.buttons.map(b=>({control:centre(b).join(','),value:sample(rows,b,m.radius)}));
  const open=choices.every(c=>c.value!==m.idle);
  if(!open && choices.some(c=>c.value!==m.idle)) return null;
  const border=m.buttons.map(b=>dominant(edge(rows,b,m.direction),m.background));
  const requests=open && border[0]!==-1 && new Set(border).size===1 ?
    fieldState(rows,m).flatMap((v,i)=>v===border[0]?[sources[i]!]:[]):[];
  return {sources,links,choices:open?choices:[],requests};
}

/** Learn an interface role independently of location, hue and answer value. */
export function portSignature(rows:NativeRows,m:Interface,control:string) {
  const p=m.ports.find(b=>centre(b).join(',')===control);
  if (!p) return null;
  const r=Math.min(p.h,p.w)-1;
  const pixels=rows.slice(p.y-r,p.y+r+1).map(row=>row.slice(p.x-r,p.x+r+1));
  const oriented=p.vertical?pixels[0]!.map((_,i)=>pixels.map(row=>row[i]!)):pixels;
  return oriented.map(row=>row.map(v=>Number(v!==m.background)).join('')).join('/');
}
