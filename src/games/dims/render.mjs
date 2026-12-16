/** DIMS: native 64×64 indexed-pixel renderer. No DOM, text, or interpolation. */
export const GRID = Object.freeze({width:17,height:21,cell:3,x:13,y:1});
export const TOKENS = '123456789ABCDE';
export const BLACK = 5;
export const WHITE = 0;
/** Canonical ARC-AGI-3 indices, never permuted or recolored. */
export const PALETTE = Object.freeze(['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6']);
const COLOR_INDICES = Object.freeze([1,2,3,4,6,7,8,9,10,11,12,13,14,15]);
export function makePalette() {return [...PALETTE];}
/** Only the assignment of semantic tokens to the 14 permitted indices varies. */
export function makeColorMap(seed = 1) {
  let s = 2166136261;
  for (const c of String(seed)) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0;
  const random = () => {s += 0x6D2B79F5;let n=s;n=Math.imul(n^(n>>>15),n|1);n^=n+Math.imul(n^(n>>>7),n|61);return ((n^(n>>>14))>>>0)/4294967296;};
  const colors = [...COLOR_INDICES];
  for (let i=colors.length-1;i>0;i--) {const j=Math.floor(random()*(i+1));[colors[i],colors[j]]=[colors[j],colors[i]];}
  return Object.fromEntries([...TOKENS].map((token,i)=>[token,colors[i]]));
}
const DEFAULT_COLOR_MAP = Object.freeze(makeColorMap(1));
export const tokenToIndex = (token,colorMap=DEFAULT_COLOR_MAP) => token === '.' ? BLACK : token === 'W' ? WHITE : colorMap[token];
const dot = (frame,x,y,c) => {if(x>=0&&x<64&&y>=0&&y<64)frame[y][x]=c;};
function box(frame,x,y,w,h,c) {for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(frame,x+i,y+j,c);}
function swatch(frame,x,y,w,h,colors,axis='vertical',colorMap=DEFAULT_COLOR_MAP) {
  // All alternatives form a line: vertical bands for walls/crates, horizontal for floors.
  const count=colors.length;
  colors.forEach((c,i)=>axis==='horizontal'
    ?box(frame,x,y+i*h/count,w,h/count,tokenToIndex(c,colorMap))
    :box(frame,x+i*w/count,y,w/count,h,tokenToIndex(c,colorMap)));
}
function target(frame,x,y,color) {
  for(let j=0;j<3;j++)for(let i=0;i<3;i++)dot(frame,x+i,y+j,(i===j||i+j===2)?color:WHITE);
}
const same = (point,x,y) => point && point[0]===x && point[1]===y;
export function render(state, level, options={}) {
  const frame = Array.from({length:64},()=>Array(64).fill(BLACK));
  const colorMap=options.colorMap??DEFAULT_COLOR_MAP,index=token=>tokenToIndex(token,colorMap);
  const selectedId = options.selectedId ?? state.selectedId;
  const motion=options.motion, movingPush=motion?.push, selected=level.cursors.find(c=>c.id===selectedId);
  const shownTile = (x,y) => movingPush&&same(movingPush.from,x,y)?movingPush.revealed:state.tiles[y][x];
  for(let y=0;y<21;y++)for(let x=0;x<17;x++)box(frame,13+x*3,1+y*3,3,3,index(shownTile(x,y).color));
  for(const cursor of level.cursors) {
    const [x,y]=cursor.target,tile=shownTile(x,y);
    // A pushed tile covers the destination, even if it is floor in another dimension.
    if(tile.under.length===0)target(frame,13+x*3,1+y*3,index(cursor.color));
  }
  if(movingPush)box(frame,13+movingPush.from[0]*3+motion.dx*motion.offset,1+movingPush.from[1]*3+motion.dy*motion.offset,3,3,index(movingPush.color));
  for(const actor of state.actors) {
    const rule=level.cursors.find(c=>c.id===actor.id),moves=motion?.actorId===actor.id;
    const x=13+actor.x*3+(moves?motion.dx*motion.offset:0),y=1+actor.y*3+(moves?motion.dy*motion.offset:0);
    box(frame,x,y,3,3,index(rule.color));
    const arrived=moves?motion.offset===3&&same(rule.target,actor.x+motion.dx,actor.y+motion.dy):same(rule.target,actor.x,actor.y);
    if(arrived)for(const [i,j]of[[0,0],[2,0],[0,2],[2,2]])dot(frame,x+i,y+j,WHITE);
    if(actor.id===selectedId)dot(frame,x+1,y+1,WHITE);
  }
  level.cursors.forEach((c,i)=>{
    const y=1+9*i;
    const colors=role=>{
      const values=c[role],flash=options.legendFlash;
      if(!flash||flash.actorId!==c.id||flash.role!==role)return values;
      return flash.color&&values.includes(flash.color)?values.map(color=>color===flash.color?'W':color):values.map(()=>'W');
    };
    swatch(frame,0,y,4,8,colors('wall'),'vertical',colorMap);
    box(frame,4,y,4,4,index(c.color));
    swatch(frame,8,y,4,4,colors('crate'),'vertical',colorMap);
    swatch(frame,4,y+4,8,4,colors('floor'),'horizontal',colorMap);
    if(c.id===selectedId){dot(frame,5,y+1,WHITE);dot(frame,12,y+1,WHITE);dot(frame,12,y+2,WHITE);}
  });
  const completed=new Set(options.completed??[]),green=14,muted=3;
  const levelCount=options.levelCount??8,progressY=levelCount>8?46:47;
  for(let i=0;i<levelCount;i++) {
    const y=progressY+i*2;
    box(frame,2,y,9,1,completed.has(i)?green:muted);
    if(i===options.levelIndex&&!completed.has(i))dot(frame,1,y,WHITE);
  }
  for(const pos of options.flash??[]) {
    if(pos[0]>=0&&pos[0]<17&&pos[1]>=0&&pos[1]<21)box(frame,13+pos[0]*3,1+pos[1]*3,3,3,WHITE);
  }
  if(options.flashSelection&&selected) {
    const i=level.cursors.indexOf(selected);box(frame,4,1+9*i,4,4,WHITE);
  }
  return frame;
}
