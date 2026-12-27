// A frame can offer several coordinate systems. Recover translations by
// repeated neighbour gaps in each direction, retaining incomplete supports.
// Every member must be observed. Holes are not automatically empty places.
import {by,key,contains} from './scene.mjs';

function periods(items,along,across,width){
  const gaps=new Map();
  for(const line of by(items,t=>t[across]).values()){
    line.sort((a,b)=>a[along]-b[along]);
    for(let i=1;i<line.length;i++){
      const delta=line[i][along]-line[i-1][along];
      if(delta>=width)gaps.set(delta,(gaps.get(delta)??0)+1);
    }
  }
  return [...gaps].filter(([,n])=>n>1).sort(([a,n],[b,m])=>m-n||a-b).slice(0,3).map(([k])=>k);
}
function measure(members,dx,dy){
  const start=[Math.min(...members.map(t=>t.x)),Math.min(...members.map(t=>t.y))];
  const place=t=>[(t.x-start[0])/dx,(t.y-start[1])/dy];
  const sites=new Set(members.map(t=>key(place(t))));
  let right=0,down=0;
  for(const t of members){
    const [x,y]=place(t);
    if(sites.has(key([x+1,y])))right++;
    if(sites.has(key([x,y+1])))down++;
  }
  if(!right||!down)return;
  const {a,b}=members[0];
  const regularity=Math.sqrt(right*down)/members.length;
  const weight=members.length*a*b*(.6+regularity);
  return {members,start,step:[dx,dy],size:[a,b],place,weight,regularity};
}
// For a region-specific withdrawal, join frames whose full windows
// intersect. The largest connected window is defined by geometry only.
// A dense palette can itself be the largest window. The labels do not
// assert which region is the board, the command panel or a legend.
export function frameRegions(frames){
  const bounds=members=>[Math.min(...members.map(t=>t.x)),Math.min(...members.map(t=>t.y)),
    Math.max(...members.map(t=>t.r)),Math.max(...members.map(t=>t.s))];
  const boundsOf=frames=>bounds(frames.flatMap(t=>t.members));
  const area=([x,y,r,b])=>(1+r-x)*(1+b-y);
  const overlaps=([x,y,r,b],[a,c,d,e])=>a<=r&&x<=d&&y<=e&&c<=b;
  const left=new Map(frames.map(t=>[t,bounds(t.members)]));
  const regions=[];
  while(left.size){
    const seed=left.keys().next().value;
    const group=[seed];
    for(const t of group){
      const box=left.get(t);
      left.delete(t);
      for(const [other,b]of left)if(overlaps(box,b)&&!group.includes(other))group.push(other);
    }
    const box=boundsOf(group);
    regions.push({box,members:group,area:area(box)});
  }
  regions.sort((a,b)=>b.area-a.area);
  return regions;
}
function withholdRegion(list,audit){
  const regions=frameRegions(list);
  if(!regions.length)return list;
  const main=new Set();
  for(const r of regions){
    // Do not break a tie between equally large fields by screen order.
    const large=r.area===regions[0].area;
    if(large)for(const t of r.members)main.add(t);
    const k=(large?'primary/':'secondary/')+r.box.join(',');
    const counts=audit.regions[k]??={scenes:0,frames:0};
    counts.scenes++;
    counts.frames+=r.members.length;
  }
  return list.filter(t=>!(audit.cut&(main.has(t)?1:2)));
}
export function frames(scene){
  if(scene.frames)return scene.frames;
  const found=[];
  for(const population of scene.cells.values()){
    const {a,b}=population[0];
    if(population.length<4||Math.min(a,b)<2)continue;
    const widths=periods(population,'x','y',a),heights=periods(population,'y','x',b);
    for(const dx of widths)for(const dy of heights){
      const groups=by(population,t=>key([t.x%dx,t.y%dy]));
      for(const members of groups.values()){
        if(members.length<4)continue;
        const space=measure(members,dx,dy);
        if(space)found.push(space);
      }
    }
  }
  found.sort((a,b)=>b.weight-a.weight||b.members.length-a.members.length);
  const taken=new Set();
  scene.frames=found.filter(x=>{
    if(x.members.some(t=>taken.has(t.i)))return false;
    for(const t of x.members)taken.add(t.i);
    return true;
  });
  // Count fresh fits, never cache hits. This withdrawal affects only
  // rectangular frames supplied to the consumers of this module.
  const audit=scene.gridAudit;
  if(audit){
    audit.queried++;
    if(scene.frames.length)audit.positive++;
    if(audit.withhold)scene.frames=[];
    else if(audit.cut)scene.frames=withholdRegion(scene.frames,audit);
    if(scene.frames.length)audit.returned++;
  }
  return scene.frames;
}
function figure(scene,t){
  const ink=new Map(),tokens=[],shapes=new Map();
  for(let y=t.y;y<=t.s;y++)for(let x=t.x;x<=t.r;x++){
    const u=scene.label([x,y]);
    if(!u||u===t)continue;
    const k=key([x-t.x,y-t.y]);
    if(!shapes.has(u.color))shapes.set(u.color,[]);
    shapes.get(u.color).push(k);
    if(!ink.has(u.color))ink.set(u.color,ink.size+1);
    tokens.push(k+'='+ink.get(u.color));
  }
  const mask=t.a+'x'+t.b+'/';
  return {pattern:tokens.length?mask+tokens.join(';'):'',inks:[...ink.keys()],
    parts:[...shapes].map(([color,a])=>({color,form:mask+a.join(';'),size:a.length}))};
}
export function places(scene,space){
  if(space.places)return space.places;
  const cells=space.members.map(t=>({t,p:space.place(t),source:t.p,base:t.color,...figure(scene,t)}));
  const byHue=by(cells,x=>x.base);
  const byPattern=by(cells,x=>x.pattern);
  const dominant=[...byHue].sort(([,a],[,b])=>b.length-a.length)[0];
  const lookup=new Map(cells.map(x=>[key(x.p),x]));
  for(const x of cells){
    x.group=byHue.get(x.base);
    x.peers=byPattern.get(x.pattern);
    x.contrast=x.group.length<dominant[1].length;
  }
  return space.places={space,cells,byHue,byPattern,base:dominant[0],
    hit:p=>cells.find(x=>contains(x.t.bbox,p)),get:p=>lookup.get(key(p))};
}
export function layouts(scene){
  return frames(scene).map(t=>places(scene,t));
}

