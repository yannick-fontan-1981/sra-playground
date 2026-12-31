// Infer a manipulable relation from its visible instances. Locations use
// public pixel centres. No learned object identity crosses a boundary.
import {contains,at,by,key,unit,vector,taxicab} from '../../factors/scene.mjs';
import {layouts} from '../../factors/lattice.mjs';
import {alignments,orbit} from '../../factors/site-roles.mjs';
import {meshes} from '../../factors/mesh.mjs';
import {bearing} from '../../factors/itinerary.mjs';
import {directAccount} from './direct.mjs';
import {blocked} from '../../factors/visits.mjs';

const equal=(a,b)=>key(a)===key(b);
export function ring(t){
  if(t.a<3||t.b<3||t.rectangular)return false;
  const exterior=t.mask.filter(([x,y])=>!x||!y||x===t.a-1||y===t.b-1);
  return exterior.length===2*(t.a+t.b)-4;
}

// Refuse a negative inference ("cannot be a carrier / a destination /
// a sign") when an independent enclosure remains visible. The centre
// and optional token must belong to the same connected interior.
export function enclosed(t,p,cost,scene,token){
  if(!t.bounded||t.rectangular||t.a<3||t.b<3||t.mask.length>512||
     p[0]<=t.x||p[1]<=t.y||p[0]>=t.r||p[1]>=t.s)return;
  const w=t.a+2,n=w*(t.b+2),center=(p[1]-t.y+1)*w+p[0]-t.x+1;
  if(!cost.test(n)||!cost.assess(1,n*4))return;
  const q=cost.q??directAccount({limit:1});
  const components=q.ask('appearance.holes',{'appearance.stroke':t.mask},'competing-roles').value;
  const hole=components?.find(a=>a.includes(center));
  if(!hole)return;
  if(token!=null&&!hole.some(i=>scene.rows[t.y+Math.floor(i/w)-1][t.x+i%w-1]===token))return;
  return {frame:t.bbox,center:p,area:hole.length,...token!=null&&{token}};
}

// A mark on a cell's rim can be a command cue. Require independent
// internal support for a second role. Never widen the physical menu.
export function innerRole(scene,cell,cost,token){
  if(!cost.test(scene.objects.length))return;
  const [a,b,u,v]=cell.bbox;
  for(const t of scene.objects){
    if(t.color===cell.base||t.color===token||t.x<a||t.y<b||t.r>u||t.s>v)continue;
    const proof=enclosed(t,cell.p,cost,scene,token);
    if(proof)return proof;
  }
}

// Prefer a closed boundary. A unique interior motif is another
// witness when the background and the carrier happen to share a tone.
export function landmarks(s,cell,background,extra){
  const {p,bbox}=cell;
  const max=Math.max(bbox[2]-bbox[0],bbox[3]-bbox[1])+1;
  const candidates=s.objects.filter(t=>{
    if(t.copies!==1||t.area<=1||!contains(t.bbox,p)||t.scale>max+2||taxicab(t.p,p)>2)return false;
    if(t.margin>0)return true;
    if(!extra)return false;
    const support=enclosed(t,p,extra.cost);
    if(support)extra.anchors.set(t,support);
    return !!support;
  });
  return candidates.sort((a,b)=>Number(ring(b))-Number(ring(a))||
    Number(b.color!==background)-Number(a.color!==background)||
    Number(b.color!==cell.base)-Number(a.color!==cell.base)||
    b.area-a.area||a.i-b.i);
}

const arc=(to,barrier=false)=>({to,barrier});
function fromSpots(area,a,scene,cost,options){
  const {cells}=area,ids=new Map(cells.map((t,i)=>[key(t.p),i]));
  const start=ids.get(key(a.x.p)),offsets=orbit(a.shape);
  const points=cells.map(t=>({p:t.source,bbox:t.t.bbox,base:t.base,tones:[t.base,...t.inks]}));
  const edges=cells.map(t=>offsets.map(d=>ids.get(key(at(t.p,d)))).filter(i=>i!=null).map(i=>arc(i)));
  const dual=[];
  const goals=cells.flatMap((t,i)=>{
    if(i===start||!t.pattern||t.peers.length!==1)return [];
    if(!a.list.includes(t))return [i];
    if(!options.layers||options.noSharedTarget)return [];
    const support=innerRole(scene,points[i],cost);
    if(!support)return [];
    dual.push({role:'destination-on-control',site:i,support});
    return [i];
  });
  const offered=a.list.map(t=>ids.get(key(t.p)));
  return {points,edges,start,offered,goals,base:area.base,...dual.length&&{dual},
    law:'symmetry',condition:{tone:a.list[0].base,shape:a.shape},
    evidence:[offered.length,a.coverage,cells.length]};
}

