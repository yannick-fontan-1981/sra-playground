// A miniature and a larger set of controls may describe the same
// diagram. Infer the margins, spacing, blank and binding from evidence
// shared by the two surfaces. No palette index or tile count is fixed.
import {layouts} from './lattice.mjs';
import {bordered} from './notation.mjs';
import {decompose,glyphCells} from './glyph-parts.mjs';
import {contains} from './scene.mjs';

// Replay the strokes in the new surface, including their original
// margins and scale. A shared junction produces just one key.
export function transcribe(sign,width,height){
  const [left,top]=sign.origin,k=sign.scale,keys=[];
  for(const [x,y]of glyphCells(sign))for(let i=0;i<k;i++)for(let j=0;j<k;j++){
    const a=left+x*k+i,b=top+y*k+j;
    if(a<0||b<0||a>=width||b>=height)return;
    keys.push(b*width+a);
  }
  return keys.sort((a,b)=>a-b);
}
function* axes(length,n){
  if(n===1){yield [length,length];return}
  for(let step=Math.ceil(length/n);step*(n-1)<length;step++)
    yield [step,length-step*(n-1)];
}
function* patterns(s,t,w,h,possible){
  const pad=t.color;
  const interior=[];
  for(let y=t.y;y<=t.s;y++)for(let x=t.x;x<=t.r;x++)
    if(s.rows[y][x]!==pad)interior.push([x,y,s.rows[y][x]]);
  if(!interior.length)return;
  const left=Math.min(...interior.map(a=>a[0])),right=Math.max(...interior.map(a=>a[0]));
  const top=Math.min(...interior.map(a=>a[1])),bottom=Math.max(...interior.map(a=>a[1]));
  if(interior.length!==(right-left+1)*(bottom-top+1))return;
  for(const [dx,a]of axes(right-left+1,w))for(const [dy,b]of axes(bottom-top+1,h)){
    for(const blank of possible){
      const points=[];
      let mismatch=false,back=false;
      for(const [x,y,c]of interior){
        const u=x-left,v=y-top,i=Math.floor(u/dx),j=Math.floor(v/dy);
        if(u%dx>=a||v%dy>=b){
          if(c!==blank){mismatch=true;break}
          back=true;continue;
        }
        if(s.rows[top+j*dy][left+i*dx]!==c){mismatch=true;break}
        if(c===blank)back=true;
        else if(!(u%dx||v%dy))points.push([i,j,c]);
      }
      if(mismatch||!back||points.length<2)continue;
      const sign=decompose(points);
      if(!sign||sign.slots.length!==1)continue;
      const keys=transcribe(sign,w,h);
      if(!keys||keys.length!==points.length)continue;
      yield {box:t.bbox,p:t.p,blank,keys,sign,step:[dx,dy],id:JSON.stringify([w,h,keys,sign.shape])};
    }
  }
}

export function inscriptions(s){
  const outcomes=[];
  for(const g of layouts(s)){
    const {cells}=g;
    if(!cells.every(p=>p.t.rectangular&&p.t.outer))continue;
    const panel=cells[0].t.container;
    if(!panel||!cells.every(c=>c.t.container===panel))continue;
    const w=Math.max(...cells.map(c=>c.p[0]))+1,h=Math.max(...cells.map(c=>c.p[1]))+1;
    if(w*h!==cells.length)continue;
    const keys=cells.slice().sort((p,q)=>p.p[1]-q.p[1]||p.p[0]-q.p[0]);
    const cards=new Map(),blanks=new Set(),inks=new Set(g.byHue.keys());
    let ambiguous=false;
    for(const t of s.objects){
      if(t===panel||t.color!==panel.color||t.rectangular||contains(panel.bbox,t.p)||
        !bordered(s.rows,t.bbox,t.color))continue;
      const readings=[...patterns(s,t,w,h,inks)];
      if(new Set(readings.map(v=>v.id)).size>1){ambiguous=true;break}
      for(const card of readings){
        blanks.add(card.blank);cards.set(card.id,card);
      }
    }
    if(ambiguous||!cards.size||blanks.size!==1)continue;
    const [blank]=blanks;
    const lit=keys.flatMap((v,i)=>v.base===blank?[]:[i]);
    outcomes.push({w,h,keys,blank,lit,cards:[...cards.values()],box:panel.bbox,step:g.space.step});
  }
  return outcomes;
}
