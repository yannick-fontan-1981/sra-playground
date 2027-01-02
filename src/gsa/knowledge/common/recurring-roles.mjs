// A position that is reoccupied in the same frame can reveal a pair
// of functional roles. Retain their local appearances, not the old layout.
import {move,unit,key,at,midpoint} from '../../factors/scene.mjs';
import {generation} from './generation.mjs';
import {assignment} from '../../factors/diverse-search.mjs';

const rectangle=([x,y],size)=>{
  const pre=(size-1)>>1;
  return [x-pre,y-pre,x-pre+size-1,y-pre+size-1];
};
export function glimpse(scene,point,size,g){
  const [x,y,r,b]=rectangle(point,size);
  if(x<0||y<0||r>=scene.w||b>=scene.h||!g.spend('inspected',size*size+4))return;
  const base=scene.rows[y][x];
  const border=scene.rows[y][r]===base&&scene.rows[b][x]===base&&scene.rows[b][r]===base;
  const masks=new Map();
  for(let j=y;j<=b;j++)for(let i=x;i<=r;i++){
    const tone=scene.rows[j][i];
    if(tone===base)continue;
    if(!masks.has(tone))masks.set(tone,[]);
    masks.get(tone).push((j-y)*size+i-x);
  }
  if(!g.spend('links',masks.size+1))return;
  const layers=Array.from(masks,([ink,sites])=>({ink,mask:sites.join('.'),area:sites.length}));
  layers.sort((a,b)=>b.area-a.area);
  return {border,base,layers,empty:!layers.length};
}

function imprint(scene,model,g){
  if(!model||!scene||model.rejected||model.aims.length!==1)return;
  const {pitch,points,initial,aims}=model;
  const origins=initial.concat(aims).map(i=>points[i]);
  const roles=origins.map(p=>glimpse(scene,p,pitch,g));
  if(!roles.every(v=>v?.border&&v.layers.length&&v.layers[0].area>1))return;
  const shapes=roles.map(v=>v.layers.filter(t=>t.area>1).map(t=>t.mask).sort());
  if(!g.spend('links',scene.all.length+shapes.flat().length)||
     new Set(shapes.map(a=>a.join('/'))).size!==roles.length)return;
  // The seed provides a cheap way to recover the registration of the
  // local grid. Keep its offset in that grid, never its global position.
  const [x,y,r,b]=rectangle(origins[0],pitch);
  const found=scene.all.filter(v=>v.x>x&&v.y>y&&v.r<r&&v.s<b&&v.area>1)
    .sort((u,v)=>v.area-u.area);
  if(!found.length||found[0].area===found[1]?.area)return;
  const marker=found[0];
  const offset=origins[0].map((v,i)=>v-marker.p[i]);
  return {size:pitch,shapes,seed:marker.shape,offset};
}

export function followRoles(){
  let source,pending;
  return {
    learn(scene,layer,cost){
      if(!layer||layer.rejected){pending=undefined;return}
      const g=generation(cost,'register-contact-roles');
      if(!pending){
        const pattern=imprint(scene,layer,g);
        if(!pattern)return {work:g.stats,learned:false};
        pending={pattern,confirmed:false};
      }
      if(!g.spend('comparisons',layer.established.length+2))return {work:g.stats};
      const independent=layer.established.includes('move-separately');
      const transmitted=layer.established.includes('carry-through-contact');
      pending.confirmed=independent&&transmitted&&layer.matched>=2;
      return {work:g.stats,registered:true,independent,transmitted,matched:layer.matched,
        candidate:pending.confirmed};
    },
    boundary(revoked){
      if(revoked)source=undefined;
      else if(pending?.confirmed)source=pending.pattern;
      pending=undefined;
    },
    recall(){return source}
  };
}

function registration(s,t,g){
  if(!g.spend('comparisons',s.all.length))return;
  const anchors=s.all.filter(v=>v.shape===t.seed);
  if(anchors.length!==1)return;
  const p=at(anchors[0].p,t.offset);
  const [x,y]=rectangle(p,t.size);
  return [((x%t.size)+t.size)%t.size,((y%t.size)+t.size)%t.size];
}

