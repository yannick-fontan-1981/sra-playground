// Build a new site of a possible joint consequence from two SINGLE
// public responses at the same starting image. No outcome or goal input.
import {scan,displacements} from './scene.mjs';

function check(rows,w,h){
  return rows?.length===h&&rows.every(row=>row?.length===w);
}
function delta(start,end){
  const y=[],x=[],pixels=[];
  const occupied=start.rows.map((row,j)=>Array.from(row,(c,i)=>{
    if(c===end.rows[j][i])return 0;
    x[i]=true;y[j]=true;pixels.push([i,j]);
    return 1;
  }));
  return {x,y,pixels,occupied,motion:displacements(start,end).pairs,
    marks:scan(occupied).all.filter(t=>t.color===1)};
}
const distinct=a=>new Set(a.map(t=>t.d.join(',')));
function guess(a,b,room,w,h){
  const transport=new Set(),near=new Set(),shared=new Set(),repeat=new Set();
  const rectangle=new Set(),align=new Set(),line=new Set();
  function insert(out,x,y){
    if(x>=0&&y>=0&&x<w&&y<h&&room.has(y*w+x))out.add(y*w+x);
  }
  // How might the other change look if applied relative to the
  // displaced participant instead of relative to the fixed screen?
  for(const k of distinct(a.motion)){
    const [dx,dy]=k.split(',').map(Number);
    for(const [x,y]of b.pixels)insert(transport,x+dx,y+dy);
  }
  const lookup=new Map(b.motion.map(t=>[t.old.i,t.d]));
  for(const {old,d:[dx,dy]}of a.motion){
    const margin=Math.max(Math.abs(dx),Math.abs(dy));
    for(let y=Math.max(0,old.y-margin);y<=Math.min(h-1,old.s+margin);y++)
      for(let x=Math.max(0,old.x-margin);x<=Math.min(w-1,old.r+margin);x++)
        if(b.occupied[y][x])insert(near,x+dx,y+dy);
    const d=lookup.get(old.i);
    for(const [u,v]of old.mask){
      const x=old.x+u+dx,y=old.y+v+dy;
      insert(repeat,x+dx,y+dy);
      if(d)insert(shared,x+d[0],y+d[1]);
    }
  }
  for(const k of room)if(a.y[Math.floor(k/w)]&&b.x[k%w])rectangle.add(k);
  // Carry the second region one more step away from the first.
  // Use centres of boxes only to define the offset, keep the shape.
  for(const u of a.marks)for(const v of b.marks){
    const dx=v.p[0]-u.p[0],dy=v.p[1]-u.p[1];
    if(!dx&&!dy)continue;
    for(const [x,y]of v.mask){
      const i=x+v.x+dx,j=y+v.y+dy;
      insert(line,i,j);
      if(!dx||!dy)insert(align,i,j);
    }
  }
  return {transport,near,shared,repeat,rectangle,align,line};
}
export function proposeSites(x,a,b){
  const h=x?.length,w=x?.[0]?.length;
  if(!w||!h||![x,a,b].every(q=>check(q,w,h)))return;
  const start=scan(x),first=delta(start,scan(a)),second=delta(start,scan(b));
  const room=new Set();
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)
    if(!first.occupied[j][i]&&!second.occupied[j][i])room.add(j*w+i);
  const left=guess(first,second,room,w,h),right=guess(second,first,room,w,h);
  return {w,h,room,left,right};
}
