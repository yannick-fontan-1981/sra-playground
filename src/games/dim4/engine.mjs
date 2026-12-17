import {GRID,TOKENS,makePalette,makeColorMap,render} from './render.mjs';

export const DIRECTIONS=Object.freeze({N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]});
const copy=value=>structuredClone(value);
const inBounds=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<GRID.width&&y>=0&&y<GRID.height;
const validToken=token=>typeof token==='string'&&token.length===1&&(TOKENS.includes(token)||token==='.');
const same=(point,x,y)=>Array.isArray(point)&&point[0]===x&&point[1]===y;
/** Initial geometry, measured before any crate or supporting cursor moves. */
export function layoutStats(level) {
  const cargoCells=new Set(),usableCells=new Set();
  const cursors=level.cursors.map(rule=>{
    let floorVisible=0,coveredFloor=0,crateCount=0,invalidUnderlays=0;
    for(let y=0;y<GRID.height;y++)for(let x=0;x<GRID.width;x++){
      const color=level.grid[y][x],key=x+','+y,value=level.underlays?.[key];
      const under=value===undefined?[]:Array.isArray(value)?value:[value];
      if(rule.floor.includes(color)){floorVisible++;usableCells.add(key);}
      if(rule.crate.includes(color)&&under.length){
        crateCount++;cargoCells.add(key);usableCells.add(key);
        if(rule.floor.includes(under[0]))coveredFloor++;else invalidUnderlays++;
      }
    }
    return {id:rule.id,color:rule.color,floorVisible,floorArea:floorVisible+coveredFloor,coveredFloor,crateCount,invalidUnderlays,
      crateGoalCount:(level.crateTargets??[]).filter(t=>rule.crate.includes(t.color)).length};
  });
  const spread=key=>Math.max(...cursors.map(c=>c[key]))-Math.min(...cursors.map(c=>c[key]));
  const occupied=new Set([...cargoCells,...level.cursors.map(c=>c.x+','+c.y)]);
  return {cursors,floorSpread:spread('floorArea'),visibleFloorSpread:spread('floorVisible'),
    crateTotal:cargoCells.size,cursorCount:cursors.length,usableCells:usableCells.size,
    occupiedCells:occupied.size,occupancy:usableCells.size?occupied.size/usableCells.size:0};
}
export function validateLevel(level) {
  if(!level||!Array.isArray(level.grid)||level.grid.length!==GRID.height||level.grid.some(row=>typeof row!=='string'||row.length!==GRID.width||[...row].some(c=>!validToken(c))))throw new Error('DIM4 requires a 10 × 12 color grid.');
  if(!Array.isArray(level.cursors)||level.cursors.length<2||level.cursors.length>5)throw new Error('DIM4 requires two to five cursors.');
  if(level.crateTargets!==undefined&&!Array.isArray(level.crateTargets))throw new Error('crateTargets must be an array.');
  const ids=new Set(),colors=new Set(),positions=new Set(),targets=new Set(),floorOwners=new Map();
  const addTarget=(x,y)=>{
    if(!inBounds(x,y)||targets.has(x+','+y)||level.grid[y][x]==='.')throw new Error('Targets must occupy distinct, non-black grid cells.');
    targets.add(x+','+y);
  };
  for(const c of level.cursors) {
    if(typeof c.id!=='string'||!c.id||ids.has(c.id)||typeof c.color!=='string'||c.color.length!==1||!TOKENS.includes(c.color)||colors.has(c.color))throw new Error('Cursor IDs and colors must be distinct.');
    ids.add(c.id);colors.add(c.color);
    if([c.wall,c.floor,c.crate].some(a=>!Array.isArray(a)||![1,2,4].includes(a.length)))throw new Error('Each role needs one, two or four colors.');
    const roles=[...c.wall,...c.floor,...c.crate];
    if(roles.some(t=>typeof t!=='string'||t.length!==1||!TOKENS.includes(t))||new Set(roles).size!==roles.length||roles.includes(c.color))throw new Error('Each cursor needs disjoint wall, floor and crate colors, excluding its own color. Other cursor colors are allowed.');
    if(!inBounds(c.x,c.y)||positions.has(c.x+','+c.y)||level.grid[c.y][c.x]==='.')throw new Error('Cursors must start on distinct, non-black grid cells.');
    positions.add(c.x+','+c.y);
    if(!c.floor.includes(level.grid[c.y][c.x]))throw new Error('Every cursor must start on its own compatible floor.');
    for(const color of c.floor){if(floorOwners.has(color))throw new Error('DIM4 forbids common floor colors between cursors.');floorOwners.set(color,c.id);}
    if(c.target!==undefined&&c.target!==null) {
      if(!Array.isArray(c.target)||c.target.length!==2)throw new Error('A cursor target must be [x,y].');
      addTarget(...c.target);
    }
  }
  for(const t of level.crateTargets??[]) {
    if(!t||typeof t.color!=='string'||t.color.length!==1||!TOKENS.includes(t.color)||!level.cursors.some(c=>c.crate.includes(t.color)))throw new Error('Each crate target must name a pushable color.');
    addTarget(t.x,t.y);
  }
  if(targets.size===0)throw new Error('DIM4 needs at least one cursor or crate objective.');
  for(const[key,value]of Object.entries(level.underlays??{})) {
    const p=key.split(',').map(Number),under=Array.isArray(value)?value:[value];
    if(p.length!==2||!inBounds(...p)||level.grid[p[1]][p[0]]==='.'||!under.length||under.some(t=>!validToken(t)||t==='.'))throw new Error('Underlays need a non-black tile and associated floor colors.');
  }
  const balance=layoutStats(level);
  if(balance.cursors.some(c=>c.crateCount<2))throw new Error('Every DIM4 cursor needs at least two physical crates.');
  if(balance.cursors.some(c=>c.invalidUnderlays))throw new Error('Every DIM4 crate needs an associated floor immediately underneath.');
  if(balance.floorSpread>2||balance.visibleFloorSpread>2)throw new Error('DIM4 floor surfaces must differ by at most two cells, both visible and under crates.');
}
export function initialState(level) {
  validateLevel(level);
  const tiles=level.grid.map((row,y)=>[...row].map((color,x)=>{
    const beneath=level.underlays?.[x+','+y];
    return {color,under:beneath===undefined?[]:Array.isArray(beneath)?[...beneath]:[beneath]};
  }));
  return {tiles,actors:level.cursors.map(({id,x,y})=>({id,x,y})),selectedId:level.cursors[0].id};
}
const cursorRule=(level,id)=>level.cursors.find(c=>c.id===id);
const actorsAt=(state,x,y,exceptId)=>state.actors.filter(a=>a.id!==exceptId&&a.x===x&&a.y===y);
export function carrierLoad(state,id) {
  const passenger=state.actors.find(a=>a.supportId===id);
  if(passenger)return {kind:'cursor',id:passenger.id};
  for(let y=0;y<GRID.height;y++)for(let x=0;x<GRID.width;x++)if(state.tiles[y][x].supportId===id)return {kind:'crate',x,y,color:state.tiles[y][x].color};
  return null;
}
function tileRole(rule,tile) {
  if(!tile||tile.color==='.')return 'wall';
  if(rule.floor.includes(tile.color))return 'floor';
  return rule.crate.includes(tile.color)?'crate':'wall';
}
/** The visible body is a surface; a loaded carrier cannot accept a third body. */
function surfaceAt(state,level,actorId,x,y) {
  if(!inBounds(x,y))return {role:'wall',reason:'boundary'};
  const rule=cursorRule(level,actorId),tile=state.tiles[y][x],bodies=actorsAt(state,x,y,actorId);
  if(tile.supportId) {
    const carrier=bodies.find(a=>a.id===tile.supportId);
    if(!carrier||bodies.length!==1)return {role:'wall',reason:'stack'};
    const role=tileRole(rule,tile);
    return role==='crate'?{role,crateSupportId:carrier.id}:{role:'wall',reason:role==='floor'?'stack':'wall'};
  }
  if(bodies.length) {
    if(bodies.length!==1)return {role:'wall',reason:'stack'};
    const body=bodies[0],bodyRule=cursorRule(level,body.id);
    if(body.supportId||carrierLoad(state,body.id))return {role:'wall',reason:'stack'};
    if(!rule.floor.includes(bodyRule.color))return {role:'wall',reason:'actor'};
    return {role:'floor',supportId:body.id,color:bodyRule.color};
  }
  return {role:tileRole(rule,tile),color:tile.color};
}
export function roleAt(state,level,actorId,x,y) {
  if(!cursorRule(level,actorId))throw new Error('Unknown DIM4 cursor.');
  return surfaceAt(state,level,actorId,x,y).role;
}
export function goalStatus(state,level) {
  const cursorItems=level.cursors.filter(c=>Array.isArray(c.target)).map(c=>{
    const a=state.actors.find(a=>a.id===c.id),[x,y]=c.target;
    return {kind:'cursor',actorId:c.id,color:c.color,x,y,filled:!!a&&a.x===x&&a.y===y};
  });
  const crateItems=(level.crateTargets??[]).map(t=>{
    const tile=state.tiles[t.y][t.x];
    return {kind:'crate',color:t.color,x:t.x,y:t.y,filled:tile.color===t.color&&tile.under.length>0&&!state.actors.some(a=>a.x===t.x&&a.y===t.y&&a.id!==tile.supportId)};
  });
  const items=[...cursorItems,...crateItems],cursorFilled=cursorItems.filter(t=>t.filled).length,crateFilled=crateItems.filter(t=>t.filled).length;
  return {total:items.length,filled:cursorFilled+crateFilled,cursorTotal:cursorItems.length,cursorFilled,crateTotal:crateItems.length,crateFilled,items};
}
export function isSolved(state,level) {const g=goalStatus(state,level);return g.total>0&&g.filled===g.total;}
export function transition(state,level,actorId,dir) {
  const delta=DIRECTIONS[dir];if(!delta)throw new Error('Unknown DIM4 direction.');
  const actor=state.actors.find(a=>a.id===actorId),rule=cursorRule(level,actorId);
  if(!actor||!rule)throw new Error('Unknown DIM4 cursor.');
  const[dx,dy]=delta,x=actor.x+dx,y=actor.y+dy;
  const refuse=(reason,at=[x,y])=>({state,changed:false,blocked:true,event:{kind:'blocked',reason,actorId,at},pushed:null});
  if(carrierLoad(state,actorId))return refuse('support-occupied',[actor.x,actor.y]);
  if(!inBounds(x,y))return refuse('boundary');
  const surface=surfaceAt(state,level,actorId,x,y);
  if(surface.role==='wall')return refuse(surface.reason??'wall');
  let pushed=null,supportTo=surface.supportId;
  if(surface.role==='crate') {
    const tx=x+dx,ty=y+dy;
    if(!inBounds(tx,ty))return refuse('boundary',[tx,ty]);
    const landing=surfaceAt(state,level,actorId,tx,ty);
    if(landing.role!=='floor')return refuse(landing.reason??'push-destination',[tx,ty]);
    const source=state.tiles[y][x],destination=state.tiles[ty][tx],under=[...source.under],candidate=under.shift();
    supportTo=source.supportId;
    if(supportTo&&!rule.floor.includes(cursorRule(level,supportTo).color))return refuse('unsupported-origin',[x,y]);
    // Restore the exact base beneath a live carrier. Else preserve DIM2's compatible reveal.
    const revealed={color:supportTo?(candidate??rule.floor[0]):rule.floor.includes(candidate)?candidate:rule.floor[0],under};
    pushed={color:source.color,from:[x,y],to:[tx,ty],revealed,covered:copy(destination),supportFrom:source.supportId??null,supportTo:landing.supportId??null};
  }
  const next={...state,actors:state.actors.map(a=>{
    if(a.id!==actorId)return a;
    const moved={...a,x,y};delete moved.supportId;if(supportTo)moved.supportId=supportTo;return moved;
  })};
  if(pushed) {
    next.tiles=state.tiles.map(row=>row.slice());next.tiles[y][x]=pushed.revealed;
    const[tx,ty]=pushed.to;
    next.tiles[ty][tx]={color:pushed.color,under:[pushed.covered.color,...pushed.covered.under],...(pushed.supportTo?{supportId:pushed.supportTo}:{})};
  }
  return {state:next,changed:true,blocked:false,event:{kind:pushed?'push':'move',actorId,from:[actor.x,actor.y],to:[x,y],
    supportFrom:actor.supportId??null,supportTo:supportTo??null,crateSupportFrom:pushed?.supportFrom??null,crateSupportTo:pushed?.supportTo??null,
    supportAssistedPush:!!pushed&&!!(actor.supportId||pushed.supportFrom||pushed.supportTo)},pushed};
}