// When a more specific motif contains all parts of a simpler one,
// keep the evidence of containment. Do not create a second occupant.
export function bindSigns(shapes,v){
  if(!v.border)return [];
  const local=new Set(v.layers.map(t=>t.mask));
  const fits=shapes.filter(tags=>tags.every(t=>local.has(t)));
  return fits.filter(tags=>!fits.some(other=>other.length>tags.length&&tags.every(t=>other.includes(t))));
}
export function position(s,x,g){
  const agents=[],pool=[],marks=[];
  const features=x.pattern.shapes.reduce((n,v)=>n+v.length,0);
  if(!g.spend('comparisons',(features+3)*x.sites.length))return;
  const [control,cargo,station]=x.pattern.shapes;
  for(const i of x.sites){
    const q=glimpse(s,x.points[i],x.pattern.size,g);
    if(!q)return;
    const fits=bindSigns(x.pattern.shapes,q);
    if(fits.length>1)return;
    if(fits.includes(control))agents.push(i);
    if(fits.includes(cargo))pool.push(i);
    if(fits.includes(station))marks.push(i);
  }
  if(agents.length!==1||pool.length!==x.start.pool.length||pool.includes(agents[0]))return;
  // A symbol can be hidden by its current user. An unrelated
  // disappearance or an extra target must reopen the correspondence.
  const busy=new Set([...agents,...pool]);
  if(marks.some(j=>!x.destinations.includes(j))||
    x.destinations.some(j=>!busy.has(j)&&!marks.includes(j)))return;
  return {agent:agents[0],pool};
}


// A regular lattice of blank surfaces can survive the loss of a familiar
// pixel-scale feature. Recover candidate units before comparing motifs.
export function planes(scene,g){
  if(!g.spend('inspected',scene.all.length))return;
  const groups=new Map();
  for(const a of scene.all){
    if(!a.rectangular||a.a!==a.b||a.a<3)continue;
    const size=a.a,origin=[a.x%size,a.y%size];
    const k=[size,...origin].join('/');
    const v=groups.get(k)??{size,origin,instances:0};
    v.instances++;groups.set(k,v);
  }
  return Array.from(groups.values()).filter(v=>v.instances>1);
}

// Area of overlap of two finite, co-registered masks. The expected
// overlap of independent occupancies is a reference, not confidence.
export function affinity(u,a,v,b,g){
  const before=u.split('.').map(Number),after=new Set(v.split('.').map(Number));
  const extent=(i,j)=>Math.max(0,Math.min((i+1)*b,(j+1)*a)-Math.max(i*b,j*a));
  let total=0;
  for(const k of before){
    const x=k%a,y=Math.floor(k/a);
    for(let j=Math.floor(y*b/a);j<Math.ceil((y+1)*b/a);j++)
      for(let i=Math.floor(x*b/a);i<Math.ceil((x+1)*b/a);i++){
        if(!g.spend('comparisons'))return;
        if(after.has(j*b+i))total+=extent(x,i)*extent(y,j);
      }
  }
  const mass=before.length*b*b+after.size*a*a;
  return {overlap:total,margin:total-before.length*after.size,mass};
}
export function resize(pattern,parts,size,g,opts={}){
  const old=pattern.size,seen=new Map();
  if(!g.spend('inspected',2*parts.length))return;
  // A local pigment may coincide with a substrate. It can disappear
  // over a region of that tone while the figure itself persists.
  const grounds=new Set(parts.filter(v=>v.empty).map(t=>t.base));
  for(const v of parts){
    if(!v.border||v.empty)continue;
    const tags=v.layers.filter(t=>t.area>1&&(opts.requireAllMarks||!grounds.has(t.ink))).map(t=>t.mask).sort();
    if(!tags.length)continue;
    const name=tags.join('/');
    const record=seen.get(name)??{tags,n:0};
    record.n++;seen.set(name,record);
  }
  if(!g.spend('links',seen.size+pattern.shapes.length))return;
  const table=new Map(),columns=[];
  for(const [index,shape] of pattern.shapes.entries()){
    const options=[];
    for(const entry of seen.values()){
      if(!index&&entry.n!==1)continue;
      const count=Math.max(shape.length,entry.tags.length);
      if(count>8||!g.spend('constraints',count*2**(count-1)))return;
      const matrix=[];
      const mass=shape.reduce((s,k)=>s+k.split('.').length*size*size,0)+
        entry.tags.reduce((s,k)=>s+k.split('.').length*old*old,0);
      for(const u of shape){
        const row=Array(count).fill(0);
        for(const [j,v]of entry.tags.entries()){
          const name=u+'/'+v;
          const q=table.get(name)??affinity(u,old,v,size,g);
          if(!q)return;
          table.set(name,q);
          if(q.margin>0)row[j]=-q.overlap;
        }
        matrix.push(row);
      }
      const score=-assignment(matrix,count);
      if(score>0)options.push({shape:entry.tags,score,mass,instances:entry.n});
    }
    if(!options.length)return;
    columns.push(options);
  }
  // A contour can resemble both the controller and the destination.
  // Prefer an interpretation of all roles with disjoint instances and
  // matching cardinalities. Search by the most selective role first.
  const order=columns.map((_,i)=>i).sort((a,b)=>columns[a].length-columns[b].length);
  if(!g.spend('formed',columns.length,columns.length))return;
  const picked=[];
  let choices,best=-1,tied=false;
  function join(depth,value){
    if(depth===order.length){
      const tolerance=Number.EPSILON*Math.max(1,columns.length);
      if(value-best>tolerance){choices=picked.slice();best=value;tied=false}
      else if(Math.abs(value-best)<=tolerance)tied=true;
      return;
    }
    const i=order[depth];
    for(const t of columns[i]){
      if(!g.spend('comparisons',1+depth+(opts.separateSigns?columns[i].length:0)))return;
      if(picked.some((v,j)=>v&&(v.shape===t.shape||i&&j&&v.instances!==t.instances)))continue;
      if(opts.separateSigns&&columns[i].some(q=>q.score*t.mass>t.score*q.mass))continue;
      picked[i]=t;join(depth+1,value+t.score/t.mass);picked[i]=null;
      if(g.stats.cuts.length)return;
    }
  }
  join(0,0);
  if(!choices||tied||g.stats.cuts.length)return;
  return {size,shapes:choices.map(v=>v.shape),
    alignment:{from:old,to:size,parts:choices.map(t=>[t.score*2,t.mass,t.instances])}};
}