// A flat frame is only one possible lattice. Oblique generators below
// must explain ALL supplied observations at integral coordinates. The
// index is partial: a missing sample never creates an occupied site.
const det=([a,b],[c,d])=>a*d-b*c;
const delta=([x,y],[a,b])=>[a-x,b-y];
const unitHalf=([x,y])=>x>0||x===0&&y>0?[x,y]:[-x,-y];
const square=([x,y])=>x*x+y*y;

export function indexLattice(points,a,b){
  const pair=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isSafeInteger);
  if(!points.length||!pair(a)||!pair(b)||!points.every(pair))return;
  const area=det(a,b);
  if(!area)return;
  const origin=points[0];
  const locate=p=>{
    if(!pair(p))return;
    const q=delta(origin,p),u=det(q,b),v=det(a,q);
    if(u%area||v%area)return;
    return [u/area||0,v/area||0];
  };
  const project=([u,v])=>origin.map((x,i)=>x+a[i]*u+b[i]*v);
  const sites=new Map();
  for(const p of points){
    const uv=locate(p);
    if(!uv||sites.has(key(uv)))return;
    sites.set(key(uv),p);
  }
  const has=p=>sites.has(key(p));
  return {basis:[a,b],area:Math.abs(area),origin,locate,project,has,sites};
}

export function repeatedSteps(points){
  if(points.length<4||points.length>512)return [];
  const gaps=new Map();
  for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
    const step=unitHalf(delta(points[i],points[j]));
    if(!square(step))return [];
    const k=key(step);
    if(!gaps.has(k))gaps.set(k,{step,count:0});
    gaps.get(k).count++;
  }
  return [...gaps.values()].filter(t=>t.count>=2)
    .sort((a,b)=>b.count-a.count||square(a.step)-square(b.step)).slice(0,12);
}

export function latticeBases(points){
  const common=repeatedSteps(points);
  const spaces=[];
  for(let i=0;i<common.length;i++)for(let j=i+1;j<common.length;j++){
    const a=common[i],b=common[j];
    const space=indexLattice(points,a.step,b.step);
    if(!space)continue;
    spaces.push({...space,links:a.count+b.count,length:square(a.step)+square(b.step)});
  }
  return spaces.sort((a,b)=>b.links-a.links||a.length-b.length);
}
