// Separate a possible moving perimeter from the silhouettes it crosses.
// Compare each pixel with the adjacent parallel lines. No need to segment
// disconnected strokes into a single component or match the actor's hue.
const sides=[[1,0],[-1,0],[0,1],[0,-1]];
export function perimeter(m,a,prior,before){
  const d=m.stride;
  if(!a||d<3||!m.hit||!m.cells.length)return;
  const pixel=(x,y)=>{
    const v=m.hit([x,y]);
    return v?.lines[y-v.y][x-v.x];
  };
  let best;
  const width=m.cells.at(-1).p[0]+1,height=m.cells.length/width;
  const limit=Math.floor((Math.max(width,height)-1)/2);
  for(let radius=1;radius<=limit;radius++){
    const start=-radius*d,end=radius*d+d-1;
    const seen=[0,0,0,0],colors=new Map(),appeared=new Map();
    for(const [i,[u,v]] of sides.entries()){
      const bound=u+v<0?start:end;
      for(let j=start+1;j<end;j++){
        const x=a.x+(u?bound:j),y=a.y+(v?bound:j);
        const c=pixel(x,y);
        if(c==null)continue;
        seen[i]++;
        if(c===pixel(x-u,y-v)||c===pixel(x+u,y+v))continue;
        if(!colors.has(c))colors.set(c,[0,0,0,0]);
        colors.get(c)[i]++;
        if(before?.[y]?.[x]!=null&&before[y][x]!==c){
          if(!appeared.has(c))appeared.set(c,[0,0,0,0]);
          appeared.get(c)[i]++;
        }
      }
    }
    for(const [tone,counts] of colors){
      const familiar=prior?.tone===tone&&prior.radius===radius;
      const n=counts.reduce((s,k)=>s+k,0);
      const span=end-start-1;
      const covered=counts.filter((v,i)=>v>=2&&4*v>=Math.max(seen[i],span/2)).length;
      // Two parallel remnants also fit an off-centre stationary frame.
      if(!counts[0]&&!counts[1]||!counts[2]&&!counts[3])continue;
      const total=seen.reduce((s,k)=>s+k,0);
      // Selection without motion is an intervention on the display.
      // New marks on all sides strengthen a partly occluded perimeter
      // even when the foreground and the outline have different hues.
      const rises=appeared.get(tone);
      const onset=rises?.every(k=>k>0)&&4*rises.reduce((s,v)=>s+v,0)>=3*n;
      const supported=familiar||onset;
      if(covered<(supported?2:3)||n*(supported?4:3)<total||n<span)continue;
      if(!supported&&covered<sides.length&&seen.every(n=>n>=span/2))continue;
      const score=covered+n/total+Number(familiar)+Number(a.center===tone)/2;
      if(!best||score>best.score)best={radius,tone,covered,samples:n,total,score,...onset&&{onset:true},
        bounds:[a.x+start,a.y+start,a.x+end,a.y+end]};
    }
  }
  return best;
}
export function onEdge(q,t,x,y){
  const [left,top,right,bottom]=q.bounds;
  const u=t.x+x,v=t.y+y;
  return u>=left&&u<=right&&v>=top&&v<=bottom&&
    (u===left||u===right||v===top||v===bottom);
}

// Keep pixels of the same colour elsewhere, even within the same tile.
// A crossing may hide part of an object seen unobstructed in another frame.
export function underStroke(t,q,faces=[]){
  const masked=(c,x,y)=>c===q.tone&&onEdge(q,t,x,y);
  if(!t.lines.some((row,y)=>row.some((c,x)=>masked(c,x,y))))return;
  const intact=faces.find(v=>v.center===t.center&&
    t.lines.every((row,y)=>row.every((c,x)=>masked(c,x,y)||c===v.lines[y][x])));
  if(intact)return intact.lines;
  const available=t.lines.flatMap((row,y)=>row.filter((c,x)=>!masked(c,x,y)));
  const fill=available.slice().sort((a,b)=>
    available.filter(v=>v===b).length-available.filter(v=>v===a).length)[0];
  return t.lines.map((r,y)=>r.map((c,x)=>masked(c,x,y)?fill:c));
}
