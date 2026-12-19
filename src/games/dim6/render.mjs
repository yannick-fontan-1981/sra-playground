/** DIM6 native ARC frame. The browser scales this indexed image without smoothing. */
const GRID=Object.freeze({width:7,height:9,cell:7,x:14,y:1});
const TOKENS='123456789ABCDE';
const BLACK=5;
const WHITE=0;
const PALETTE=Object.freeze(['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6']);
const COLOR_INDICES=Object.freeze([1,2,3,4,6,7,8,9,10,11,12,13,14,15]);
const makePalette=()=>[...PALETTE];
function makeColorMap(seed=1) {
  let s=2166136261;
  for(const c of String(seed))s=Math.imul(s^c.charCodeAt(0),16777619)>>>0;
  const random=()=>{s+=0x6D2B79F5;let n=s;n=Math.imul(n^(n>>>15),n|1);n^=n+Math.imul(n^(n>>>7),n|61);return((n^(n>>>14))>>>0)/4294967296;};
  const colors=[...COLOR_INDICES];
  for(let i=colors.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[colors[i],colors[j]]=[colors[j],colors[i]];}
  return Object.fromEntries([...TOKENS].map((token,i)=>[token,colors[i]]));
}
const DEFAULT_COLOR_MAP=Object.freeze(makeColorMap(1));
const tokenToIndex=(token,colorMap=DEFAULT_COLOR_MAP)=>token==='.'?BLACK:token==='W'?WHITE:colorMap[token];
const dot=(frame,x,y,c)=>{if(x>=0&&x<64&&y>=0&&y<64)frame[y][x]=c;};
function box(frame,x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(frame,x+i,y+j,c);}
function swatch(frame,x,y,w,h,colors,axis,colorMap) {
  colors.forEach((c,i)=>axis==='horizontal'
    ?box(frame,x,y+i*h/colors.length,w,h/colors.length,tokenToIndex(c,colorMap))
    :box(frame,x+i*w/colors.length,y,w/colors.length,h,tokenToIndex(c,colorMap)));
}
const same=(p,x,y)=>p&&p[0]===x&&p[1]===y;
const px=x=>GRID.x+x*GRID.cell;
const py=y=>GRID.y+y*GRID.cell;
function crateGlyph(frame,x,y,color) {
  box(frame,x,y,7,7,color);
  // Four clear notches distinguish cargo from a flat color region.
  for(const [i,j]of[[1,1],[4,1],[1,4],[4,4]])box(frame,x+i,y+j,2,2,BLACK);
  dot(frame,x+3,y+3,color);
}
function cursorTarget(frame,x,y,color) {
  box(frame,x,y,7,7,WHITE);
  for(let i=0;i<7;i++){dot(frame,x+i,y+i,color);dot(frame,x+i,y+6-i,color);}
}
function crateTarget(frame,x,y,color) {
  box(frame,x,y,7,7,color);
  box(frame,x+1,y+1,5,5,WHITE);
  for(let i=0;i<5;i++){dot(frame,x+1+i,y+1+i,color);dot(frame,x+1+i,y+5-i,color);}
}
function actorGlyph(frame,x,y,color) {
  box(frame,x+1,y,5,7,color);
  box(frame,x,y+1,7,5,color);
}
function supportRim(frame,x,y,color) {
  actorGlyph(frame,x,y,color);box(frame,x+1,y+1,5,5,BLACK);
}
function passengerGlyph(frame,x,y,color) {
  box(frame,x+2,y+1,3,5,color);box(frame,x+1,y+2,5,3,color);
}
/** Exact user sprite: floor rim, white 5x5 rim, black 3x3 well. */
function portalGlyph(frame,x,y,floor,pulse=false) {
  box(frame,x,y,7,7,floor);box(frame,x+1,y+1,5,5,WHITE);box(frame,x+2,y+2,3,3,pulse?WHITE:BLACK);
}
const PLATE=['SSSSSSS','SPPPPPS','SPWWWPS','SPWWWPS','SPWWWPS','SPPPPPS','SSSSSSS'];
const DOOR_CLOSED=['PPPPPPP','PPPSSSP','PPPPSSP','PSPPPSP','PSSPPPP','PSSSPPP','PPPPPPP'];
const DOOR_OPEN=['PPPPPPP','PSSSSSP','PSSSSSP','PSSSSSP','PSSSSSP','PSSSSSP','PPPPPPP'];
function colorOpen(state,level,color){
  const plates=(level.plates??[]).filter(p=>p.color===color);
  return plates.length>0&&plates.every(p=>state.actors.some(a=>a.x===p.x&&a.y===p.y)||state.tiles[p.y][p.x].under.length>0);
}
function stampGlyph(frame,gx,gy,rows,floorToken,paintToken,colorMap,onlyPaint){
  const x0=px(gx),y0=py(gy);
  for(let j=0;j<7;j++)for(let i=0;i<7;i++){
    const ch=rows[j][i];
    if(onlyPaint&&ch!=='P')continue;
    dot(frame,x0+i,y0+j,tokenToIndex(ch==='S'?floorToken:ch==='P'?paintToken:'W',colorMap));
  }
}

