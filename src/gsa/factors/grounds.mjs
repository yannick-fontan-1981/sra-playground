// Group marks on a metric supplied by the visible objects. A repeated
// ground, the centre of an enclosure and a moving outline are independent
// pieces of evidence. The descriptions are relative to their own frame.
import {vacantArgument} from './vacant-sites.mjs';
import {proposeSites} from './moving-destinations.mjs';
import {perimeter,underStroke} from './perimeter.mjs';
import {tiles} from './tiling.mjs';
import {unit,at,by,mode} from './scene.mjs';
import {annotate,rate,parts} from './facets.mjs';
const count=(a,c)=>a.filter(x=>x===c).length;

export function support(m,t,known){
  if(known?.floor!=null&&m.cells.some(x=>x.flat&&x.center===known.floor))return known.floor;
  const n=unit.slice(1).map(v=>m.at(at(t.p,v))).filter(Boolean);
  const bases=n.filter(x=>x.flat).map(x=>x.center);
  const plain=m.cells.filter(x=>x.flat&&x.center===t.rim);
  if(plain.length&&t.corners)return t.rim;
  return mode(bases)??mode(m.cells.filter(x=>x.flat).map(x=>x.center));
}
function outline(t){
  return t.corners&&t.center!==t.rim&&t.tip>0;
}
function scoreFrame(m){
  const flat=m.cells.filter(t=>t.flat).length;
  const regular=m.cells.filter(t=>!t.flat&&t.corners&&t.center!==t.rim).length;
  return (flat+regular)/m.cells.length+Math.log2(1+regular);
}

export function* surveys(s,knowledge,known){
  const count=by(s.objects.filter(t=>t.a===t.b&&t.a>=3&&3*t.a<=Math.min(s.w,s.h)),t=>t.a);
  const grids=known?[known]:[...count].filter(([,a])=>a.length>1)
    .sort(([,a],[,b])=>b.length-a.length).slice(0,3).map(([d])=>({d}));
  for(const {d,phase} of grids){
    const m=annotate(tiles(s,d,phase));
    for(const t of m.cells.filter(t=>outline(t)||known?.tones?.includes(t.center)&&t.tip&&t.axial===t.ends.length-1)){
      const guards=[],score=rate(knowledge?.actor,t,guards);
      const floor=support(m,t,known);
      if(floor==null||floor===t.center)continue;
      const v=scoreFrame(m);
      yield {d,phase:m.phase,m,active:t,floor,fit:v+score+Number(t.rim===floor)+Number(known?.tones?.includes(t.center)),score,guards};
    }
  }
}
export function remember(g){
  const {m:{stride,phase},floor,tones,goal,ink,signal,border}=g;
  const q=g.frame.outline;
  return {d:stride,phase,floor,tones,goal,cargo:ink,signal,border,
    ...q&&{outline:{tone:q.tone,radius:q.radius}}};
}

export function survey(s,knowledge,known){
  return [...surveys(s,knowledge,known)].sort((a,b)=>b.fit-a.fit)[0];
}

export function layers(view){
  const {m,active}=view;
  const cells=m.cells.map((t,i)=>({...t,i}));
  const outline=perimeter(m,active,view.outline);
  if(outline){
    for(const t of cells){
      const restored=underStroke(t,outline);
      if(restored){t.lines=restored;parts(t)}
      t.corner=mode(t.vertices);
    }
    return {cells,range:outline.radius,outline};
  }
  const halo=cells.filter(t=>t.code!==active.code&&t.ink.length===2&&
    t.ink.includes(active.center)&&t.dominant!==active.center&&t.width*2>m.stride**2);
  const radius=Math.max(0,...halo.map(t=>Math.max(...t.p.map((x,i)=>Math.abs(x-active.p[i])))));
  const edges=halo.filter(t=>t.p.some((x,i)=>Math.abs(x-active.p[i])===radius));
  const area=radius>0&&edges.length>=4*radius&&edges.length*2>=halo.length;
  if(area)for(const t of cells){
    if(t.code===active.code||!t.ink.includes(active.center)||t.dominant===active.center)continue;
    t.lines=t.lines.map(row=>row.map(x=>x===active.center?t.dominant:x));
    parts(t);
  }
  for(const t of cells)t.corner=mode(t.vertices);
  return {cells,range:area?radius:0};
}

