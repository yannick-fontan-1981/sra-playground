// Test stable moving material separately from the shape of a connected
// component. Only pixels predicted before the gesture may count.
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const extent=([a,b,u,v])=>(u-a+1)*(v-b+1);
const inside=([a,b,u,v],[x,y])=>x>=a&&x<=u&&y>=b&&y<=v;
const shift=([i,j],[u,v])=>[i+u,j+v];

export function anchors(x,scene,cost){
  const {p,bbox}=x.field.points[x.where];
  const group=[];
  for(const t of x.tracks){
    const a=scene.kinds.get(t.role);
    if(!a||a.length!==1||!eq(t.anchor,a[0].p)||a[0].area<2)continue;
    const s=a[0];
    if(s.area>=extent(bbox)||!cost.assess(0,s.area))continue;
    const ds=s.mask.map(([u,v])=>[u+s.x-p[0],v+s.y-p[1]]);
    if(ds.every(d=>inside(bbox,shift(d,p))))
      group.push({id:t.id,tone:s.color,ds,offset:t.offset});
  }
  return group;
}

const count=(a,f)=>a.reduce((n,t)=>n+Number(f(t)),0);
const hits=(s,ps,k)=>count(ps,([x,y])=>s.rows[y][x]===k);
export function anticipateParts(x,s,command,cost){
  if(!command.p||!x.parts?.length||x.links<2||x.visited.size<3||cost.available<4)return;
  const {field}=x;
  const to=field.points.findIndex(p=>inside(p.bbox,command.p));
  if(to<0||to===x.where)return;
  const origin=field.points[x.where],dest=field.points[to];
  const rows=[];
  const exposed=x.selective&&!x.recovering;
  if(exposed&&!cost.assess(0,x.parts.length*dest.tones.length))return;
  for(const {id,tone,ds,offset}of x.parts){
    // The surface colour alone cannot signal a foreground merger.
    // Use the initial local drawing, never a future frame or trajectory.
    if(exposed&&(tone===field.base||tone===field.condition.tone||!dest.tones.includes(tone)))continue;
    if(!x.tracks.some(t=>t.id===id))continue;
    if(!cost.assess(0,ds.length*4))return;
    const old=ds.map(d=>shift(d,origin.p)),now=ds.map(d=>shift(d,dest.p));
    if(!now.every(z=>inside(dest.bbox,z))||hits(s,old,tone)!==old.length)continue;
    const present=hits(s,now,tone);
    if(present===now.length)continue;
    rows.push({id,tone,old,now,present,box:dest.bbox,origin:origin.bbox,anchor:shift(offset,dest.p)});
  }
  if(!rows.length||!cost.assess(1,rows.length))return;
  return {rows,target:to,p:dest.p,origin:origin.p,
    claims:rows.map(t=>({id:t.id,h:{destination:t.anchor,instance:{box:t.origin}}})),
    view:rows.map(t=>({id:t.id,points:t.now,material:t.tone,toAcquire:t.now.length-t.present}))};
}

export function verifyParts(parts,after,cost){
  const retained=[],checks=[];
  const n=parts.rows.reduce((a,t)=>a+2*t.now.length+extent(t.box),0);
  if(!cost.assess(1,n))return;
  for(const t of parts.rows){
    const arrived=hits(after,t.now,t.tone),atOrigin=hits(after,t.old,t.tone);
    const [a,b,u,v]=t.box;
    let total=0;
    for(let y=b;y<=v;y++)for(let x=a;x<=u;x++)total+=Number(after.rows[y][x]===t.tone);
    // The new part must not be an arbitrary subset of a flat repaint.
    const merged=total-arrived;
    const valid=arrived===t.now.length&&arrived>t.present&&atOrigin<t.old.length&&
      total<extent(t.box)&&merged<arrived;
    checks.push({id:t.id,arrived,required:t.now.length,gained:arrived-t.present,
      released:t.old.length-atOrigin,merged,valid});
    if(valid)retained.push(t.id);
  }
  return {retained,checks};
}
