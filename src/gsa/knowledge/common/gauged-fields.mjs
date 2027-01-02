// A miniature and two rows of repeated marks can give both an
// identification cue and an interval, even without a designated target.
// The site representation stays in public coordinates across new readings.
import {by,contains,encloses} from '../../factors/scene.mjs';

const inside=(t,x,y)=>contains(t.bbox,[x,y]);
const aligned=(a,b,d)=>a.bbox[1-d]<=b.bbox[3-d]&&b.bbox[1-d]<=a.bbox[3-d];
const ring=t=>t.a===t.b&&t.a>=3&&t.area===4*(t.a-1)&&
  t.mask.every(([x,y])=>!x||!y||x===t.a-1||y===t.b-1);
const count=(s,m)=>m.reduce((n,[x,y,c])=>n+Number(s.rows[y][x]===c),0);
function gauges(children,d,scale){
  const rows=[];
  for(const line of by(children,t=>t.kind+'@'+t.p[1-d]).values()){
    if(line.length<2||line.some(t=>Math.max(t.a,t.b)>=scale))continue;
    line.sort((a,b)=>a.p[d]-b.p[d]);
    const pitch=line[1].p[d]-line[0].p[d];
    if(pitch>0&&line.every((t,i)=>t.p[d]===line[0].p[d]+pitch*i))rows.push(line);
  }
  return rows;
}

// Describe the projected surface independently of the chosen strategy.
// A texture on the nominal background might be a spent site, not floor.
function inspect(s,ref,g){
  const {sites,rim,base,colors}=ref;
  if(!g.spend('inspected',sites.length*6))return;
  const bodies=[],peers=[],solid=[],vacant=new Set(),residue=[];
  for(const {i,x,y,r,b,center:[cx,cy]}of sites){
    const z=s.rows[y][x],c=s.rows[cy][cx];
    const even=[s.rows[y][r],s.rows[b][x],s.rows[b][r]].every(t=>t===z);
    if(even&&z===rim&&c!==rim)bodies.push({i,c});
    else if(even&&colors.has(z))peers.push(i);
    else if(even&&c===z&&z===base)vacant.add(i);
    else if(even&&c===z)solid.push(i);
    else residue.push(i);
  }
  if(bodies.length!==1)return;
  return {body:bodies[0].i,tone:bodies[0].c,peers,vacant,solid,residue};
}

function locate(s,t,panel,d,g){
  if(!g.spend('comparisons',s.all.length*3+t.area))return;
  if(inside(panel,...t.p))return;
  const scale=t.a,children=s.all.filter(v=>v!==panel&&encloses(panel.bbox,v));
  const anchors=children.filter(v=>v.color===t.color);
  if(anchors.length!==1)return;
  const a=anchors[0],interior=s.rows[t.p[1]][t.p[0]];
  if(!children.some(v=>v.color===interior&&v.p[d]===a.p[d]&&
    Math.abs(v.p[1-d]-a.p[1-d])<=Math.max(v.a,v.b)))return;
  const colors=new Set(children.filter(v=>v.rectangular&&v.p[d]!==a.p[d]&&aligned(v,a,d)).map(v=>v.color));
  if(!colors.size||colors.has(t.color))return;
  const [outside]=s.all.filter(v=>v!==panel&&!inside(panel,...v.p)).sort((a,b)=>b.area-a.area);
  if(!outside||colors.has(outside.color)||outside===t)return;
  const cols=Math.floor((s.w-t.x%scale)/scale),rows=Math.floor((s.h-t.y%scale)/scale);
  const sites=[],half=Math.floor(scale/2);
  if(!g.spend('formed',cols*rows))return;
  for(let i=0;i<cols*rows;i++){
    const x=t.x%scale+scale*(i%cols),y=t.y%scale+scale*Math.floor(i/cols);
    const r=x+scale-1,b=y+scale-1;
    if(inside(panel,x,y)||inside(panel,r,b))continue;
    sites.push({i,x,y,r,b,center:[x+half,y+half]});
  }
  const ref={cols,rows,sites,rim:t.color,colors,base:outside.color};
  const reading=inspect(s,ref,g);
  if(!reading||!reading.peers.length||!reading.vacant.size)return;
  const {peers,body,solid,residue}=reading;
  const matter=[...solid,...residue,...peers,body];
  if(!g.spend('links',matter.length*2+children.length*3))return;
  const xs=matter.map(i=>i%cols),ys=matter.map(i=>Math.floor(i/cols));
  const walls=new Set(solid.map(i=>s.rows[Math.floor(i/cols)*scale+t.y%scale][i%cols*scale+t.x%scale]));
  const all=gauges(children,d,scale);
  const lines=all.filter(line=>!line.some(v=>aligned(v,a,d)));
  const ticks=lines.filter(q=>!colors.has(q[0].color)&&!walls.has(q[0].color));
  ticks.sort((a,b)=>b.length-a.length||a[0].area-b[0].area);
  const tick=ticks[0];
  if(!tick||tick.length<3||tick.length===ticks[1]?.length&&tick[0].area===ticks[1][0].area)return;
  const counters=all.filter(line=>line!==tick&&line.every(v=>!v.rectangular));
  if(counters.length!==1)return;
  const markers=line=>line.map(v=>[...v.point,v.color]);
  return {...ref,scale,clock:markers(tick),reserve:markers(counters[0]),
    limits:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],
    witness:[t.p,a.p,tick[0].p,counters[0][0].p]};
}

export function reference(s,g){
  if(!g.spend('inspected',s.all.length*2))return;
  const frames=s.all.filter(ring);
  if(!frames.length)return;
  let candidate;
  for(const panel of s.all){
    const d=panel.a===s.w&&panel.b*3<s.h?0:panel.b===s.h&&panel.a*3<s.w?1:null;
    if(d===null)continue;
    for(const t of frames){
      const q=locate(s,t,panel,d,g);
      if(g.stats.cuts.length||candidate&&q)return;
      if(q)candidate=q;
    }
  }
  return candidate;
}

export function gaugesAt(s,ref,g){
  if(!g.spend('inspected',ref.clock.length+ref.reserve.length))return;
  const view=inspect(s,ref,g);
  if(!view)return;
  const left=count(s,ref.clock),stock=count(s,ref.reserve);
  return {...view,left,stock};
}