const face=(t,color)=>t.enclosed&&t.center===color&&t.rim!==color;
function rimmed(cells,floor,tone){
  const goals=by(cells.filter(t=>face(t,floor)&&t.rim!==tone),t=>t.rim);
  return [...goals].map(([hue,sites])=>{
    const other=cells.filter(t=>!sites.includes(t)&&t.ink.includes(hue)).length;
    return {hue,sites,other};
  }).sort((a,b)=>a.other-b.other);
}
export function skeleton(view,knowledge,menu,known={},flags={}){
  const {active,floor,m}=view,{range,cells,outline}=layers({...view,outline:known.tones?.[0]===active.center?known.outline:undefined});
  const first=flags.movingGoals&&view.tracked?cells[m.cells.indexOf(active)]:cells.find(t=>t.code===active.code);
  if(!first)return;
  const audit=flags.vacancyCounts;
  if(audit)audit.audits++;
  if(audit&&flags.maskDestination)audit.withheld++;
  const goals=flags.maskDestination?[]:rimmed(cells,floor,first.center);
  if(!flags.maskDestination&&known.goal!=null){
    const sites=cells.filter(t=>t.corner===known.goal);
    if(sites.length)goals.unshift({hue:known.goal,sites,other:0});
  }
  const agents=cells.filter(t=>t!==first&&t.center!==floor&&t.center!==t.corner&&
    t.axial===t.ends.length&&!t.enclosed&&t.center!==known.link)
    .sort((a,b)=>Number(known.tones?.includes(b.center))-Number(known.tones?.includes(a.center))||
      rate(knowledge?.actor,b)-rate(knowledge?.actor,a));
  if(!flags.maskDestination&&known.goal==null)goals.sort((a,b)=>a.other-b.other||b.sites.length-a.sites.length);
  const prior=goals.find(x=>x.sites.length===1||menu.includes(6)&&x.sites.length<=agents.length+1)??
    (flags.inferVacancy?vacantArgument(cells,first,floor,menu.includes(6)?agents.length+1:1,audit):undefined);
  const dock=proposeSites(view,menu,cells,flags,prior);
  if(!dock)return;
  const bodies=dock.alternatives?[first]:[first,...agents.slice(0,dock.sites.length-1)];
  const tones=bodies.map(t=>t.center);
  if(view.tracked&&tones.length===1)tones[0]=view.tracked.tone;
  const tips=first.ends[first.tip-1];
  const unclaimed=cells.filter(t=>!t.flat&&!dock.sites.includes(t)&&!bodies.includes(t));
  const ground=unclaimed.filter(t=>t.corner===floor&&t.ends.every(c=>c===t.ends[0])&&t.ends[0]!==floor);
  const signal=known.signal??mode(ground.map(t=>t.ends[0]))??bodies.find(t=>t.corner!==floor)?.corner;
  const inputs=ground.filter(t=>t.ends[0]===signal);
  const pressure=unclaimed.filter(t=>t.corner===signal);
  const inside=t=>t.corner!==signal&&t.corner!==floor;
  const cargo=by(unclaimed.filter(t=>inside(t)&&t.enclosed&&t.center!==floor),t=>t.rim);
  const options=[...cargo].map(([ink,pieces])=>{
    const overlap=unclaimed.filter(t=>t.corner===signal&&t.ends.every(c=>c===ink));
    const proof=[];
    const score=rate(knowledge?.coupled,pieces[0],proof);
    const shared=cells.filter(t=>t!==pieces[0]&&t.ink.includes(ink)&&!pieces.includes(t)&&!overlap.includes(t)).length;
    return {ink,pieces:pieces.concat(overlap),score,proof,shared};
  }).sort((a,b)=>a.shared-b.shared||b.score-a.score||b.pieces.length-a.pieces.length);
  if(known.cargo!=null){
    const pieces=unclaimed.filter(t=>t.rim===known.cargo&&t.enclosed||t.ends.every(c=>c===known.cargo)&&t.corner===signal);
    options.unshift({ink:known.cargo,pieces,score:1,proof:[]});
  }
  return {m,range,outline,border:known.border,cells,bodies,tones,tips,dock,unclaimed,inputs,signal,pressure,options,floor,view};
}
