// Form a candidate occupancy problem from a public raster without
// assuming a pitch, a directional vocabulary or a direct manipulation.
// No state of an interface or prior command semantics enter this reader.
import {at,by,inside,midpoint,move,vector,displacements} from '../../factors/scene.mjs';
import {raster} from './surfaces.mjs';

const signature = (points,w) => points.map(([x,y])=>w*y+x).sort((a,b)=>a-b).join('.');
const unique = a => a?.length===1 ? a[0] : undefined;
const same = (p,q) => p[0]===q[0] && p[1]===q[1];

function placement(scene,frame,hole,surface) {
  // The query numbers sites after adding an exterior one-pixel margin.
  const cells=hole.map(i=>[frame.x+i%(frame.a+2)-1,frame.y+Math.floor(i/(frame.a+2))-1]);
  if(!cells.every(([x,y])=>scene.rows[y]?.[x]===surface))return;
  const x=cells.map(p=>p[0]),y=cells.map(p=>p[1]);
  const box=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
  const a=box[2]-box[0]+1,b=box[3]-box[1]+1;
  const code=signature(cells.map(([u,v])=>[u-box[0],v-box[1]]),a);
  const options=(scene.cells.get([a,b].join())??[]).filter(t=>
    t.area===cells.length && t.color!==surface && !inside(t.bbox,frame.bbox) &&
    t.copies===1 && signature(t.mask,a)===code);
  if(!options.length)return;
  return {site:midpoint(box),frame:frame.signature,options};
}

// Equal-looking marks at distinct places remain distinct experiments.
// Estimate the concentration of one trial per mark in appearance space.
// No outcome is copied between marks, even when they look identical.
function allocate(actions,marks,q,budget,settings,diagnosis) {
  const size=actions.length+marks.reduce((n,g)=>n+g.length,0);
  if(!settings.allocateControls){
    if(size>8&&settings.observedActions)diagnosis.reason='control-capacity';
    return marks;
  }
  if(size>8)diagnosis.reason='control-capacity';
  if(!marks.length||settings.cutControls||marks.length===1)return marks;
  if(marks.length>8||marks.length>budget.tests)return;
  const method=!settings.byExtent&&q.lookup('effectiveChannels:r',['shares:line'],true);
  if(!settings.byExtent&&!method)return;
  const ranked=[];
  for(const group of marks){
    budget.tests--;
    const shares=[...by(group,t=>t.kind).values()].map(a=>a.length);
    const score=settings.byExtent?group[0].area:q.ask(method.output,{
      [method.inputs[0]]:shares
    },'distinguishable-controls').value;
    if(score==null)return;
    ranked.push({group,shares,score});
  }
  ranked.sort((a,b)=>b.score-a.score);
  diagnosis.priority=ranked.map(({shares,score})=>({shares,score}));
  return ranked.map(t=>t.group);
}
function commands(scene,menu,blocked,surface,q,budget,settings,diagnosis) {
  const actions=menu.filter(d=>move(d)||d===5).map(d=>({command:{d}}));
  if(!menu.includes(6))return actions;
  // Similar marks form alternative controls. An activation is an
  // experiment. Their placement does not determine the motion vector.
  const free=scene.objects.filter(o=>o.color!==surface&&!blocked.has(o.signature)&&
    !(o.container?.bounded && blocked.has(o.container.signature)));
  const marks=[...by(free,t=>t.shape).values()].filter(g=>g.length>=2&&(g.length<=8||settings.allocateControls));
  const chosen=allocate(actions,marks,q,budget,settings,diagnosis);
  if(!chosen)return [];
  diagnosis.candidates=actions.length+chosen.reduce((n,g)=>n+g.length,0);
  const add=(t,family)=>actions.push({command:{d:6,p:t.point},mark:t.signature,family});
  if(settings.sharePlaces){
    // Distribute the same eight places, preserving each group's internal
    // order. The rank only breaks ties in subsequent investigations.
    for(let i=0;actions.length<Math.min(8,diagnosis.candidates);i++)
      for(const [j,g] of chosen.entries())if(i<g.length&&actions.length<8)add(g[i],j);
    actions.sort((a,b)=>(a.family??-1)-(b.family??-1));
  }else{
    for(const [j,g] of chosen.entries())for(const t of g)add(t,j);
  }
  return settings.allocateControls?actions.slice(0,8):actions;
}