/** Synchronous frame API, independent of any browser or timer. */
export class DIM4Game {
  constructor(levels,options={}) {
    if(!Array.isArray(levels)||!levels.length||levels.length>9)throw new Error('DIM4 expects one to nine levels.');
    this.levels=levels;this.seed=options.seed??1;this.palette=makePalette();this.colorMap=makeColorMap(this.seed);
    this.mode=options.mode==='practice'?'practice':'campaign';this.index=0;this.completed=new Set();this.history=[];
    this.totalActions=0;this.levelActions=levels.map(()=>0);this.levelMoves=levels.map(()=>0);this.levelPushes=levels.map(()=>0);
    this.status='NOT_FINISHED';this.current=initialState(levels[0]);this.event={kind:'load',blocked:false};
    this.lastFrames=[this.render()];this.lastDurations=[0];
  }
  render(state=this.current,options={}) {
    return render(state,this.levels[this.index],{colorMap:this.colorMap,completed:[...this.completed],levelIndex:this.index,levelCount:this.levels.length,...options});
  }
  snapshot(){return{index:this.index,current:copy(this.current),completed:[...this.completed],status:this.status,mode:this.mode,levelMoves:[...this.levelMoves],levelPushes:[...this.levelPushes]};}
  restore(saved){this.index=saved.index;this.current=copy(saved.current);this.completed=new Set(saved.completed);this.status=saved.status;this.mode=saved.mode;this.levelMoves=[...saved.levelMoves];this.levelPushes=[...saved.levelPushes];}
  observe(){return{
    game_code:'DIM4',state:this.status,level:this.index+1,levelCount:this.levels.length,levelsCompleted:this.completed.size,completed:[...this.completed],mode:this.mode,
    selectedId:this.current.selectedId,canUndo:this.history.length>0,totalActions:this.totalActions,levelActions:[...this.levelActions],
    moves:this.levelMoves.reduce((a,b)=>a+b,0),pushes:this.levelPushes.reduce((a,b)=>a+b,0),levelMoves:[...this.levelMoves],levelPushes:[...this.levelPushes],
    goals:goalStatus(this.current,this.levels[this.index]),event:copy(this.event),frame:this.lastFrames.at(-1),frames:this.lastFrames,frameDurationsMs:this.lastDurations,
    palette:[...this.palette],colorMap:{...this.colorMap},available_actions:this.status==='WIN'?[7]:[1,2,3,4,5,6,7],
    grid:{columns:GRID.width,rows:GRID.height,cellWidthPx:GRID.cell,cellHeightPx:GRID.cell,originXPx:GRID.x,originYPx:GRID.y}
  };}
  stable(event){this.event=event;this.lastFrames=[this.render()];this.lastDurations=[0];return this.observe();}
  setSeed(seed){this.seed=seed;this.colorMap=makeColorMap(seed);return this.stable({kind:'palette',blocked:false});}
  reset(options={}) {
    if(options.full){this.mode='campaign';this.index=0;this.completed=new Set();this.totalActions=0;this.levelActions=this.levels.map(()=>0);this.levelMoves=this.levels.map(()=>0);this.levelPushes=this.levels.map(()=>0);}
    else{this.completed.delete(this.index);this.levelMoves[this.index]=0;this.levelPushes[this.index]=0;}
    this.current=initialState(this.levels[this.index]);this.status='NOT_FINISHED';this.history=[];
    return this.stable({kind:options.full?'restart':'reset',blocked:false});
  }
  practice(index) {
    if(!Number.isInteger(index)||index<0||index>=this.levels.length)throw new RangeError('Unknown DIM4 level.');
    this.mode='practice';this.index=index;this.completed=new Set();this.totalActions=0;this.levelActions=this.levels.map(()=>0);this.levelMoves=this.levels.map(()=>0);this.levelPushes=this.levels.map(()=>0);this.history=[];
    this.current=initialState(this.levels[index]);this.status='NOT_FINISHED';return this.stable({kind:'practice',blocked:false});
  }
  cursorAtPixel(x,y) {
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>63||y<0||y>63)return undefined;
    if(x<12){const i=Math.floor((y-1)/9),offset=y-1-i*9;if(i>=0&&i<this.levels[this.index].cursors.length&&offset>=0&&offset<8)return this.levels[this.index].cursors[i].id;}
    if(x<GRID.x||y<GRID.y||y>=GRID.y+GRID.height*GRID.cell)return undefined;
    const gx=Math.floor((x-GRID.x)/GRID.cell),gy=Math.floor((y-GRID.y)/GRID.cell);
    const bodies=this.current.actors.filter(a=>a.x===gx&&a.y===gy);
    return bodies.find(a=>a.supportId)?.id??bodies[0]?.id;
  }
  step(action,data={}) {
    if(action&&typeof action==='object'){data=action.data??action;action=action.action??action.id;}
    if(typeof action==='string')action=/^ACTION\d$/.test(action)?Number(action.slice(-1)):Number(action);
    if(!Number.isInteger(action)||action<0||action>7)throw new RangeError('DIM4 accepts ACTION0–ACTION7.');
    if(action===0)return this.reset();
    if(action===7){if(!this.history.length)return this.stable({kind:'undo-empty',blocked:false});this.totalActions++;this.levelActions[this.index]++;this.restore(this.history.pop());return this.stable({kind:'undo',blocked:false});}
    if(this.status==='WIN')return this.stable({kind:'complete',blocked:false});
    const before=this.snapshot();this.totalActions++;this.levelActions[this.index]++;
    if(action===5||action===6) {
      const actors=this.levels[this.index].cursors;
      const nextId=action===5?actors[(actors.findIndex(a=>a.id===this.current.selectedId)+1)%actors.length].id:this.cursorAtPixel(data.x,data.y);
      if(!nextId||nextId===this.current.selectedId)return this.stable({kind:'select-unchanged',blocked:false});
      this.history.push(before);this.current={...this.current,selectedId:nextId};return this.stable({kind:'select',blocked:false,actorId:nextId});
    }
    const dir=['','N','S','W','E'][action],actorId=this.current.selectedId,level=this.levels[this.index],rule=level.cursors.find(c=>c.id===actorId);
    const result=transition(this.current,level,actorId,dir);
    const feedback=(role,position)=>{
      const surface=inBounds(...position)?surfaceAt(this.current,level,actorId,...position):null;
      const color=role==='floor'&&surface?.supportId?cursorRule(level,surface.supportId).color:inBounds(...position)?this.current.tiles[position[1]][position[0]].color:undefined;
      return {actorId,role,...(rule[role].includes(color)?{color}:{})};
    };
    this.event={...result.event,blocked:result.blocked};
    if(result.blocked) {
      const actor=this.current.actors.find(a=>a.id===actorId);
      const legendFlash=['actor','stack','support-occupied'].includes(result.event.reason)?undefined:feedback(roleAt(this.current,level,actorId,...result.event.at)==='crate'?'crate':'wall',result.event.at);
      this.lastFrames=[this.render(this.current,{flash:[[actor.x,actor.y],result.event.at],legendFlash}),this.render()];this.lastDurations=[75,0];return this.observe();
    }
    this.history.push(before);this.levelMoves[this.index]++;if(result.pushed)this.levelPushes[this.index]++;
    const[dx,dy]=DIRECTIONS[dir],legendFlash=feedback(result.pushed?'crate':'floor',result.event.to);
    this.lastFrames=[2,4].map(offset=>this.render(this.current,{motion:{actorId,dx,dy,offset,push:result.pushed,fromSupportId:result.event.supportFrom,toSupportId:result.event.supportTo},legendFlash}));
    this.current=result.state;this.lastFrames.push(this.render());this.lastDurations=[40,40,0];
    if(isSolved(this.current,level)) {
      this.completed.add(this.index);this.lastFrames[this.lastFrames.length-1]=this.render();this.event={...this.event,completedLevel:this.index+1};
      if(this.mode==='campaign'&&this.index+1<this.levels.length) {
        this.lastDurations[this.lastDurations.length-1]=240;this.index++;this.current=initialState(this.levels[this.index]);this.lastFrames.push(this.render());this.lastDurations.push(0);this.event.advanced=true;
      }else{this.status='WIN';this.event.won=true;}
    }
    return this.observe();
  }
}
