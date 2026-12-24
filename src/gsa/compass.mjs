// Extract two separate measurements. A ring selects an angle. A closed
// periodic border suggests a lattice. Neither measurement implies a law.
export const rays=[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]];
const pack=(x,y,w)=>y*w+x;
const indexOf=(dx,dy)=>rays.findIndex(([x,y])=>x===dx&&y===dy);

function buttons(rows) {
  const marks=new Map();
  const w=rows[0].length;
  for(let y=1;y<rows.length-1;y++)for(let x=1;x<w-1;x++){
    const rim=rows[y-1][x],core=rows[y][x];
    if(core===rim)continue;
    if(rays.every(([u,v])=>rows[y+v][x+u]===rim)){
      marks.set(pack(x,y,w),{x,y,rim,core});
    }
  }
  return marks;
}

export function compass(rows) {
  const marks=buttons(rows);
  if(marks.size<rays.length)return;
  const w=rows[0].length;
  const get=(x,y)=>x>0&&x<w-1?marks.get(pack(x,y,w)):undefined;
  for(const a of marks.values())for(const b of marks.values()){
    if(a.x!==b.x||a.y>=b.y||(b.y-a.y)%2)continue;
    const r=(b.y-a.y)/2,x=a.x,y=a.y+r;
    if(!get(x-r,y)||!get(x+r,y))continue;
    // Allow for rounding when a radius is projected onto the diagonals.
    for(const q of new Set([Math.floor(r/Math.SQRT2),Math.ceil(r/Math.SQRT2)])){
      const dial=rays.map(([u,v])=>get(x+u*(u*v?q:r),y+v*(u*v?q:r)));
      if(!dial.every(Boolean))continue;
      const ink=rows[y][x];
      const active=dial.filter(m=>m.rim===ink);
      if(active.length!==1)continue;
      const rest=dial.filter(m=>m.rim!==ink);
      const {rim,core}=rest[0];
      if(!rest.every(m=>m.rim===rim&&m.core===core)||active[0].core===core)continue;
      return {x,y,ink,ground:core,accent:active[0].core,d:dial.indexOf(active[0]),dial};
    }
  }
}

// A full repeated edge at each end and two intact sides. Learn pitch and
// texture from the image, including the unpainted interval between rows.
function enclosure(rows) {
  for(let y=0;y<rows.length;y++){
    const row=rows[y];
    for(let x=0,end;x<row.length;x=end){
      end=x+1;
      while(end<row.length&&row[end]===row[x])end++;
      const span=end-x;
      if(span<16)continue;
      for(let pitch=4;pitch*4<=span&&y+4*pitch<=rows.length;pitch++){
        if(span%pitch||rows[y+pitch][x]!==row[x])continue;
        const motif=Array.from({length:pitch},(_,j)=>rows[y+j][x]);
        if(new Set(motif).size<3||motif.lastIndexOf(motif[0])>0)continue;
        const w=span/pitch;
        const band=(i,j)=>{
          for(let v=0;v<pitch;v++)for(let u=0;u<pitch;u++){
            if(rows[y+j*pitch+v][x+i*pitch+u]!==motif[v])return false;
          }
          return true;
        };
        const full=j=>{for(let i=0;i<w;i++)if(!band(i,j))return false;return true};
        if(!full(0))continue;
        for(let j=1;y+(j+1)*pitch<=rows.length;j++){
          if(!band(0,j)||!band(w-1,j))break;
          if(j<3||!full(j))continue;
          const h=j+1;
          const walls=Uint8Array.from({length:w*h},(_,k)=>+band(k%w,Math.floor(k/w)));
          return {x,y,w,h,walls,pitch,motif};
        }
      }
    }
  }
}