export function recognize(s,menu,g,pattern,opts={}){
  const dirs=menu.filter(move);
  if(!pattern||!dirs.length)return;
  const anchor=registration(s,pattern,g);
  if(anchor){
    const familiar=identify(s,pattern,g,opts,dirs,anchor,pattern.size);
    if(familiar||g.stats.cuts.length)return familiar;
  }
  if(opts.sameResolution)return;
  const candidates=planes(s,g)??[];
  let result;
  for(const {size,origin}of candidates){
    if(size===pattern.size&&key(origin)===key(anchor??[]))continue;
    if(!g.spend('formed',1,1))return;
    const reading=identify(s,pattern,g,opts,dirs,origin,size);
    if(g.stats.cuts.length||reading&&result)return;
    if(reading)result=reading;
  }
  return result;
}
function identify(s,source,g,opts,dirs,origin,size){
  const [x,y]=origin,points=[],index=new Map(),parts=[],agents=[],pool=[],destinations=[];
  const grounds=new Set();
  for(let j=y;j+size<=s.h;j+=size)for(let i=x;i+size<=s.w;i+=size){
    const p=midpoint([i,j,i+size-1,j+size-1]);
    const part=glimpse(s,p,size,g);
    if(!part||!g.spend('comparisons',3*part.layers.length+1))return;
    const slot=parts.length;
    points.push(p);index.set(key(p),slot);parts.push(part);
  }
  const pattern=source.size===size?source:resize(source,parts,size,g,opts);
  if(!pattern)return;
  const [control,cargo,station]=pattern.shapes;
  for(const [slot,part]of parts.entries()){
    const tags=bindSigns(pattern.shapes,part);
    const a=tags.includes(control),b=tags.includes(cargo),d=tags.includes(station);
    if(a)agents.push(slot);
    if(b)pool.push(slot);
    if(d)destinations.push(slot);
    if(Number(a)+Number(b)+Number(d)>1)return;
    if(a||b||d)grounds.add(part.base);
  }
  if(agents.length!==1||!pool.length||pool.length!==destinations.length||
     opts.keepCardinality&&pool.length!==1)return;
  if(!g.spend('links',points.length*(dirs.length+2)+pool.length,1))return;
  const site=(p,u)=>index.get(key(at(p,u,size)))??-1;
  const occupied=new Set([...pool,...agents,...destinations]);
  const sites=parts.flatMap((v,i)=>occupied.has(i)||v.empty&&grounds.has(v.base)?[i]:[]);
  const open=new Set(sites);
  const next=points.map(p=>unit.map((u,d)=>{
    if(!move(d)||!dirs.includes(d))return -1;
    const j=site(p,u);
    return open.has(j)?j:-1;
  }));
  if(sites.length<=occupied.size)return;
  const start={agent:agents[0],pool};
  return {pattern,points,sites,next,dirs,start,state:start,destinations};
}
