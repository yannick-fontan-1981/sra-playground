// Reconstruct occupants independently after the intervention. A newly
// revealed support can revise a condition even on a successful motion.
import {perimeter,underStroke} from './perimeter.mjs';
import {tiles} from './tiling.mjs';
import {parts} from './facets.mjs';
import {identify,images} from './processes.mjs';
import {layers} from './grounds.mjs';
import {panel} from './terrain.mjs';
import {trackedOccupant} from './motion-view.mjs';

const all=(a,c)=>a.every(v=>v===c);
const most=a=>a.slice().sort((x,y)=>a.filter(t=>t===y).length-a.filter(t=>t===x).length)[0];
const present=(s,p)=>s.agents.includes(p)||s.crates.includes(p)||s.mirrors.includes(p)||s.threats.includes(p);

// A compacted reflector list belongs to the new observation. Earlier
// mirror indices still refer to the old list, including an item that
// has just disappeared. Both perspectives share the terrain evidence.
export function receiveFaces(g,faces){
  if(!faces||faces.length===g.reflectors.length&&faces.every((x,i)=>g.reflectors[i]===x))return g;
  const prior={...g};
  if(faces.length<g.reflectors.length)g.catalog??=g.reflectors;
  g.reflectors=faces;
  return prior;
}

export function readOccupants(g,s,prior){
  const map=tiles(s,g.m.stride,g.m.phase);
  if(!map||map.cells.length!==g.count)return;
  const agents=g.tones.map(()=>-1),crates=[],bridges=[],threats=[],mirrors=[];
  const mark=agents.length===1?g.frame?.view?.tracked:undefined;
  const mobile=mark&&trackedOccupant(map,mark.tag);
  if(mark&&!mobile)return;
  const unclaimed=[];
  let glow=g.range?g.tones[0]:undefined,radius=g.range;
  let outline;
  if(g.tones.length>1||g.frame?.outline){
    const a=map.cells.find(t=>{
      if(!g.tones.includes(t.lines[t.lines.length>>1][t.lines[0].length>>1]))return false;
      parts(t);
      return t.tip&&t.axial===t.ends.length-1;
    });
    if(a){
      const known=g.outlines?.get(a.center)??(g.tones[0]===a.center?g.frame?.outline:undefined);
      if(known||prior)outline=perimeter(map,a,known,prior);
      radius=outline?.radius??g.areas?.get(a.center)??(g.tones.length===1?g.range:0);
      if(!radius){
        for(const t of map.cells)parts(t);
        const layer=layers({active:a,m:map});
        radius=layer.range;outline=layer.outline;
      }
      if(radius)glow=outline?.tone??known?.tone??a.center;
    }
  }
  const reflections=new Set();
  const catalog=g.catalog??g.reflectors;
  const hazard=g.base.threats.map(i=>g.cells[i].center);
  let turn;
  for(const [i,t] of map.cells.entries()){
    t.i=i;
    if(t===mobile){parts(t);agents[0]=i;continue}
    if(t.lines.every(row=>all(row,t.lines[0][0])))continue;
    parts(t);
    const a=g.tones.indexOf(t.center);
    if(!mark&&a>=0&&t.axial>=t.ends.length-1&&t.vertices.some(k=>k!==t.center)){
      if(agents[a]>=0)return;
      agents[a]=i;
      if(t.tip)turn=a;
      continue;
    }
    if(radius&&t.ink.includes(glow)&&(outline||t.dominant!==glow)){
      // A moving outline can obscure a corner of a previously
      // identified object. Complete it only when every visible part agrees.
      const candidates=catalog.map(v=>g.cells[v.i]);
      if(g.conditions.some(c=>c.plates.includes(i)))candidates.push(g.cells[i]);
      const face=outline?undefined:candidates.find(v=>v.center===t.center&&
        t.lines.every((row,y)=>row.every((c,x)=>c===glow||c===v.lines[y][x])));
      t.lines=outline?underStroke(t,outline,candidates)??t.lines:face?.lines??t.lines.map(r=>r.map(x=>x===glow?t.dominant:x));
      parts(t);
    }
    if(t.flat)continue;
    t.corner=most(t.vertices);
    // A pad can carry the colour of the former occupant in its centre.
    // Its exposed arms still belong to the control layer.
    const released=!g.noExposed&&all(t.ends,g.signal)&&g.conditions.some(c=>c.plates.includes(i)&&c.hue===t.center);
    if(!released&&hazard.includes(t.center)&&all(t.ends,t.ends[0])&&t.center!==t.ends[0])threats.push(i);
    else if(t.center===t.corner&&all(t.ends,g.ink)){
      if(g.water[i]||g.barrier[i]?.submerged)bridges.push(i);
    }else if(all(t.ends,g.ink))crates.push(i);
    else if(!released&&t.center===t.corner&&all(t.ends,t.ends[0])&&t.ends[0]!==t.corner&&t.corner!==g.signal)threats.push(i);
    else if(catalog.length){
      // Distinguish the two faces of the same diagonal even when
      // their order in the scan reverses. Contact colours can cover a face.
      const visible=d=>t.ends[d-1]===g.signal||t.ends[d-1]===g.floor;
      const matches=(v,k)=>!reflections.has(k)&&g.cells[v.i].center===t.center&&
        (v.incline===panel(t)||t.corner===g.signal&&
        (t.vertices.includes(t.center)||!all(t.ends,g.signal)&&g.conditions.some(c=>c.plates.includes(i)))&&
        v.directions?.every(d=>t.ends[d-1]===g.signal));
      let reflection=catalog.findIndex((v,k)=>matches(v,k)&&v.directions?.every(visible));
      if(reflection<0)reflection=catalog.findIndex(matches);
      if(reflection>=0){
        reflections.add(reflection);
        mirrors[reflection]=i;
      }else{
        if(g.water[i]&&(
          t.enclosed&&t.center!==g.cells[i].center&&t.center!==g.floor&&
          !g.cells.some(v=>v.flat&&v.center===t.center)||
          t.corners&&t.axial===t.ends.length&&t.center!==t.rim&&
          !g.cells.some(v=>v.flat&&v.center===t.rim)))bridges.push(i);
        unclaimed.push(t);
      }
    }
    else unclaimed.push(t);
  }
  if(agents.includes(-1))return;
  const faces=catalog.filter((t,i)=>mirrors[i]!=null);
  if(mirrors.includes(undefined))mirrors.splice(0,mirrors.length,...mirrors.filter(x=>x!=null));
  for(const p of agents.concat(crates,threats,mirrors)){
    const under=most(map.cells[p].vertices);
    const material=g.barrier[p]?.submerged&&![g.floor,g.signal,g.ink].includes(under);
    if((g.water[p]||material)&&!bridges.includes(p))bridges.push(p);
  }
  bridges.sort((a,b)=>a-b);
  if(agents.length===1)turn=0;
  if(turn==null)return;
  const covered=g.gates.filter(t=>t.layered&&unclaimed.some(v=>v.i===t.i&&
    v.center!==g.floor&&v.center!==t.key)).map(t=>t.i);
  return {faces,state:{agents,turn,crates,bridges,threats,mirrors,...covered.length&&{covered}},map,unclaimed,radius,outline};
}