const turn=rows=>rows[0].map((_,i)=>rows.map(row=>row[i]).reverse());
function project(rows,dial,n) {
  let x=dial.x,y=dial.y;
  for(let j=0;j<n;j++){
    [x,y]=[rows.length-1-y,x];
    rows=turn(rows);
  }
  const g=enclosure(rows);
  if(!g)return;
  // Use the relative positions of the two instruments for handedness.
  // Local vectors and clicks are both mapped back to the incoming frame.
  const flip=x<g.x+g.pitch*g.w/2;
  if(flip){
    rows=rows.map(r=>r.slice().reverse());
    g.x=rows[0].length-g.x-g.pitch*g.w;
    g.walls=Uint8Array.from(g.walls,(_,i)=>g.walls[i+g.w-1-2*(i%g.w)]);
  }
  const external=rays.map(([dx,dy])=>{
    if(flip)dx=-dx;
    for(let j=0;j<n;j++)[dx,dy]=[dy,-dx];
    return indexOf(dx,dy);
  });
  return {g,rows,external,turns:n,flip};
}

function contents(rows,g,dial,external) {
  const {x,y,w,h,walls,pitch:s}=g;
  const vacant=new Set([dial.ground,dial.ink,dial.accent,g.motif.at(-1)]);
  const tiles=[];
  for(let k=0;k<w*h;k++){
    if(walls[k])continue;
    const left=x+k%w*s,top=y+Math.floor(k/w)*s;
    const inner=[],sides=[[],[],[],[]],tips=[];
    for(let v=0;v<s;v++)for(let u=0;u<s;u++){
      const ink=rows[top+v][left+u];
      const a=u===0||u===s-1,b=v===0||v===s-1;
      if(a&&b)tips.push(ink);
      else if(b)sides[v===0?0:1].push(ink);
      else if(a)sides[u===0?2:3].push(ink);
      else inner.push(ink);
    }
    // A background or illumination crosses an edge. One-pixel links do not.
    for(const side of sides)for(let i=1;i<side.length;i++){
      if(side[i]===side[i-1])vacant.add(side[i]);
    }
    tiles.push({k,inner,tips,sides});
  }
  const p=[],c=[],links=[],goals=[];
  let actor;
  for(const {k,inner,tips,sides} of tiles){
    // A direction marker may cover one corner of a destination.
    const mark=tips.find(x=>!vacant.has(x));
    if(mark!==undefined&&tips.filter(x=>x===mark).length>=3)goals.push({k,c:mark});
    if(inner.filter(x=>x===dial.ink).length>1){
      if(actor!==undefined)return;
      actor=k;
    }
    const body=inner.find(x=>!vacant.has(x));
    if(body===undefined)continue;
    if(inner.filter(x=>x===body).length<=inner.length/2)return;
    p.push(k);
    c.push(body);
    for(let i=0;i<sides.length;i++)if(sides[i].includes(body)){
      const [dx,dy]=rays[i];
      links.push({k,peer:k+dy*w+dx,c:body});
    }
  }
  if(actor===undefined||!p.length||p.includes(actor))return;
  g.goals=goals;
  return {a:actor,p,c,d:external.indexOf(dial.d),links};
}

export function readField(rows) {
  const dial=compass(rows);
  if(!dial)return;
  for(let n=0;n<4;n++){
    const view=project(rows,dial,n);
    if(!view)continue;
    const {g,external,turns,flip}=view;
    let support=0;
    for(let i=0;i<g.walls.length;i++){
      if(g.walls[i])continue;
      const ink=view.rows[g.y+g.pitch*Math.floor(i/g.w)][g.x+g.pitch*(i%g.w)];
      support+=Number(ink===g.motif.at(-1))-Number(ink===g.motif[0]);
    }
    if(support<=0)continue;
    const s=contents(view.rows,g,dial,external);
    if(!s)continue;
    const buttons=external.map(i=>{
      const {x,y}=dial.dial[i];
      return {x,y};
    });
    const axes=external.slice(0,4).map(i=>i+1);
    return {g,s,axes,buttons,turns,flip};
  }
}
