import {GRID,TOKENS,makePalette,makeColorMap,render} from './render.mjs';

/** All movement rules live here; the browser only displays returned native frames. */
export const DIRECTIONS=Object.freeze({N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]});
const copy=value=>structuredClone(value);
const inBounds=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<17&&y>=0&&y<21;
const validToken=token=>typeof token==='string'&&token.length===1&&(TOKENS.includes(token)||token==='.');
const isTarget=(rule,x,y)=>rule.target[0]===x&&rule.target[1]===y;
function validateLevel(level) {
  if(!level||!Array.isArray(level.grid)||level.grid.length!==21||level.grid.some(row=>typeof row!=='string'||row.length!==17||[...row].some(c=>!validToken(c))))throw new Error('DIMS requires a 17 × 21 color grid.');
  if(!Array.isArray(level.cursors)||level.cursors.length<2||level.cursors.length>5)throw new Error('DIMS requires two to five cursors.');
  const ids=new Set(),colors=new Set(),positions=new Set(),targets=new Set();
  for(const c of level.cursors) {
    if(typeof c.id!=='string'||!c.id||ids.has(c.id)||!TOKENS.includes(c.color)||c.color.length!==1||colors.has(c.color))throw new Error('Cursor IDs and colors must be distinct.');
    ids.add(c.id);colors.add(c.color);
    const roles=[...c.wall,...c.floor,...c.crate];
    if([c.wall,c.floor,c.crate].some(a=>!Array.isArray(a)||![1,2,4].includes(a.length))||roles.some(t=>!TOKENS.includes(t)||t.length!==1)||new Set(roles).size!==roles.length||roles.includes(c.color))throw new Error('Each cursor needs disjoint wall, floor and crate sets of one, two or four colors.');
    if(!inBounds(c.x,c.y)||positions.has(c.x+','+c.y)||!Array.isArray(c.target)||!inBounds(...c.target)||targets.has(c.target.join(',')))throw new Error('Cursor positions and targets must be distinct and on the grid.');
    if(level.grid[c.y][c.x]==='.'||level.grid[c.target[1]][c.target[0]]==='.')throw new Error('A cursor or target cannot occupy a universal wall.');
    positions.add(c.x+','+c.y);targets.add(c.target.join(','));
  }
}
export function initialState(level) {
  validateLevel(level);
  const tiles=level.grid.map((row,y)=>[...row].map((color,x)=>{
    const underneath=level.underlays?.[x+','+y];
    const under=underneath===undefined?[]:Array.isArray(underneath)?[...underneath]:[underneath];
    if(under.some(t=>!validToken(t)||t==='.'))throw new Error('Underlays must use associated floor colors.');
    return {color,under};
  }));
  return {tiles,actors:level.cursors.map(({id,x,y})=>({id,x,y})),selectedId:level.cursors[0].id};
}
export function roleAt(state,level,actorId,x,y) {
  if(!inBounds(x,y))return 'wall';
  const rule=level.cursors.find(c=>c.id===actorId);if(!rule)throw new Error('Unknown DIMS cursor.');
  const tile=state.tiles[y][x];
  if(tile.color==='.')return 'wall';
  if(isTarget(rule,x,y)&&tile.under.length===0)return 'floor';
  if(rule.floor.includes(tile.color))return 'floor';
  if(rule.crate.includes(tile.color))return 'crate';
  return 'wall';
}
export function isSolved(state,level) {
  return level.cursors.every(c=>{const a=state.actors.find(a=>a.id===c.id);return a&&isTarget(c,a.x,a.y);});
}
export function transition(state,level,actorId,dir) {
  const delta=DIRECTIONS[dir];if(!delta)throw new Error('Unknown DIMS direction.');
  const actor=state.actors.find(a=>a.id===actorId),rule=level.cursors.find(c=>c.id===actorId);
  if(!actor||!rule)throw new Error('Unknown DIMS cursor.');
  const [dx,dy]=delta,x=actor.x+dx,y=actor.y+dy;
  const refuse=(reason,blockedAt=[x,y])=>({state,changed:false,blocked:true,event:{kind:'blocked',reason,actorId,at:blockedAt},pushed:null});
  if(!inBounds(x,y))return refuse('boundary');
  if(state.actors.some(a=>a.x===x&&a.y===y))return refuse('actor');
  const role=roleAt(state,level,actorId,x,y);
  if(role==='wall')return refuse('wall');
  let pushed=null;
  if(role==='crate') {
    const tx=x+dx,ty=y+dy;
    if(!inBounds(tx,ty))return refuse('boundary',[tx,ty]);
    if(state.actors.some(a=>a.x===tx&&a.y===ty))return refuse('actor',[tx,ty]);
    if(roleAt(state,level,actorId,tx,ty)!=='floor')return refuse('push-destination',[tx,ty]);
    const source=state.tiles[y][x],destination=state.tiles[ty][tx];
    const under=[...source.under],candidate=under.shift();
    const revealed={color:rule.floor.includes(candidate)?candidate:rule.floor[0],under};
    pushed={color:source.color,from:[x,y],to:[tx,ty],revealed,covered:copy(destination)};
  }
  const next={...state,actors:state.actors.map(a=>a.id===actorId?{...a,x,y}:a)};
  if(pushed) {
    next.tiles=state.tiles.map(row=>row.slice());
    next.tiles[y][x]=pushed.revealed;
    const [tx,ty]=pushed.to;
    next.tiles[ty][tx]={color:pushed.color,under:[pushed.covered.color,...pushed.covered.under]};
  }
  return {state:next,changed:true,blocked:false,event:{kind:pushed?'push':'move',actorId,from:[actor.x,actor.y],to:[x,y]},pushed};
}

