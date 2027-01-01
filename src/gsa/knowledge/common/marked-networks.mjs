// Perception of a periodic mesh, aligned exterior tallies, and
// oriented connected components crossing its internal boundaries.
// No privileged direction, hue, origin, cell size or count.
import {gcd,key,unit,at} from '../../factors/scene.mjs';
const ink=(s,[x,y])=>s.rows[y]?.[x];
const directions=unit.slice(1);
const range=n=>Array.from({length:n},(_,i)=>i);
function layout(s,u,g){
  const w=u.r-u.x,h=u.s-u.y;
  if(!u.margin||w<8||h<8||u.area<2*(w+h))return;
  if(!g.spend('inspected',2*(w+h)))return;
  for(let i=u.x;i<=u.r;i++)if(s.rows[u.y][i]!==u.color||s.rows[u.s][i]!==u.color)return;
  for(let j=u.y;j<=u.s;j++)if(s.rows[j][u.x]!==u.color||s.rows[j][u.r]!==u.color)return;
  const k=gcd(w,h);
  for(let pitch=k;pitch>=4;pitch--){
    if(k%pitch||w/pitch<2||h/pitch<2)continue;
    const nx=w/pitch,ny=h/pitch;
    if(nx*ny>64)continue;
    if(!g.spend('inspected',u.area+(nx+1)*(ny+1)))return;
    if(!u.mask.every(([x,y])=>!(x%pitch)||!(y%pitch)))continue;
    if(!range(ny+1).every(j=>range(nx+1).every(i=>
      s.rows[u.y+j*pitch][u.x+i*pitch]===u.color)))continue;
    const mid=Math.floor(pitch/2);
    const x=range(nx).map(i=>u.x+i*pitch+mid);
    const y=range(ny).map(j=>u.y+j*pitch+mid);
    const sites=y.flatMap(b=>x.map(a=>[a,b]));
    return {pitch,x,y,sites};
  }
}
function border(s,u,centers,axis,g){
  const other=1-axis,low=u.bbox[other],high=u.bbox[other+2];
  const indices=new Map(centers.map((p,i)=>[p,i]));
  let result;
  for(const sign of [-1,1]){
    if(!g.spend('inspected',s.objects.length*3+centers.length))return;
    const rows=centers.map(()=>[]);
    for(const obj of s.objects){
      const distance=sign===-1?low-obj.bbox[other+2]:obj.bbox[other]-high;
      if(distance<=0)continue;
      const twice=obj.bbox[axis]+obj.bbox[axis+2];
      const i=indices.get(Math.round(twice/2))??indices.get(Math.floor(twice/2));
      if(i==null||Math.abs(twice-2*centers[i])>1)continue;
      // An outlined empty unit can denote a zero. Its hollow interior
      // is part of the same mark, never an extra tally.
      const hollow=!obj.rectangular&&obj.a===obj.b&&obj.area===2*(obj.a+obj.b-2);
      if(!hollow&&!obj.rectangular||obj.container&&obj.container.a===obj.container.b&&
        !obj.container.rectangular&&obj.container.area===2*(obj.container.a+obj.container.b-2))continue;
      const along=axis?obj.b:obj.a,across=axis?obj.a:obj.b;
      if(!hollow&&along<across)continue;
      rows[i].push({distance,hollow,along,across,p:obj.p});
    }
    if(rows.some(r=>!r.length))continue;
    if(!g.spend('comparisons',s.objects.length*2))return;
    const first=rows.flat().find(t=>!t.hollow);
    if(!first||rows.some(r=>r.some(t=>t.hollow?r.length!==1:
      t.along!==first.along||t.across!==first.across)))continue;
    const ticks=rows.filter(r=>!r[0].hollow).map(r=>r.map(t=>t.distance).sort((a,b)=>a-b));
    const pattern=ticks.reduce((a,b)=>a.length>=b.length?a:b);
    if(!ticks.every(r=>r.every((v,i)=>v===pattern[i])))continue;
    if(result)return;
    result={sign,counts:rows.map(t=>t[0].hollow?0:t.length),
      witnesses:rows.map(r=>r[0].p),shape:[first.along,first.across]};
  }
  return result;
}

function enclosing(s,p,radius,blank){
  const boundary=directions.map(d=>{
    for(let i=1;i<=radius;i++){
      const v=ink(s,at(p,d,i));
      if(v!==blank)return [i,v];
    }
    return null;
  });
  const first=boundary[0];
  return first&&boundary.every(t=>t&&t[0]===first[0]&&t[1]===first[1])?first:undefined;
}
function runs(s,mesh,g){
  const {sites,pitch}=mesh;
  if(!g.spend('links',sites.length*(pitch*2+12)))return;
  const base=ink(s,sites[0]);
  const lookup=new Map(sites.map((p,i)=>[key(p),i]));
  const links=sites.map(p=>directions.flatMap(d=>{
    const n=lookup.get(key(at(p,d,pitch)));
    if(n===undefined)return [];
    return ink(s,at(p,d,Math.ceil(pitch/2)))===base?[n]:[];
  }));
  if(links.some((row,i)=>row.length>2||!row.every(j=>links[j].includes(i))||
      ink(s,sites[i])!==base))return;
  const roots=[];
  for(const [i,p]of sites.entries()){
    const mark=enclosing(s,p,Math.floor((pitch-1)/2),base);
    if(mark){
      if(links[i].length>1)return;
      roots.push(i);
    }
  }
  const visited=new Set(),paths=[];
  for(const root of roots){
    const path=[];
    let i=root,last;
    while(i!==undefined){
      if(visited.has(i))return;
      visited.add(i);path.push(i);
      const next=links[i].find(j=>j!==last);
      last=i;i=next;
    }
    paths.push(path);
  }
  if(visited.size===sites.length&&paths.some(r=>r.length>1))return {paths,base};
}

const total=v=>v.reduce((n,t)=>n+t,0);
export function infer(s,menu,g){
  if(!menu.includes(6)||!g.spend('inspected',s.all.length))return;
  let seen;
  for(const u of s.all){
    const mesh=layout(s,u,g);
    if(!mesh)continue;
    const horizontal=border(s,u,mesh.x,0,g),vertical=border(s,u,mesh.y,1,g);
    if(!horizontal||!vertical||String(horizontal.shape)!==String(vertical.shape))continue;
    const a=horizontal.counts,b=vertical.counts;
    if(!total(a)||total(a)!==total(b)||a.some(t=>t>b.length)||b.some(t=>t>a.length))continue;
    const network=runs(s,mesh,g);
    if(!network)continue;
    if(seen)return;
    const requirements=[...a,...b];
    seen={mode:'networks',features:['ordered-sites','one-origin','crossed-tallies',
      'shared-contribution','comparable-extents'],...mesh,...network,
      activated:[],limits:[a,b],extent:['prefix','suffix','single','whole'],
      report:{relation:'registration',readings:requirements.map(()=>0),requirements,
        witnesses:[...horizontal.witnesses,...vertical.witnesses],maintain:false}};
  }
  if(!g.stats.cuts.length)return seen;
}
