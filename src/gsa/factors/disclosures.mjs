// Reconstruct occupants independently after the intervention. A newly
// revealed support can revise a condition even on a successful motion.
import {tiles} from './tiling.mjs';
import {parts} from './facets.mjs';
import {identify} from './processes.mjs';
import {panel} from './terrain.mjs';

const all=(a,c)=>a.every(v=>v===c);
const most=a=>a.slice().sort((x,y)=>a.filter(t=>t===y).length-a.filter(t=>t===x).length)[0];
const present=(s,p)=>s.agents.includes(p)||s.crates.includes(p)||s.mirrors.includes(p)||s.threats.includes(p);

export function readOccupants(g,s){
  const map=tiles(s,g.m.stride,g.m.phase);
  if(!map||map.cells.length!==g.count)return;
  const agents=g.tones.map(()=>-1),crates=[],bridges=[],threats=[],mirrors=[];
  const unclaimed=[];
  const hazard=g.base.threats.map(i=>g.cells[i].center);
  let turn;
  for(const [i,t] of map.cells.entries()){
    t.i=i;
    if(t.lines.every(row=>all(row,t.lines[0][0])))continue;
    parts(t);
    const a=g.tones.indexOf(t.center);
    if(a>=0&&t.axial>=t.ends.length-1&&t.vertices.some(k=>k!==t.center)){
      if(agents[a]>=0)return;
      agents[a]=i;
      if(t.tip)turn=a;
      continue;
    }
    if(g.range&&t.ink.includes(g.tones[0])&&t.dominant!==g.tones[0]){
      t.lines=t.lines.map(r=>r.map(x=>x===g.tones[0]?t.dominant:x));
      parts(t);
    }
    if(t.flat)continue;
    t.corner=most(t.vertices);
    if(hazard.includes(t.center)&&all(t.ends,t.ends[0])&&t.center!==t.ends[0])threats.push(i);
    else if(t.center===t.corner&&all(t.ends,g.ink)){
      if(g.water[i])bridges.push(i);
    }else if(all(t.ends,g.ink))crates.push(i);
    else if(t.center===t.corner&&all(t.ends,t.ends[0])&&t.ends[0]!==t.corner&&t.corner!==g.signal)threats.push(i);
    else if(panel(t))mirrors.push(i);
    else unclaimed.push(t);
  }
  if(agents.includes(-1))return;
  for(const p of agents.concat(crates,threats,mirrors))if(g.water[p]&&!bridges.includes(p))bridges.push(p);
  bridges.sort((a,b)=>a-b);
  if(agents.length===1)turn=0;
  if(turn==null)return;
  return {state:{agents,turn,crates,bridges,threats,mirrors},map,unclaimed};
}

export function uncover(g,reading){
  const {state:s,unclaimed}=reading;
  const added=[];
  for(const t of unclaimed){
    const {i,corner,center,ends}=t;
    if(corner!==g.signal||g.barrier[i]||present(s,i))continue;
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
