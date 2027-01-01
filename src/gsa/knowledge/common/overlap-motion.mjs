// A vacated position is sometimes occupied in the same observation.
// Separate things whose reference points replace one another. The
// subsequent need for a contact is hypothetical until a second trial.
import {move,key,unit,at,midpoint} from '../../factors/scene.mjs';
import {coincide,feature,relocate,footprint} from './effect-observation.mjs';

function links(before,after,motion,g){
  if(!g.spend('inspected',before.objects.length))return;
  const shifted=new Map();
  for(const a of before.objects){
    if(a.copies!==1)continue;
    const root=feature(a),end=relocate(root,after,g);
    if(!end||!coincide(end.delta,motion))continue;
    const k=key(root.at),prev=shifted.get(k);
    if(!prev||a.area>prev.from.area)shifted.set(k,{from:root,to:feature(after.label(end.point))});
  }
  g.held(shifted.size);
  const pairs=[];
  if(!g.spend('links',shifted.size))return;
  for(const e of shifted.values()){
    const f=shifted.get(key(e.to.at));
    if(f)pairs.push([e,f]);
  }
  if(g.stats.cuts.length||pairs.length!==1)return;
  return pairs[0];
}

const boxAt=([x,y],step)=>[x-((step-1)>>1),y-((step-1)>>1),x+(step>>1),y+(step>>1)];
function register(scene,box,g){
  const extent=footprint(scene,box,g);
  if(!extent)return;
  const [x,y,r,b]=box;
  const corners=[[x,y],[x,b],[r,y],[r,b]].map(([i,j])=>scene.rows[j][i]);
  if(!g.spend('comparisons',4))return;
  const rim=corners.every(t=>t===corners[0])?corners[0]:null;
  return {box,point:midpoint(box),rim,...extent};
}
export function layerMotion(before,after,cue,motion,g,options={}){
  const pitch=Math.max(...motion.map(Math.abs));
  if(pitch<2||Math.min(...motion.map(Math.abs))!==0)return;
  const pair=links(before,after,motion,g);
  if(!pair||!pair.some(t=>coincide(t.from.at,cue.at)))return;
  const [rear,front]=pair;
  const [x,y]=boxAt(rear.from.at,pitch);
  const boards=[],look=new Map(),material=new Set();
  // Read the newly exposed surface and the old surface under the
  // leading part first. Keep labels local to this observation pair.
  for(const [s,p] of [[after,rear.from.at],[before,front.to.at]]){
    const q=register(s,boxAt(p,pitch),g);
    if(!q?.uniform)return;
    material.add(q.rim);
  }
  for(let j=((y%pitch)+pitch)%pitch;j+pitch<=before.h;j+=pitch)
    for(let i=((x%pitch)+pitch)%pitch;i+pitch<=before.w;i+=pitch){
      const q=register(before,[i,j,i+pitch-1,j+pitch-1],g);
      if(!q)return;
      q.slot=boards.length;
      look.set(key(q.point),q.slot);
      boards.push(q);
    }
  if(!g.spend('inspected',boards.length*6))return;
  const slot=p=>look.get(key(p)),initial=[slot(rear.from.at),slot(front.from.at)];
  const live=[slot(rear.to.at),slot(front.to.at)];
  if([...live,...initial].some(v=>v===undefined)||live[0]!==initial[1])return;
  const counts=new Map();
  for(const a of boards)if(a.uniform)counts.set(a.rim,(counts.get(a.rim)??0)+1);
  // A repeated plane meeting a known surface may be another ground.
  // Continuity can disprove this extension. Do not assume every uniform
  // patch is traversable when it has no such relation.
  const connections=[];
  for(const a of boards){
    a.next=unit.map((d,i)=>move(i)?slot(at(a.point,d,pitch))??-1:-1);
    if(!a.uniform||!material.has(a.rim))continue;
    for(const j of a.next)if(boards[j]?.uniform)connections.push([a.rim,boards[j].rim]);
  }
  if(!g.spend('links',4*boards.length+connections.length))return;
  if(!options.oneSurface)for(const [,t]of connections)if(counts.get(t)>1)material.add(t);
  const groups=new Map();
  for(const a of boards){
    const k=a.tones.slice().sort((x,y)=>x-y).join('/');
    groups.set(k,(groups.get(k)??0)+1);a.group=k;
    a.free=a.uniform&&material.has(a.rim)||initial.includes(a.slot);
  }
  const aims=[];
  for(const a of boards){
    if(a.free||!material.has(a.rim)||groups.get(a.group)>1)continue;
    const [x,y]=a.point;
    if(!options.anyFill&&before.rows[y][x]!==a.rim)continue;
    if(!g.spend('formed',1,1))return;
    a.free=true;
    aims.push(a.slot);
  }
  if(!aims.length||!g.spend('inspected',before.h*before.w)||!g.spend('formed',2,1))return;
  g.held(boards.length+look.size+groups.size+connections.length+aims.length);
  const points=boards.map(a=>a.point);
  const linksBySite=boards.map(a=>a.free?a.next.map(i=>boards[i]?.free?i:-1):[]);
  const observation={rear:[rear.from.at,rear.to.at],front:[front.from.at,front.to.at],
    surfaces:[...material],open:boards.filter(q=>q.free).length,
    targets:aims.map(i=>points[i]),rivals:['rigid-translation','contact-transfer','coincidence'],
    assumption:'maintain-contact-only-during-transmission'};
  return {pitch,initial,live,points,next:linksBySite,aims,observation,
    rear:rear.to,front:front.to,tests:0,matched:0,established:[],
    reference:before.rows.map(row=>Array.from(row))};
}