export function correspondences(scene,menu,q,budget,settings={},diagnosis={}){
  if(!menu.some(d=>d===6||move(d)||d===5)||scene.objects.length>128)return;
  const ground=scene.all.filter(t=>!t.bounded).sort((a,b)=>b.area-a.area);
  if(!ground[0]||ground[0].area===ground[1]?.area)return;
  const surface=ground[0].color;
  const frames=scene.objects.filter(t=>t.color!==surface&&!t.rectangular&&t.a>2&&t.b>2&&
    t.area<=512&&t.neighbors.has(ground[0].i));
  if(!frames.length||frames.length>8)return;
  const candidates=[];
  for(const f of frames){
    if(!budget.tests)return;
    budget.tests--;
    const holes=q.ask('appearance.holes',{'appearance.stroke':f.mask},'vacancy-shape').value;
    if(!holes)return;
    for(const hole of holes){
      if(!budget.tests)return;
      budget.tests--;
      const match=placement(scene,f,hole,surface);
      if(match)candidates.push(match);
    }
  }
  if(!candidates.length||candidates.length>4)return;
  const blocked=new Set(),actors=[],sites=[],framesUsed=[];
  for(const {site,frame,options} of candidates){
    const t=unique(options);
    // Equal sign and position are not interchangeable with identity.
    if(!t||blocked.has(t.signature)||blocked.has(frame))return;
    blocked.add(t.signature);blocked.add(frame);
    actors.push(t);sites.push(site);framesUsed.push(scene.objects.find(f=>f.signature===frame));
  }
  const keys=commands(scene,menu,blocked,surface,q,budget,settings,diagnosis);
  if(!keys.length||keys.length>8)return;
  return {actors,sites,frames:framesUsed,keys,extent:[scene.w,scene.h],
    ...(settings.allocateControls&&{allocation:{candidates:diagnosis.candidates??keys.length,
      priority:diagnosis.priority,admitted:keys.length}}),
    support:{...raster,sites:{status:'observed',because:'separate negative spaces'},
      participants:{status:'assumed',because:'unique congruent foreground bodies'},
      destination:{status:'assumed',because:'matching contours in the exterior material'}}};
}

export function positions(world){return world.actors.map(t=>t.p);}
export function identifyControl(world,scene,command){
  const t=command.d===6&&command.p&&scene.label(command.p);
  return world.keys.findIndex(k=>k.command.d===command.d&&
    (k.mark?k.mark===t?.signature:!command.p));
}

// Invert the visible-mask equation. The foreground is a registered
// silhouette, the occluder must have an independently witnessed contour.
// A partial fit is usable only if *all* placements but one are excluded.
function recover(world,current,t,live,budget){
  if(t.count!==1||t.area>128)return;
  const ink=current.inks.get(t.color)??[];
  const amount=ink.reduce((n,a)=>n+a.area,0);
  if(!amount||amount>=t.area)return;
  const obscures=new Set();
  for(const f of world.frames)if(live.has(f.signature))
    for(const [x,y] of f.mask)obscures.add((f.y+y)*current.w+f.x+x);
  if(!obscures.size)return;
  const [a,b]=ink[0].point;
  let answer;
  for(const [i,j] of t.mask){
    if(!budget.tests)return;
    budget.tests--;
    const x=a-i,y=b-j;
    if(x<0||y<0||x+t.a>current.w||y+t.b>current.h)continue;
    let visible=0,consistent=true;
    for(const [u,v] of t.mask) {
      if(current.rows[y+v][x+u]===t.color)visible++;
      else if(!obscures.has((y+v)*current.w+x+u)){consistent=false;break;}
    }
    if(!consistent||visible!==amount)continue;
    if(answer)return;
    const bbox=[x,y,x+t.a-1,y+t.b-1],p=midpoint(bbox);
    answer={...t,x,y,r:bbox[2],s:bbox[3],bbox,p,signature:t.kind+'@'+p,
      reconstructed:{visible,hidden:t.area-visible}};
  }
  return answer;
}
export function relocate(world,prior,current,settings,budget){
  if(!same(world.extent,[current.w,current.h])||current.objects.length>128)return;
  const live=new Map(current.objects.map(t=>[t.signature,t]));
  if(world.keys.some(t=>t.mark&&!live.has(t.mark)))return;
  const {pairs}=displacements(prior,current);
  const actors=[];
  for(const t of world.actors){
    let next=live.get(t.signature)??pairs.find(r=>r.old===t)?.now;
    if(!next&&t.reconstructed&&t.count===1)next=unique(current.kinds.get(t.kind));
    if(!next&&settings.invertOcclusion)next=recover(world,current,t,live,budget);
    if(!next||next.copies!==1)return;
    actors.push(next);
  }
  const change=actors.map((v,i)=>vector(world.actors[i].p,v.p));
  const covered=[];
  for(const [i,f] of world.frames.entries()){
    if(live.has(f.signature))continue;
    if(settings.requireContours)return;
    let hidden=0;
    for(const [dx,dy] of f.mask){
      const point=[f.x+dx,f.y+dy];
      if(actors.includes(current.label(point)))hidden++;
      else if(current.rows[point[1]][point[0]]!==f.color)return;
    }
    if(!hidden||hidden===f.area)return;
    covered.push(i);
  }
  const estimated=actors.flatMap((t,i)=>t.reconstructed?[{i,...t.reconstructed}]:[]);
  return {actors,change,covered,estimated,partial:estimated.length>0||world.actors.some(t=>!!t.reconstructed)};
}

export function translate(world,state,deltas){
  const points=state.map((p,i)=>at(p,deltas[i]));
  for(const [i,t] of world.actors.entries()){
    const [x,y]=points[i],u=x-(t.p[0]-t.x),v=y-(t.p[1]-t.y);
    if(u<0||v<0||u+t.a>world.extent[0]||v+t.b>world.extent[1]||
      points.some((p,j)=>i!==j&&same(p,points[i])))return;
  }
  return points;
}
