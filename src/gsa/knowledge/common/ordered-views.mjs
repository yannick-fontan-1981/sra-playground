// A sequence of individual positions, one visibly selected. A large
// framed surface and a smaller example can be compared across positions.
// The record never contains a frame from the future or a supplied index.
import {by,encloses,contains} from '../../factors/scene.mjs';

const perimeter=t=>2*(t.a+t.b)-4;
function border(t){
  if(t.a<4||t.b<4||t.area<perimeter(t))return false;
  let n=0;
  for(const [x,y]of t.mask)if(!x||!y||x===t.a-1||y===t.b-1)n++;
  return n===perimeter(t);
}
function indicator(colors){
  const blocks=by(colors,c=>c);
  if(blocks.size!==2)return;
  const rare=[...blocks].filter(([,a])=>a.length===1);
  if(rare.length===1)return colors.indexOf(rare[0][0]);
}
function bars(s,frames,g,blind){
  const list=[];
  for(const p of frames){
    if(p.a===p.b||!g.spend('inspected',s.all.length))continue;
    const d=Number(p.b>p.a);
    const children=s.all.filter(t=>t.rectangular&&t!==p&&encloses(p.bbox,t));
    for(const members of by(children,t=>t.shape+'/'+t.p[1-d]).values()){
      if(members.length<3||!g.spend('comparisons',members.length*3))continue;
      members.sort((a,b)=>a.p[d]-b.p[d]);
      const pitch=members[1].p[d]-members[0].p[d];
      if(!pitch||members.some((t,j)=>t.p[d]!==members[0].p[d]+j*pitch))continue;
      if(!blind&&indicator(members.map(t=>t.color))===undefined)continue;
      list.push({d,slots:members.map(t=>t.p),line:p.bbox});
    }
  }
  return list;
}
function strip(t){
  return {x:t.x+1,y:t.y+1,w:t.a-2,h:t.b-2};
}
const pixels=(s,{x,y,w,h})=>Array.from({length:h},
  (_,j)=>Array.from(s.rows[y+j].slice(x,x+w)));
const size=t=>t.w*t.h;
export function locate(s,g,{unmarkedOrder=false}={}){
  if(!g.spend('inspected',s.w*s.h+s.all.length))return;
  const frames=s.all.filter(border);
  const lines=bars(s,frames,g,unmarkedOrder);
  let best,collision=false;
  for(const {d,slots,line}of lines){
    const a=1-d;
    const side=t=>t.bbox[a+2]<line[a]?-1:t.bbox[a]>line[a+2]?1:0;
    for(const box of frames){
      if(!side(box)||slots.some(q=>q[d]<box.bbox[d]||q[d]>box.bbox[d+2]))continue;
      const field=strip(box);
      if(!g.spend('comparisons',frames.length+slots.length+size(field)))return;
      const visible=new Set(pixels(s,field).flat());
      for(const card of frames){
        if(side(card)!==-side(box)||card.color!==box.color)continue;
        const sample=strip(card);
        if(sample.w>field.w||sample.h>field.h||size(sample)>=size(field))continue;
        if(!g.spend('formed',size(sample)+2,1))return;
        const matrix=pixels(s,sample);
        const hue=[...new Set(matrix.flat())];
        const shared=hue.filter(c=>visible.has(c)).length;
        if(shared<2)continue;
        // Rank a cue by the number of distinctions it can actually
        // address. This can be wrong for a decorative multicolour label.
        const rank=shared-(hue.length-shared);
        if(!best||rank>best.rank){
          best={field,sample,matrix,slots,d,rank};collision=false;
        }else if(rank===best.rank)collision=true;
      }
    }
  }
  if(!collision&&!g.stats.cuts.length)return best;
}

export function readIndex(s,ref,g,fallback){
  if(!g.spend('inspected',ref.slots.length+size(ref.sample)))return;
  if(ref.matrix.some((r,j)=>r.some((c,i)=>s.rows[ref.sample.y+j]?.[ref.sample.x+i]!==c)))return;
  if(fallback!=null)return fallback;
  const colors=ref.slots.map(([x,y])=>s.rows[y]?.[x]);
  return indicator(colors);
}

// Inverted occurrence list. A single absent component rules out a perfect
// match in the current view, not the existence of a match in another one.
// Check the rarest mandatory pixel first and then the whole conjunction.
export function inspect(s,ref,g,options={}){
  const {field:f,sample,matrix}=ref;
  if(!g.spend('inspected',size(f)+size(sample)))return;
  const index=new Map(),terms=[];
  for(let j=f.y;j<f.y+f.h;j++)for(let i=f.x;i<f.x+f.w;i++){
    const c=s.rows[j][i];
    if(!index.has(c))index.set(c,[]);
    index.get(c).push([i,j]);
  }
  for(let j=0;j<sample.h;j++)for(let i=0;i<sample.w;i++){
    const c=matrix[j][i];
    terms.push({c,i,j,count:index.get(c)?.length??0});
  }
  if(!g.spend('comparisons',terms.length*Math.ceil(Math.log2(terms.length))))return;
  terms.sort((a,b)=>a.count-b.count);
  const pivot=terms[0],locations=[];
  let examined=0;
  for(const [a,b]of index.get(pivot.c)??[]){
    const x=a-pivot.i,y=b-pivot.j;
    if(!g.spend('constraints',4))return;
    if(!contains([f.x,f.y,f.x+f.w-sample.w,f.y+f.h-sample.h],[x,y]))continue;
    let present=true;
    for(const t of terms){
      if(!g.spend('comparisons'))return;
      examined++;
      if(s.rows[y+t.j][x+t.i]!==t.c){present=false;break}
      if(options.firstAtom)break;
    }
    if(!present)continue;
    locations.push([x+Math.floor((sample.w-1)/2),y+Math.floor((sample.h-1)/2)]);
    if(locations.length===2)break;
  }
  return {locations,examined,occurrences:pivot.count,extent:size(sample)};
}
