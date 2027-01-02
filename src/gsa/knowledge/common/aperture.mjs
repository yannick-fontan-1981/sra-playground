// A public moving aperture. A vanished patch is unknown while it
// touches the outer component. An exposed change supersedes a memory.
import {at,unit,move,key,midpoint,vector,contains} from '../../factors/scene.mjs';
import {translate,coincide} from './effect-observation.mjs';
import {sample,crop} from './scaled-observations.mjs';
import {marks} from './secondary-travel.mjs';

const gcd=(a,b)=>b?gcd(b,a%b):a;
export function outline(scene,position,g){
  if(!g.spend('inspected',4))return;
  const a=scene.label([0,0]);
  if(!a||a.bounded||!a.area||a.rectangular)return;
  if([scene.label([0,scene.h-1]),scene.label([scene.w-1,scene.h-1]),
      scene.label([scene.w-1,0])].filter(t=>t.color===a.color).length>=2&&a!==scene.label(position))return a;
}
function single(scene,blank,schema,g){
  if(!g.spend('inspected',scene.all.length))return;
  const candidates=[];
  for(const t of scene.all){
    if(!t.bounded||t.rectangular||!t.x||!t.y||t.color===blank.color||
       t.r>=scene.w-1||t.s>=scene.h-1)continue;
    const {a,b}=t;
    const step=schema?.step??(gcd(a,b)>1?crop(scene,t.bbox,blank.color,g,null)?.step:0);
    if(!step||step<=1||a<=step||b<=step||a%step||b%step||
      schema&&(schema.empty!==blank.color||a!==schema.width*step||b!==schema.height*step))continue;
    if(!g.spend('inspected',2*(a+b+2)))return;
    let pure=true;
    for(let i=t.x-1;i<=t.r+1;i++)
      if(scene.label([i,t.y-1])!==blank||scene.label([i,t.s+1])!==blank)pure=false;
    for(let j=t.y;j<=t.s;j++)
      if(scene.label([t.x-1,j])!==blank||scene.label([t.r+1,j])!==blank)pure=false;
    if(!pure)continue;
    const lens={box:t.bbox,width:a/step,height:b/step,step,empty:blank.color};
    const values=sample(scene,lens,g);
    if(values?.some(v=>v<0)&&values.every(v=>v===-1||v===t.color))candidates.push({...lens,values});
  }
  if(candidates.length===1)return candidates[0];
}
export function grid(scene,body,menu,g){
  const ctr=midpoint(body.box),pitch=body.pitch;
  const min=ctr.map((u,i)=>u-pitch*Math.floor(body.box[i]/pitch));
  const max=[scene.w,scene.h].map((u,i)=>u-1-body.box[i+2]+ctr[i]);
  const sites=new Map();
  for(let j=min[1];j<=max[1];j+=pitch)for(let i=min[0];i<=max[0];i+=pitch){
    const p=[i,j],index=key(p);
    sites.set(index,{p,index,box:translate(body.box,vector(ctr,p)),visits:0,neighbors:[]});
  }
  const dirs=menu.filter(move);
  if(!g.spend('links',sites.size*(dirs.length+1)))return;
  for(const u of sites.values())for(const d of dirs){
    const dest=sites.get(key(at(u.p,unit[d],pitch)));
    if(dest)u.neighbors.push({d,to:dest.index});
  }
  return sites;
}
export function frameOf(scene,initial,body,menu,prior,g){
  const pose=midpoint(body.box),a=outline(scene,pose,g),b=initial&&outline(initial,pose,g);
  if(!a||!b||a.color!==b.color||a.color===body.floor)return;
  const reading=single(scene,a,prior?.reading,g);
  if(!reading)return;
  const last=sample(initial,reading,g);
  if(!last||!last.every((v,i)=>v===reading.values[i]))return;
  const sites=grid(scene,body,menu,g);
  if(!sites||!g.spend('comparisons',2*sites.size))return;
  let reveal=0,lose=0,common=0,disagree=0;
  const reach=[];
  for(const {p}of sites.values()){
    if(contains(reading.box,p))continue;
    const before=initial.label(p),after=scene.label(p);
    if(after!==a)reach.push(vector(pose,p));
    if(before===b&&after!==a)reveal++;
    if(after===a&&before!==b)lose++;
    if(after!==a&&before!==b){
      if(before.color===after.color)common++;
      else disagree++;
    }
  }
  if(!reveal||!lose||common<=disagree||!reach.length)return;
  const {width,height}=reading;
  const unit=prior?.example?.step??1;
  if(unit>=reading.step)return;
  const report={relation:'registration',readings:reading.values,
    requirements:reading.values.map(()=>null),maintain:false,witnesses:[pose,midpoint(reading.box)]};
  return {pose,actor:body.focus.kind,offset:vector(body.focus.at,pose),pitch:body.pitch,
    background:body.floor,outer:a.color,reference:{width,height,step:unit,empty:prior?.example?.empty??a.color},
    sites,reading,report,reach,support:{reveal,lose,common,disagree},prior,
    motion:{lines:new Map(),observations:new Map(),revoked:new Set()},clock:0,
    targets:new Map(),signs:new Map(),labels:new Map(),stock:new Map(),spent:new Set(),blocked:new Set()};
}
function projection(scene,x,v,g){
  const {width:w,height:h,step,empty}=x.reference;
  if(v.color!==empty||!v.bounded||v.a<w*step||v.b<h*step)return;
  const p=midpoint(v.bbox),site=x.sites.get(key(p));
  if(!site)return;
  const i=p[0]-Math.floor(w*step/2),j=p[1]-Math.floor(h*step/2);
  const lens={...x.reference,box:[i,j,i+w*step-1,j+h*step-1],field:v.bbox};
  const values=sample(scene,lens,g);
  if(!values?.includes(-1)||new Set(values.filter(a=>a!==-1)).size!==1)return;
  return {location:p,example:{...lens,values}};
}
function glyph(scene,u,g){
  const [l,t,r,b]=u.box;
  if(!g.spend('inspected',(r-l+1)*(b-t+1)))return;
  const pixels=[];
  for(let j=t;j<=b;j++)for(let i=l;i<=r;i++)pixels.push(scene.rows[j][i]);
  return pixels.join(',');
}

