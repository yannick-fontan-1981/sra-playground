// Three aligned bands can respectively specify a transformation, a
// transportable profile, and a contact test. Recover the spacing from
// the shafts and the interrupted line through the pins. Hues label
// the handles locally, not a permanent association to a beneficiary.
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';
const same=a=>a.length&&a.every(v=>v===a[0]);
function runs(row,bg){
  const out=[];
  for(let x=0;x<row.length;){
    const v=row[x],a=x++;
    while(row[x]===v&&x<row.length)x++;
    if(v!==bg)out.push({v,a,w:x-a});
  }
  return out;
}
function measureShaft(line,a,y,ink){
  return a.map(x=>{
    let h=0;
    while(line[y-h-1]?.[x]===ink)h++;
    return h;
  });
}
// An axis with opposed lobes suggests reflection, a folded line a
// cycle, perpendicular strokes addition. Alternating bars select
// alternating ranks. These are falsifiable symbol priors.
export function toolGlyph(a,bg,frame){
  const marks=a.flatMap((r,y)=>r.flatMap((v,x)=>v===bg?[]:[{v,x,y}]));
  if(!marks.length)return null;
  const xs=new Set(marks.map(t=>t.x)),ys=new Set(marks.map(t=>t.y));
  const palette=new Set(marks.map(t=>t.v));
  if(xs.size*ys.size===marks.length&&xs.size>2&&ys.size>2)
    return palette.size>1?'alternate':'invert';
  if(ys.size===1)return 'lower';
  if(!palette.has(frame)&&marks.length===xs.size+ys.size-1)return 'raise';
  if(palette.has(frame))return 'reverse';
  if(ys.size>=3&&xs.size>=3)return 'shift';
}
function survey(g){
  const w=g[0].length,h=g.length,frame=g[0][0],bg=g[1][1];
  if(frame===bg||!same(g[0]))return;
  const bottom=g.findIndex((t,y)=>y>h*0.65&&same(t)&&t[0]===frame);
  if(bottom<0)return;
  const rails=range(w).filter(x=>x>1&&x<w-2&&g[2][x]!==bg&&
    g.slice(2,bottom-1).every(r=>r[x]===g[2][x]));
  if(rails.length!==2)return;
  const [l,r]=rails;
  if(r-l<12||w-r<10||l<8)return;
  const bands=[];
  for(let y=2;y<bottom;y++){
    const line=runs(g[y].slice(l+1,r),bg);
    const rod=line.find(t=>t.w>=8);
    if(!rod)continue;
    const x=l+1+rod.a;
    const teeth=runs(g[y-1].slice(x,x+rod.w),bg).filter(t=>t.v===rod.v&&t.w>1);
    if(teeth.length<2)continue;
    const pins=teeth.map(t=>t.a+x),pitch=pins[1]-pins[0];
    if(!pins.every((p,j)=>p===pins[0]+pitch*j)||pitch<2)return;
    if(x<5||y<11||y+2>=bottom)return;
    const sides=runs(g[y-1].slice(l+1,pins[0]),bg).filter(t=>t.w===1);
    if(sides.length<2)return;
    const left=l+1+sides[0].a,right=l+1+sides.at(-1).a,handle=Math.floor((left+right)/2);
    if(g[y-1][left]!==g[y-1][right])return;
    const refY=y-5,datum=r+1;
    const real=g[refY][datum]!==bg;
    let goal=null,seams=[];
    if(real){
      const rule=g[refY][datum];
      const separators=range(w-datum).filter(j=>g[refY][datum+j]===rule).map(j=>datum+j);
      const lead=separators.find(v=>v>datum);
      if(!lead)return;
      seams=pins.map((_,j)=>lead-pitch+1+j*pitch);
      if(seams.at(-1)>=w||seams.some(v=>g[refY][v]===rule))return;
      goal=seams.map(c=>{
        let z=refY;
        while(z<=y&&g[z][c]!==bg)z++;
        return z-refY;
      });
      if(goal.some(t=>t<=0||t>=y-refY))return;
    }
    const mid=Math.floor(l/2);
    const framed=g[y-2][2]===g[2][l]&&g[y-9][mid]===g[2][l];
    const ink=g[y][x];
    const tool=framed?toolGlyph(g.slice(y-8,y-1).map(row=>row.slice(3,l-2)),bg,frame):null;
    if(framed&&!tool)return;
    const center=[handle,y-1];
    bands.push({pins,pitch,y,center,x:right,ink,seams,tool,goal,refY,datum,mid,handle});
  }
  if(bands.length<2||!bands.some(t=>t.goal)||!same(bands.map(t=>t.ink))||
    !same(bands.map(t=>t.pins.length))||!same(bands.map(t=>t.x)))return;
  return {l,r,frame,bg,bottom,bands,ink:bands[0].ink};
}
function scan(m,g){
  const parts=[],sealed=[],submitted=[];
  let focus=-1,held=false,last;
  for(const [i,t] of m.bands.entries()){
    const {pins,y,handle,x,seams,datum,refY}=t;
    const id=g[y-1][x];
    const heights=measureShaft(g,pins,y,m.ink);
    if(heights.some(v=>!v||v>9))return;
    parts.push({id,p:heights.join('')});
    const mark=g[y+2][m.l+2];
    if(mark!==m.bg&&g[y-11][m.r-1]===mark){
      if(focus>=0)return;
      focus=i;
      held=g[y-1][handle]===mark;
    }
    const opened=t.goal!=null&&g[y-10][datum+1]!==m.frame;
    sealed.push(opened);
    if(t.goal&&g[y+1][datum]===m.ink){
      const p=measureShaft(g,seams,y+1,m.ink).join('');
      submitted.push({i,p});
      if(!opened){
        const warning=g[y-2].at(-3);
        const gap=seams.map(c=>{
          for(let h=refY-3;h<=refY+3;h++)if(g[h][c]===warning)return h-refY;
          return 0;
        });
        last={i,p,gap};
      }
    }
  }
  if(focus<0)return;
  return {parts,focus,held,sealed,last,submitted};
}
export function bench(rows){
  for(const {basis,local,point,axes} of orientations(rows)){
    const m=survey(local);
    if(!m)continue;
    m.basis=basis;m.point=point;m.axes=axes;
    m.s=scan(m,local);
    if(!m.s||new Set(m.s.parts.map(t=>t.id)).size!==m.s.parts.length)continue;
    m.goals=m.bands.map(t=>t.goal?.join('')??null);
    m.tools=m.bands.map(t=>t.tool);
    const heights=[...m.s.parts.map(t=>t.p),...m.goals.filter(Boolean)].join('').split('').map(Number);
    m.lo=Math.min(...heights);m.hi=Math.max(...heights);
    m.initial=m.s;
    return m;
  }
}
export function inspectBench(m,rows){
  return scan(m,orientations(rows,m.basis).next().value.local);
}