function render(state,level,options={}) {
  const frame=Array.from({length:64},()=>Array(64).fill(BLACK));
  const colorMap=options.colorMap??DEFAULT_COLOR_MAP,index=token=>tokenToIndex(token,colorMap);
  const selectedId=options.selectedId??state.selectedId;
  const selected=level.cursors.find(c=>c.id===selectedId);
  const motion=options.motion,push=motion?.cargo??motion?.push;
  const shownTile=(x,y)=>push&&same(push.from,x,y)?push.revealed:state.tiles[y][x];
  for(let y=0;y<GRID.height;y++)for(let x=0;x<GRID.width;x++) {
    const tile=shownTile(x,y);
    if(selected?.crate.includes(tile.color))crateGlyph(frame,px(x),py(y),index(tile.color));
    else box(frame,px(x),py(y),7,7,index(tile.color));
    if((level.portals??[]).some(p=>same(p,x,y))&&tile.under.length===0)portalGlyph(frame,px(x),py(y),index(level.grid[y][x]));
  }
  for(const plate of level.plates??[]){
    const cargo=shownTile(plate.x,plate.y).under.length>0;
    stampGlyph(frame,plate.x,plate.y,PLATE,level.grid[plate.y][plate.x],plate.color,colorMap,cargo);
  }
  for(const door of level.doors??[]){
    const cargo=shownTile(door.x,door.y).under.length>0;
    stampGlyph(frame,door.x,door.y,colorOpen(state,level,door.color)?DOOR_OPEN:DOOR_CLOSED,level.grid[door.y][door.x],door.color,colorMap,cargo);
  }
  for(const cursor of level.cursors) {
    if(!cursor.target)continue;
    const[x,y]=cursor.target;
    if(shownTile(x,y).under.length===0)cursorTarget(frame,px(x),py(y),index(cursor.color));
  }
  for(const target of level.crateTargets??[]) {
    const {x,y,color}=target,tile=shownTile(x,y);
    if(tile.under.length===0)crateTarget(frame,px(x),py(y),index(color));
    else if(tile.color===color&&!state.actors.some(a=>a.x===x&&a.y===y&&a.id!==tile.supportId))box(frame,px(x)+2,py(y)+2,3,3,WHITE);
  }
  const movingId=motion?.actorId;
  const drawArrival=(actor,x,y,moves=false)=>{
    const rule=level.cursors.find(c=>c.id===actor.id);
    const arrived=moves?motion.offset===7&&same(rule.target,actor.x+motion.dx,actor.y+motion.dy):same(rule.target,actor.x,actor.y);
    if(arrived)for(const[i,j]of[[0,0],[6,0],[0,6],[6,6]])dot(frame,x+i,y+j,WHITE);
  };
  // First draw stationary carriers. The rim remains in the carrier's color.
  for(const actor of state.actors) {
    if(actor.id===movingId||actor.supportId)continue;
    const rule=level.cursors.find(c=>c.id===actor.id),x=px(actor.x),y=py(actor.y);
    const passenger=state.actors.find(a=>a.supportId===actor.id&&a.id!==movingId),tile=shownTile(actor.x,actor.y);
    const cargo=tile.supportId===actor.id;
    if(passenger||cargo)supportRim(frame,x,y,index(rule.color));else actorGlyph(frame,x,y,index(rule.color));
    if(cargo) {
      box(frame,x+1,y+1,5,5,index(tile.color));box(frame,x+2,y+2,3,3,BLACK);dot(frame,x+3,y+3,index(tile.color));
      if((level.crateTargets??[]).some(t=>t.x===actor.x&&t.y===actor.y&&t.color===tile.color))box(frame,x+2,y+2,3,3,WHITE);
    }
    drawArrival(actor,x,y);
    if(actor.id===selectedId)dot(frame,x+(passenger||cargo?0:3),y+3,WHITE);
  }
  // A carried cursor occupies the inset. Never obscure both cursor colors.
  for(const actor of state.actors) {
    if(!actor.supportId||actor.id===movingId)continue;
    const rule=level.cursors.find(c=>c.id===actor.id),x=px(actor.x),y=py(actor.y);
    passengerGlyph(frame,x,y,index(rule.color));drawArrival(actor,x,y);
    if(actor.id===selectedId)dot(frame,x+3,y+3,WHITE);
  }
  if(push)crateGlyph(frame,px(push.from[0])+motion.dx*motion.offset,py(push.from[1])+motion.dy*motion.offset,index(push.color));
  if(motion) {
    const actor=state.actors.find(a=>a.id===movingId),rule=level.cursors.find(c=>c.id===movingId);
    const x=px(actor.x)+motion.dx*motion.offset,y=py(actor.y)+motion.dy*motion.offset;
    const inset=(motion.fromSupportId&&motion.offset<=2)||(motion.toSupportId&&motion.offset>=5);
    if(inset)passengerGlyph(frame,x,y,index(rule.color));else actorGlyph(frame,x,y,index(rule.color));
    drawArrival(actor,x,y,true);if(actor.id===selectedId)dot(frame,x+3,y+3,WHITE);
  }
  if(options.portalEffect) {
    const phase=options.portalEffect;
    for(const [gx,gy]of level.portals??[]) {
      const x=px(gx),y=py(gy);portalGlyph(frame,x,y,index(level.grid[gy][gx]),phase==='pulse');
      if(phase==='pulse')continue;
      const tile=state.tiles[gy][gx],bodies=state.actors.filter(a=>a.x===gx&&a.y===gy),size=phase==='contract'?3:5,offset=(7-size)/2;
      if(tile.under.length) {box(frame,x+offset,y+offset,size,size,index(tile.color));dot(frame,x+3,y+3,BLACK);}
      if(bodies.length) {
        const base=bodies.find(a=>!a.supportId)??bodies[0],passenger=bodies.find(a=>a.supportId),rule=level.cursors.find(c=>c.id===base.id);
        box(frame,x+offset,y+offset,size,size,index(rule.color));
        if(passenger)box(frame,x+3,y+2,1,3,index(level.cursors.find(c=>c.id===passenger.id).color));
        else if(tile.supportId)dot(frame,x+3,y+3,index(tile.color));
        if(bodies.some(a=>a.id===selectedId))dot(frame,x+3,y+3,WHITE);
      }
    }
  }
  level.cursors.forEach((c,i)=>{
    const y=1+9*i;
    const colors=role=>{
      const values=c[role],flash=options.legendFlash;
      if(!flash||flash.actorId!==c.id||flash.role!==role)return values;
      return flash.color&&values.includes(flash.color)?values.map(color=>color===flash.color?'W':color):values.map(()=>'W');
    };
    swatch(frame,0,y,4,8,colors('wall'),'vertical',colorMap);
    const cursorX=c.mode==='pull'?8:4,crateX=c.mode==='pull'?4:8;
    box(frame,cursorX,y,4,4,index(c.color));
    swatch(frame,crateX,y,4,4,colors('crate'),'vertical',colorMap);
    swatch(frame,4,y+4,8,4,colors('floor'),'horizontal',colorMap);
    if(c.id===selectedId){dot(frame,cursorX+1,y+1,WHITE);dot(frame,cursorX+1,y-1,WHITE);dot(frame,cursorX+2,y-1,WHITE);}
  });
  const completed=new Set(options.completed??[]),count=options.levelCount??8,y0=count>8?46:47;
  for(let i=0;i<count;i++) {
    box(frame,2,y0+i*2,9,1,completed.has(i)?14:3);
    if(i===options.levelIndex&&!completed.has(i))dot(frame,1,y0+i*2,WHITE);
  }
  for(const[x,y]of options.flash??[])if(x>=0&&x<GRID.width&&y>=0&&y<GRID.height)box(frame,px(x),py(y),7,7,WHITE);
  if(options.flashSelection&&selected){const i=level.cursors.indexOf(selected);box(frame,selected.mode==='pull'?8:4,1+9*i,4,4,WHITE);}
  return frame;
}
export {GRID,TOKENS,BLACK,WHITE,tokenToIndex,makePalette,makeColorMap,render,PLATE,DOOR_CLOSED,DOOR_OPEN};
