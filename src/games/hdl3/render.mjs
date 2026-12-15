import {DIRS, SIDES, maskFor, shapeForPort, rotatePoints, findConnections} from './geometry.mjs';

export const PALETTE = Object.freeze(['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6']);
export const COLORS = Object.freeze({green:14,blue:9,brown:13});
export const HELD = Object.freeze({green:11,blue:10,brown:8});
export const ORIGIN = Object.freeze([2,2]);

function stationGlyph(m) {
  if(m.kind==='rotate') return [[1,1],[2,1],[3,2],[3,3]];
  const glyph = m.shape==='fork' ? [[1,1],[2,1],[3,1],[1,3],[2,3],[3,3]]
    : m.shape==='pin' ? [[1,2],[2,2],[3,2]]
    : m.shape==='J' ? [[2,1],[3,1],[3,2]] : [[3,2],[2,3],[3,3]];
  return rotatePoints(glyph,SIDES.indexOf(m.side)-SIDES.indexOf('E'));
}

export function render(state,level,options={}) {
  const grid=Array.from({length:64},()=>Array(64).fill(4));
  const put=(x,y,c)=>{if(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<64&&y<64)grid[y][x]=c;};
  const fill=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c);};
  const tile=(x,y,c)=>fill(2+x*5,2+y*5,5,5,c);
  const offset=options.offsets||{};
  const flash=new Set(options.flashIds||[]);
  const entities=[...state.crates,...state.actors];
  const bodyCovers=(x,y)=>entities.some(e=>{const [ox,oy]=offset[e.id]||[0,0];const ex=2+e.x*5+ox,ey=2+e.y*5+oy;return x>=ex&&x<ex+5&&y>=ey&&y<ey+5;});
  for(let y=0;y<12;y++)for(let x=0;x<12;x++)if(level.floor[y]?.[x]==='.')tile(x,y,1);
  for(const t of level.targets||[]) {
    const x=2+t.x*5,y=2+t.y*5,c=COLORS[t.color];
    for(let j=0;j<5;j++)for(let i=0;i<5;i++)if((i===0||i===4||j===0||j===4)&&!bodyCovers(x+i,y+j))put(x+i,y+j,c);
  }
  for(const m of level.mechanisms||[]) {
    const c=m.kind==='stamp'&&m.gender==='female'?6:15;
    tile(m.x,m.y,options.stationFlash?0:c);
    for(const [x,y] of stationGlyph(m))if(!bodyCovers(2+m.x*5+x,2+m.y*5+y))put(2+m.x*5+x,2+m.y*5+y,options.stationFlash?c:0);
  }
  const masks=new Map(entities.map(e=>[e.id,maskFor(e)]));
  const solids=new Map([...masks].map(([id,pixels])=>[id,new Set(pixels.map(p=>p.join(',')))]));
  // Recess shading belongs behind every solid piece, including male teeth
  // entering the socket. It follows the crate without adding any material.
  for(const crate of state.crates) {
    const [ox,oy]=offset[crate.id]||[0,0];
    for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(!solids.get(crate.id).has(`${x},${y}`))put(2+crate.x*5+x+ox,2+crate.y*5+y+oy,2);
  }
  for(const entity of entities) {
    const pixels=masks.get(entity.id), [ox,oy]=offset[entity.id]||[0,0];
    const c=flash.has(entity.id)?8:entity.kind==='crate'?COLORS[entity.color]:12;
    for(const [x,y] of pixels)put(2+entity.x*5+x+ox,2+entity.y*5+y+oy,c);
  }
  // Color only the real male pixels at a stable joint. A cavity always remains
  // a cavity; no overlay is allowed to invent material inside it.
  for(const joint of findConnections(state)) {
    const a=state.actors.find(e=>e.id===joint.actorId),c=state.crates.find(e=>e.id===joint.crateId);
    const ao=offset[a.id]||[0,0],co=offset[c.id]||[0,0];
    if(ao[0]!==co[0]||ao[1]!==co[1])continue;
    const ap=a.ports[joint.actorPortIndex],cp=c.ports[joint.cratePortIndex];
    const male=ap.gender==='male'?a:c,port=ap.gender==='male'?ap:cp,delta=offset[male.id]||[0,0];
    for(const [x,y] of shapeForPort(port).add)put(2+male.x*5+x+delta[0],2+male.y*5+y+delta[1],flash.has(male.id)?8:HELD[c.color]);
  }
  // A covered station retains its white mark on solid material only.
  for(const m of level.mechanisms||[]) {
    const occupant=entities.find(e=>e.x===m.x&&e.y===m.y&&!offset[e.id]);
    if(!occupant)continue;
    for(const [x,y] of stationGlyph(m))if(solids.get(occupant.id).has(`${x},${y}`))put(2+m.x*5+x,2+m.y*5+y,options.stationFlash?(m.gender==='female'?6:15):0);
  }
  for(const c of state.crates) {
    if(offset[c.id]||!(level.targets||[]).some(t=>t.x===c.x&&t.y===c.y&&t.color===c.color))continue;
    for(let y=1;y<=3;y++)for(let x=1;x<=3;x++)if(solids.get(c.id).has(`${x},${y}`))put(2+c.x*5+x,2+c.y*5+y,0);
  }
  const selected=state.actors.find(a=>a.id===state.selectedId);
  if(selected) {
    const [ox,oy]=offset[selected.id]||[0,0];
    put(4+selected.x*5+ox,4+selected.y*5+oy,0);
  }
  // Levels keep their outer row empty; this native one-pixel credit rail sits
  // below the playfield and never covers an active connector.
  const completed=new Set(options.completed||[]),count=options.levelCount||8;
  for(let i=0;i<count;i++)fill(4+7*i,63,5,1,completed.has(i)?14:3);
  return grid;
}