// A marked site has a full floor rim. A partial tile near the boundary
// is revisited; it is never established by filling unknown pixels.
function margin(scene,x,u,g){
  // As on a fully exposed board, the reference's own boundary can
  // protrude into a neighbouring patch. Only discount exactly those
  // pixels. Unknown space outside the observed extent stays unknown.
  const [l,t,r,b]=u.box;
  if(!g.spend('comparisons',x.targets.size))return;
  for(const {example:{field}}of x.targets.values()){
    if(l>field[2]||r<field[0]||t>field[3]||b<field[1]||contains(field,u.p))continue;
    if(!g.spend('inspected',(r-l+1)*(b-t+1)))return;
    for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){
      if(contains(field,[i,j]))continue;
      if(scene.rows[j][i]!==x.background)return;
    }
    return {open:true,margin:true};
  }
}
function surface(scene,x,u,outer,g,options){
  const [l,t,r,b]=u.box;
  const a=scene.label([l,t]),z=scene.label([r,b]),m=scene.label(u.p);
  if(a.color===outer.color||z.color===outer.color||m.color===outer.color)
    return m.color===x.background&&!options.solidEdge?margin(scene,x,u,g):undefined;
  if(a.color!==x.background||z.color!==x.background)return {open:m.color===x.background};
  if(!g.spend('inspected',2))return;
  const x0=scene.label([l,b]),x1=scene.label([r,t]);
  if(x0.color===outer.color||x1.color===outer.color)return m.color===x.background&&!options.solidEdge?margin(scene,x,u,g):undefined;
  if(x0.color!==x.background||x1.color!==x.background)return {open:m.color===x.background};
  // A complete blank foreground component has no other body inside.
  if(!x.near.has(u.index))return {open:true};
  const token=glyph(scene,u,g);
  if(!token)return;
  const w=r-l+1;
  const cells=token.split(',');
  if(cells.some(v=>+v!==x.background)&&cells.every((v,i)=>+v===x.background||i%w>0&&i%w<w-1&&
    i>=w&&i<(b-t)*w))return {open:true,token};
  return {open:m.color===x.background};
}
function sign(x,token,site,g,options){
  let t=x.labels.get(token);
  if(!t){
    if(!g.spend('links',token.length))return;
    const schema=options.noPriorRole?null:x.prior?.symbols.get(token);
    const colors=new Set(token.split(',').map(Number).filter(v=>v!==x.background));
    const role=schema?.role??(colors.size>1?'ink':undefined);
    t={token,colors,role,prior:!!schema,order:options.noPriorOrder?undefined:schema?.order,
      maps:schema?.maps,restores:schema?.capacity,current:[],visits:[],events:[],seen:new Set()};
    x.labels.set(token,t);
  }
  t.current.push(site.index);
  t.seen.add(site.index);
  if(t.current.length>1&&!t.role)t.role='renewal';
  return t;
}
function movement(x,u,g){
  const m=x.motion.lines.get(u.index),line=[];
  for(let i=1;;i++){
    if(!g.spend('links'))return;
    const id=key(at(u.p,m.normal,i*x.pitch)),v=x.sites.get(id);
    if(!v?.open||v.token||x.targets.has(id))break;
    line.push(id);
  }
  m.line=line;
}
export function integrate(x,scene,g,options={}){
  const outside=outline(scene,x.pose,g),body=x.sites.get(key(x.pose));
  if(!outside||outside.color!==x.outer||!body)return;
  const newSites=[],denied=[],shown=[],changed=[];
  if(!g.spend('inspected',scene.all.length+x.labels.size+3*x.sites.size))return;
  for(const t of x.labels.values())t.current=[];
  x.near=new Set();
  for(const v of scene.all){
    if(v.color!==x.background&&v.a<x.pitch&&v.b<x.pitch){
      const pos=v.p.map((u,i)=>x.pose[i]+Math.round((u-x.pose[i])/x.pitch)*x.pitch);
      x.near.add(key(pos));
    }
    if(v.color!==x.outer||v===outside)continue;
    const target=projection(scene,x,v,g);
    if(!target)continue;
    const id=key(target.location);
    x.targets.set(id,target);shown.push(id);
  }
  for(const u of x.sites.values()){
    const id=u.index;
    if(u===body){
      if(!u.seen)newSites.push(id);
      u.open=true;u.seen=true;u.visits++;u.visible=true;
      continue;
    }
    const reference=shown.includes(id);
    const a=reference?{open:true}:surface(scene,x,u,outside,g,options);
    const visible=!!a;
    u.visible=visible;
    if(!a){
      if(options.eraseView){u.open=false;delete u.token;x.targets.delete(id)}
      continue;
    }
    if(!reference&&x.targets.delete(id))denied.push(id);
    if(!u.seen)newSites.push(id);
    if(u.seen&&(u.open!==a.open||u.token!==a.token))changed.push(id);
    u.seen=true;u.open=a.open;u.token=a.token;u.margin=!!a.margin;
    if(a.token&&!sign(x,a.token,u,g,options))return;
    if(!a.open||a.token||reference||u.checked)continue;
    const m=marks(scene,u,g,body.box);
    u.checked=!!m;
    if(m){
      x.motion.lines.set(id,{...m,line:[]});
      const fit=x.prior?.motion.get(m.tag);
      if(fit&&!options.noPriorDisplacement&&!x.motion.observations.has(m.tag))
        x.motion.observations.set(m.tag,{...fit,carried:true});
    }
  }
  for(const t of x.labels.values()){
    const id=t.current.length===1?t.current[0]:null;
    const last=t.visits.at(-1);
    if(id&&last?.id!==id&&last?.at===x.clock-1&&last.id&&x.sites.get(last.id).visible)t.mobile=true;
    if(last?.at===x.clock)t.visits.pop();
    t.visits.push({at:x.clock,id});
    if(t.mobile&&id&&t.last!==id){
      for(const old of t.seen)if(old!==id&&x.sites.get(old).token===t.token)
        delete x.sites.get(old).token;
      t.last=id;
    }
    if(t.role==='renewal'&&t.restores)x.stock.set(t.token,{capacity:t.restores});
  }
  for(const id of x.motion.lines.keys())movement(x,x.sites.get(id),g);
  if(g.stats.cuts.length)return;
  const unseen=[...x.targets.keys()].filter(k=>!shown.includes(k));
  return {discovered:newSites.length,changed:changed.length,denied,shown,unseen,
    signs:x.labels.size,extensions:x.motion.lines.size};
}