export function uncover(g,reading,previous){
  const {state:s,unclaimed}=reading;
  const added=[];
  for(const t of unclaimed){
    const {i,corner,center,ends}=t;
    if(corner!==g.signal||g.barrier[i]||present(s,i))continue;
    // A partial outline over an already visible input is not an
    // additional barrier. Only a previously occupied site qualifies.
    const vacated=previous&&present(previous,i)&&ends.filter(x=>x===most(ends)).length>=ends.length-1;
    if(!present(g.base,i)&&!vacated||g.conditions.some(t=>t.plates.includes(i))&&all(ends,g.signal))continue;
    const key=most(ends);
    const condition=g.conditions.find(c=>c.hue===key);
    if(!condition)continue;
    const open=center===g.floor;
    const missing=ends.findIndex(c=>c!==key);
    const dir=missing>=0?(missing%2?missing:missing+2):0;
    const gate={i,key,dir,open,condition};
    g.barrier[i]=gate;
    condition.linked.push(gate);g.gates.push(gate);added.push(i);
    for(const c of g.conditions)c.plates=c.plates.filter(k=>k!==i);
  }
  return added;
}
export const equal=(s,t)=>s&&t&&identify(s)===identify(t);

// A visible outline at a predicted destination lets us test an
// occlusion hypothesis without spending a command. The compared
// feature is the shape, independently of the ink of the preview.
export function simultaneous(g,{state:s,map}){
  if(s.agents.length<2||!s.mirrors.length)return false;
  const pairs=images(g,s,true);
  const visible=({from,to})=>{
    const t=map.cells[to];
    if(!t?.ends||t.flat||present(s,to)||t.ends[0]===g.floor||t.ends[0]===g.signal)return false;
    return s.agents.includes(from)?t.center===t.ends[0]&&all(t.ends,t.center)&&t.corner!==t.center:
      s.crates.includes(from)&&t.enclosed&&t.rim!==g.ink&&t.rim!==g.goal;
  };
  return pairs.some(p=>visible(p)&&pairs.some(q=>q.i===p.i&&q.radius<p.radius&&visible(q)));
}