function meshReading(s,g){
  if(g.cells.length<4||g.fit<.55)return;
  const points=g.cells.map(({p,bbox,lines,colors})=>({p,bbox,base:colors[0],tones:colors,ray:bearing(lines)}));
  const groups=[...by(points,t=>t.base)].sort((a,b)=>b[1].length-a[1].length);
  const [base,ordinary]=groups[0];
  if(ordinary.length*2<=points.length)return;
  // A candidate receptor is an enclosed opening in a repeated substrate.
  // A single field may contain both ordinary markings and an outline.
  const targets=points.flatMap(({p,bbox},i)=>{
    if(s.label(p)?.color!==base)return [];
    return s.objects.some(t=>t.color!==base&&ring(t)&&contains(t.bbox,p)&&
      contains(bbox,[t.x,t.y])&&contains(bbox,[t.r,t.s]))?[i]:[];
  });
  if(targets.length!==1)return;
  const origins=points.flatMap((t,i)=>(t.base!==base||!t.ray&&s.label(t.p)?.color!==base)&&!targets.includes(i)&&
    t.tones.length>=2?[i]:[]);
  if(origins.length!==1)return;
  const start=origins[0],cue=points[start],arrows=points.filter(t=>t.ray).length;
  // For each reading, the relation has to predict a location where
  // there is already visible support. Mixed readings remain uncertain.
  if(arrows&&(!cue.ray||arrows*2<=points.length))return;
  if(!arrows){
    const decorated=g.cells.filter(t=>t.i!==start&&!targets.includes(t.i)&&s.label(t.p)?.color!==base);
    if(decorated.length)return;
  }
  const edges=points.map(({ray},i)=>{
    const out=[];
    for(const d of ray?[ray]:unit.slice(1))for(let j=1;;j++){
      const to=g.neighbor(i,d,j);
      if(to==null)break;
      out.push(arc(to,!ray&&blocked(s,g,i,d,base)));
      if(!ray)break;
    }
    return out;
  });
  // Look for an accent occurring only along the projected direction.
  // If present, it can narrow the permitted next step.
  let offered=[],tone;
  if(cue.ray){
    const allowed=new Set(edges[start].map(e=>e.to));
    const groups=new Map();
    for(const [i,t]of points.entries()){
      if(i===start||targets.includes(i))continue;
      for(const u of t.tones)if(u!==base){
        if(!groups.has(u))groups.set(u,[]);
        groups.get(u).push(i);
      }
    }
    for(const [u,ids]of groups)if(ids.every(i=>allowed.has(i))&&ids.length>offered.length){
      tone=u;offered=ids;
    }
  }
  return {points,edges,start,offered,goals:targets,base,law:cue.ray?'orientation':'contact',
    condition:{tone},evidence:[offered.length,arrows||g.fit,points.length]};
}

export function exploreSpace(scene,cost,options={},consult){
  const views=[];
  function consider(h){
    if(!h||!h.goals.length||!h.edges[h.start].length)return;
    if(h.points.length>256||!cost.test(h.points.length))return;
    const extra=options.layers&&!options.noEnclosedEdge?{cost,anchors:new Map()}:undefined;
    const signs=landmarks(scene,h.points[h.start],h.base,extra);
    if(!signs.length||!cost.open())return;
    const tracks=signs.slice(0,options.firstOnly?1:3).map((t,id)=>({
      role:t.kind,anchor:t.p,id,offset:vector(h.points[h.start].p,t.p)
    }));
    if(extra?.anchors.size)for(const t of tracks){
      const support=extra.anchors.get(signs[t.id]);
      if(support)(h.dual??=[]).push({role:'enclosed-at-edge',site:h.start,id:t.id,support});
    }
    views.push({...h,tracks});
  }
  for(const area of layouts(scene)){
    if(area.cells.length>256||!cost.test(area.cells.length))continue;
    for(const a of alignments(area)){
      if(!a.x.pattern||!a.coverage||options.noOrbit)continue;
      consider(fromSpots(area,a,scene,cost,options));
    }
  }
  for(const g of meshes(scene)){
    if(!cost.test(g.cells.length))break;
    const r=meshReading(scene,g);
    if(r?.law==='orientation'&&options.noBearing)continue;
    if(r?.law==='contact'&&options.noContact)continue;
    consider(r);
  }
  const cmp=(a,b)=>b.evidence[0]-a.evidence[0]||b.evidence[1]-a.evidence[1]||b.evidence[2]-a.evidence[2];
  // Only optional factual role constraints, before any project exists.
  const narrowed=consult?.(scene,views,cost);
  if(narrowed?.length)views.splice(0,views.length,...narrowed);
  views.sort(cmp);
  if(views.length>1&&!cmp(views[0],views[1])&&!equal(views[0].points[views[0].start].p,views[1].points[views[1].start].p))
    return {lack:'conflicting-carriers',views:views.length};
  return views.length?{field:views[0],views:views.length}:{lack:'missing-movement',views:0};
}

export function offers(scene,h,where,options={}){
  const tone=h.condition.tone;
  const free=h.edges[where].filter(e=>!e.barrier).map(e=>e.to);
  if(tone==null||options.noCue)return free;
  const live=free.filter(i=>{
    const [x,y,u,v]=h.points[i].bbox;
    for(let a=y;a<=v;a++)for(let b=x;b<=u;b++)if(scene.rows[a][b]===tone)return true;
    return false;
  });
  // The signal can be hidden by a landmark. Do not invent all the
  // unmarked ordinary moves merely because one of them is blocked.
  const implied=free.filter(i=>h.goals.includes(i));
  return [...new Set(live.concat(implied))];
}