/** Synchronous campaign wrapper: every action ends at a stable native frame. */
export class DIMSGame {
  constructor(levels,options={}) {
    if(!Array.isArray(levels)||!levels.length||levels.length>9)throw new Error('DIMS expects one to nine levels.');
    this.levels=levels;
    this.seed=options.seed??1;
    this.palette=makePalette();
    this.colorMap=makeColorMap(this.seed);
    this.mode=options.mode==='practice'?'practice':'campaign';
    this.index=0;this.completed=new Set();this.history=[];
    this.totalActions=0;this.levelActions=levels.map(()=>0);
    this.status='NOT_FINISHED';this.current=initialState(levels[0]);
    this.event={kind:'load',blocked:false};
    this.lastFrames=[this.render()];this.lastDurations=[0];
  }
  render(state=this.current,options={}) {
    return render(state,this.levels[this.index],{palette:this.palette,colorMap:this.colorMap,completed:[...this.completed],levelIndex:this.index,levelCount:this.levels.length,...options});
  }
  snapshot() {
    return {index:this.index,current:copy(this.current),completed:[...this.completed],status:this.status,mode:this.mode};
  }
  restore(saved) {
    this.index=saved.index;this.current=copy(saved.current);this.completed=new Set(saved.completed);this.status=saved.status;this.mode=saved.mode;
  }
  observe() {
    return {
      game_code:'DIMS',state:this.status,level:this.index+1,levelCount:this.levels.length,
      levelsCompleted:this.completed.size,completed:[...this.completed],mode:this.mode,
      selectedId:this.current.selectedId,canUndo:this.history.length>0,totalActions:this.totalActions,
      levelActions:[...this.levelActions],event:copy(this.event),
      frame:this.lastFrames.at(-1),frames:this.lastFrames,frameDurationsMs:this.lastDurations,
      palette:[...this.palette],colorMap:{...this.colorMap},available_actions:this.status==='WIN'?[7]:[1,2,3,4,5,6,7],
      grid:{columns:GRID.width,rows:GRID.height,cellWidthPx:GRID.cell,cellHeightPx:GRID.cell,originXPx:GRID.x,originYPx:GRID.y},
    };
  }
  stable(event) {
    this.event=event;this.lastFrames=[this.render()];this.lastDurations=[0];return this.observe();
  }
  setSeed(seed) {
    this.seed=seed;this.colorMap=makeColorMap(seed);return this.stable({kind:'palette',blocked:false});
  }
  reset(options={}) {
    if(options.full) {
      this.mode='campaign';this.index=0;this.completed=new Set();this.totalActions=0;this.levelActions=this.levels.map(()=>0);
    } else this.completed.delete(this.index);
    this.current=initialState(this.levels[this.index]);this.status='NOT_FINISHED';this.history=[];
    return this.stable({kind:options.full?'restart':'reset',blocked:false});
  }
  practice(index) {
    if(!Number.isInteger(index)||index<0||index>=this.levels.length)throw new RangeError('Unknown DIMS level.');
    this.mode='practice';this.index=index;this.completed=new Set();this.totalActions=0;this.levelActions=this.levels.map(()=>0);this.history=[];
    this.current=initialState(this.levels[index]);this.status='NOT_FINISHED';
    return this.stable({kind:'practice',blocked:false});
  }
  cursorAtPixel(x,y) {
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>63||y<0||y>63)return undefined;
    if(x<12) {
      const i=Math.floor((y-1)/9),relative=y-1-i*9;
      if(i>=0&&i<this.levels[this.index].cursors.length&&relative>=0&&relative<8)return this.levels[this.index].cursors[i].id;
    }
    if(x<13||y<1)return undefined;
    const gx=Math.floor((x-13)/3),gy=Math.floor((y-1)/3);
    return this.current.actors.find(a=>a.x===gx&&a.y===gy)?.id;
  }
  step(action,data={}) {
    if(action&&typeof action==='object') {data=action.data??action;action=action.action??action.id;}
    if(typeof action==='string')action=/^ACTION\d$/.test(action)?Number(action.slice(-1)):Number(action);
    if(!Number.isInteger(action)||action<0||action>7)throw new RangeError('DIMS accepts ACTION0–ACTION7.');
    if(action===0)return this.reset();
    if(action===7) {
      if(!this.history.length)return this.stable({kind:'undo-empty',blocked:false});
      this.totalActions++;this.levelActions[this.index]++;
      this.restore(this.history.pop());
      return this.stable({kind:'undo',blocked:false});
    }
    if(this.status==='WIN')return this.stable({kind:'complete',blocked:false});
    const before=this.snapshot();
    this.totalActions++;this.levelActions[this.index]++;
    if(action===5||action===6) {
      const actors=this.levels[this.index].cursors;
      const nextId=action===5?actors[(actors.findIndex(a=>a.id===this.current.selectedId)+1)%actors.length].id:this.cursorAtPixel(data.x,data.y);
      if(!nextId||nextId===this.current.selectedId)return this.stable({kind:'select-unchanged',blocked:false});
      this.history.push(before);this.current={...this.current,selectedId:nextId};
      return this.stable({kind:'select',blocked:false,actorId:nextId});
    }
    const direction=['','N','S','W','E'][action],actorId=this.current.selectedId;
    const level=this.levels[this.index],rule=level.cursors.find(c=>c.id===actorId);
    const result=transition(this.current,level,actorId,direction);
    const legendFeedback=(role,position)=>{
      const color=inBounds(...position)?this.current.tiles[position[1]][position[0]].color:undefined;
      return {actorId,role,...(rule[role].includes(color)?{color}:{})};
    };
    this.event={...result.event,blocked:result.blocked};
    if(result.blocked) {
      const actor=this.current.actors.find(a=>a.id===actorId);
      const legendFlash=result.event.reason==='actor'?undefined:legendFeedback(roleAt(this.current,level,actorId,...result.event.at)==='crate'?'crate':'wall',result.event.at);
      this.lastFrames=[this.render(this.current,{flash:[[actor.x,actor.y],result.event.at],legendFlash}),this.render()];
      this.lastDurations=[75,0];return this.observe();
    }
    this.history.push(before);
    const [dx,dy]=DIRECTIONS[direction];
    const legendFlash=legendFeedback(result.pushed?'crate':'floor',result.event.to);
    this.lastFrames=[1,2].map(offset=>this.render(this.current,{motion:{actorId,dx,dy,offset,push:result.pushed},legendFlash}));
    this.current=result.state;this.lastFrames.push(this.render());this.lastDurations=[40,40,0];
    if(isSolved(this.current,this.levels[this.index])) {
      this.completed.add(this.index);
      this.lastFrames[this.lastFrames.length-1]=this.render();
      this.event={...this.event,completedLevel:this.index+1};
      if(this.mode==='campaign'&&this.index+1<this.levels.length) {
        this.lastDurations[this.lastDurations.length-1]=200;
        this.index++;this.current=initialState(this.levels[this.index]);
        this.lastFrames.push(this.render());this.lastDurations.push(0);
        this.event.advanced=true;
      } else {this.status='WIN';this.event.won=true;}
    }
    return this.observe();
  }
}
