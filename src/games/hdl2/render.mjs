/* Native 64 × 64 indexed HDL2 observation, using the ARC sixteen-color palette. */
import { platePressed, gateOpen } from './engine.mjs';
const PALETTE = Object.freeze(['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6']);
const COLORS = Object.freeze({green:14,blue:9,brown:13});
const HELD = Object.freeze({green:11,blue:10,brown:8});
const NORMAL = {N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
const ACTOR = ['.OOO.','OOOOO','OOOOO','OOOOO','.OOO.'];
const TURN = [[1,1],[2,1],[3,2],[3,3]];
const EXCHANGE = [[1,1],[2,1],[3,1],[1,2],[3,2],[1,3],[2,3],[3,3]];
const SHAPES = {
  push: [[1,0],[3,0],[1,1],[3,1]],
  pull: [[2,0],[1,1],[2,1],[3,1]],
  drag: [[2,0],[2,1]]
};
function rotate(points, turns) {
  return points.map(([a,b]) => {
    let x=a,y=b;
    for (let i=0;i<turns;i++) { const old=x; x=4-y; y=old; }
    return [x,y];
  });
}
function handleShape(type, side) {
  return rotate(SHAPES[type],{S:0,W:1,N:2,E:3}[side]);
}
function mechanismShape(m) {
  if(m.kind==='rotate') return TURN;
  if(m.kind==='exchange') return EXCHANGE;
  // A miniature of the physical handle, anchored to the marked side.
  const points = m.type==='pull' ? [[2,2],[3,1],[3,2],[3,3]]
    : m.type==='push' ? [[2,1],[3,1],[2,3],[3,3]] : [[2,2],[3,2]];
  return rotate(points,{E:0,S:1,W:2,N:3}[m.side]);
}
function frame(state,level,options={}) {
  const grid=Array.from({length:64},()=>Array(64).fill(4));
  const pixel=(x,y,c)=>{if(x>=0&&y>=0&&x<64&&y<64) grid[y][x]=c;};
  const fill=(x,y,w,h,c)=>{for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++)pixel(x+dx,y+dy,c);};
  const tile=(x,y,c)=>fill(2+5*x,1+5*y,5,5,c);
  const dots=(x,y,points,c)=>points.forEach(([dx,dy])=>pixel(2+5*x+dx,1+5*y+dy,c));
  const flashes=options.flash||{};
  const lightCrates=new Set(flashes.crates||[]), lightActors=new Set(flashes.actors||[]);
  const pulseStations=new Set(flashes.mechanisms||[]);
  const pulseGates=new Set(flashes.gates||[]), pulsePlates=new Set(flashes.plates||[]);
  const gateBorder=(gate,index)=>{
    const pink=pulseGates.has(index)?0:7;
    for(let y=0;y<5;y++)for(let x=0;x<5;x++){
      if(x===0||x===4||y===0||y===4)pixel(2+5*gate.x+x,1+5*gate.y+y,(x+y)%2===0?gate.color:pink);
    }
  };
  const pressureMark=(plate,index)=>{
    const pink=pulsePlates.has(index)?0:7;
    dots(plate.x,plate.y,[[1,1],[3,1],[1,3],[3,3]],plate.color);
    dots(plate.x,plate.y,[[2,1],[1,2],[3,2],[2,3]],pink);
    // Keep the requested pink center even under a body. Only the selected
    // actor receives a stable white pixel; pressure is shown by occupancy
    // and the matching gate's interior, without duplicating that selection.
    dots(plate.x,plate.y,[[2,2]],pink);
  };
  for(let y=0;y<12;y++)for(let x=0;x<12;x++)if(level.floor[y][x]==='.')tile(x,y,1);
  for(const t of level.targets) {
    const x=2+5*t.x,y=1+5*t.y,c=COLORS[t.color];
    fill(x,y,5,1,c);fill(x,y+4,5,1,c);fill(x,y,1,5,c);fill(x+4,y,1,5,c);
  }
  (level.plates||[]).forEach(pressureMark);
  (level.gates||[]).forEach((gate,index)=>{
    tile(gate.x,gate.y,gateOpen(gate,state,level)?1:4);
    gateBorder(gate,index);
  });
  (level.mechanisms||[]).forEach((m,i)=>tile(m.x,m.y,pulseStations.has(i)?0:15));
  for(const c of state.crates) tile(c.x,c.y,lightCrates.has(c.id)?0:COLORS[c.color]);
  for(const a of state.actors) {
    const color=lightActors.has(a.id)?0:12;
    ACTOR.forEach((row,y)=>[...row].forEach((p,x)=>{if(p==='O')pixel(2+5*a.x+x,1+5*a.y+y,color);}));
  }
  // A crossing body leaves the gate's association rim visible.
  (level.gates||[]).forEach(gateBorder);
  // A held grip is the foreground of the interaction, even on a switch.
  const heldMarks=[];
  for(const c of state.crates)for(const h of c.handles) {
    const [dx,dy]=NORMAL[h.side],x=c.x+dx,y=c.y+dy;
    const held=state.actors.some(a=>a.x===x&&a.y===y&&!a.released);
    const color=lightCrates.has(c.id)?0:(held?HELD[c.color]:COLORS[c.color]);
    const shape=handleShape(h.type,h.side);
    if(held)heldMarks.push({x,y,shape,color});
    else dots(x,y,shape,color);
  }
  // Handles alone do not press plates. A body's overlay retains the link.
  (level.plates||[]).forEach((plate,index)=>{
    if(platePressed(plate,state))pressureMark(plate,index);
  });
  // Even when covered by a crate, the station's white mark remains observable.
  (level.mechanisms||[]).forEach((m,i)=>dots(m.x,m.y,mechanismShape(m),pulseStations.has(i)?15:0));
  // A matching destination adds a centered 3 x 3 white mark. Recompute it
  // from the current positions so moving off the target removes it.
  for(const c of state.crates) {
    if(level.targets.some(t=>t.x===c.x&&t.y===c.y&&t.color===c.color)) {
      // When a target is also a pressure plate, keep its circuit visible on
      // the rim while reserving the complete white 3 x 3 destination mark.
      const plateIndex=(level.plates||[]).findIndex(p=>p.x===c.x&&p.y===c.y);
      if(plateIndex>=0) {
        const plate=level.plates[plateIndex];
        dots(c.x,c.y,[[0,0],[4,0],[0,4],[4,4]],plate.color);
        dots(c.x,c.y,[[2,0],[0,2],[4,2],[2,4]],pulsePlates.has(plateIndex)?0:7);
      }
      fill(3+5*c.x,2+5*c.y,3,3,0);
    }
  }
  // None of the grip shapes touches the centre reserved for selection.
  for(const {x,y,shape,color} of heldMarks)dots(x,y,shape,color);
  const selected=state.actors.find(a=>a.id===state.selectedId);
  if(selected)pixel(2+5*selected.x+2,1+5*selected.y+2,0);
  const completed=new Set(options.completed||[]),count=options.levelCount||8;
  const start=Math.floor((64-(count*5+(count-1)*2))/2);
  for(let i=0;i<count;i++)fill(start+i*7,62,5,1,completed.has(i)?14:(i===state.levelIndex?0:3));
  return grid;
}
function paint(canvas,grid) {
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.imageSmoothingEnabled=false;
  const image=ctx.createImageData(64,64);
  const rgb=PALETTE.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
  for(let y=0;y<64;y++)for(let x=0;x<64;x++) {
    const i=(y*64+x)*4,[r,g,b]=rgb[grid[y][x]];
    image.data[i]=r;image.data[i+1]=g;image.data[i+2]=b;image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);
}
const api={PALETTE,COLORS,HELD,frame,paint,handleShape,mechanismShape};

export { PALETTE, COLORS, HELD, frame, paint, handleShape, mechanismShape };
export default api;
