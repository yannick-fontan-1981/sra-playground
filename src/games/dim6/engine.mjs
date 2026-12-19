import {GRID,TOKENS,BLACK,WHITE,tokenToIndex,makePalette,makeColorMap,render} from './render.mjs';
const DIRECTIONS=Object.freeze({N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]});
const copy=value=>structuredClone(value);
const inBounds=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<GRID.width&&y>=0&&y<GRID.height;
const validToken=token=>typeof token==='string'&&token.length===1&&(TOKENS.includes(token)||token==='.');
const same=(point,x,y)=>Array.isArray(point)&&point[0]===x&&point[1]===y;
/** Initial geometry, measured before any crate or supporting cursor moves. */
function layoutStats(level) {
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
function validateLevel(level) {
  if(!level||!Array.isArray(level.grid)||level.grid.length!==GRID.height||level.grid.some(row=>typeof row!=='string'||row.length!==GRID.width||[...row].some(c=>!validToken(c))))throw new Error('DIM6 requires a 7 × 9 color grid.');
  if(!Array.isArray(level.cursors)||level.cursors.length<2||level.cursors.length>5)throw new Error('DIM6 requires two to five cursors.');
  if(level.crateTargets!==undefined&&!Array.isArray(level.crateTargets))throw new Error('crateTargets must be an array.');
  const ids=new Set(),colors=new Set(),positions=new Set(),targets=new Set(),floorOwners=new Map();
  const addTarget=(x,y)=>{
    if(!inBounds(x,y)||targets.has(x+','+y)||level.grid[y][x]==='.')throw new Error('Targets must occupy distinct, non-black grid cells.');
    targets.add(x+','+y);
  };
  for(const c of level.cursors) {
    if(typeof c.id!=='string'||!c.id||ids.has(c.id)||typeof c.color!=='string'||c.color.length!==1||!TOKENS.includes(c.color)||colors.has(c.color))throw new Error('Cursor IDs and colors must be distinct.');
    ids.add(c.id);colors.add(c.color);
    if(!['push','pull'].includes(c.mode))throw new Error('Each DIM6 cursor needs a push or pull mode.');
    if([c.wall,c.floor,c.crate].some(a=>!Array.isArray(a)||![1,2,4].includes(a.length)))throw new Error('Each role needs one, two or four colors.');
    const roles=[...c.wall,...c.floor,...c.crate];
    if(roles.some(t=>typeof t!=='string'||t.length!==1||!TOKENS.includes(t))||new Set(roles).size!==roles.length||roles.includes(c.color))throw new Error('Each cursor needs disjoint wall, floor and crate colors, excluding its own color. Other cursor colors are allowed.');
    if(!inBounds(c.x,c.y)||positions.has(c.x+','+c.y)||level.grid[c.y][c.x]==='.')throw new Error('Cursors must start on distinct, non-black grid cells.');
    positions.add(c.x+','+c.y);
    if(!c.floor.includes(level.grid[c.y][c.x]))throw new Error('Every cursor must start on its own compatible floor.');
    for(const color of c.floor){if(floorOwners.has(color))throw new Error('DIM6 forbids common floor colors between cursors.');floorOwners.set(color,c.id);}
    if(c.target!==undefined&&c.target!==null) {
      if(!Array.isArray(c.target)||c.target.length!==2)throw new Error('A cursor target must be [x,y].');
      addTarget(...c.target);
    }
  }
  for(const t of level.crateTargets??[]) {
    if(!t||typeof t.color!=='string'||t.color.length!==1||!TOKENS.includes(t.color)||!level.cursors.some(c=>c.crate.includes(t.color)))throw new Error('Each crate target must name a pushable color.');
    addTarget(t.x,t.y);
  }
  if(targets.size===0)throw new Error('DIM6 needs at least one cursor or crate objective.');
  for(const[key,value]of Object.entries(level.underlays??{})) {
    const p=key.split(',').map(Number),under=Array.isArray(value)?value:[value];
    if(p.length!==2||!inBounds(...p)||level.grid[p[1]][p[0]]==='.'||!under.length||under.some(t=>!validToken(t)||t==='.'))throw new Error('Underlays need a non-black tile and associated floor colors.');
  }
  if(!Array.isArray(level.plates)||!level.plates.length||!Array.isArray(level.doors)||!level.doors.length)throw new Error('DIM6 requires at least one pressure plate and one door.');
  const usedCells=new Set(),plateColors=new Set(),doorColors=new Set();
  const checkDevice=(device,kind)=>{
    if(!device||!Number.isInteger(device.x)||!Number.isInteger(device.y)||!inBounds(device.x,device.y)||level.grid[device.y][device.x]==='.')throw new Error(`Each ${kind} needs a visible cell.`);
    if(typeof device.color!=='string'||device.color.length!==1||!TOKENS.includes(device.color))throw new Error(`Each ${kind} needs a palette color.`);
    const key=device.x+','+device.y;
    if(usedCells.has(key))throw new Error('Plates and doors must occupy distinct cells.');
    usedCells.add(key);
    if(level.cursors.some(c=>c.color===device.color||c.floor.includes(device.color)||c.crate.includes(device.color)))throw new Error('A plate or door color cannot also be a cursor, a floor or a crate.');
  };
  for(const plate of level.plates){checkDevice(plate,'plate');plateColors.add(plate.color);}
  for(const door of level.doors){checkDevice(door,'door');doorColors.add(door.color);}
  if([...plateColors].some(color=>!doorColors.has(color))||[...doorColors].some(color=>!plateColors.has(color)))throw new Error('Each plate color needs a door, and each door color needs a plate.');
  const crateTargetCells=new Set((level.crateTargets??[]).map(t=>t.x+','+t.y));
  const cursorTargetCells=new Set(level.cursors.filter(c=>Array.isArray(c.target)).map(c=>c.target[0]+','+c.target[1]));
  for(const plate of level.plates){
    const key=plate.x+','+plate.y;
    if(crateTargetCells.has(key))throw new Error('A pressure plate cannot sit on a crate target.');
    if(cursorTargetCells.has(key))throw new Error('A pressure plate cannot sit on a cursor target.');
  }
  for(const door of level.doors){
    const key=door.x+','+door.y;
    if(crateTargetCells.has(key)||cursorTargetCells.has(key))throw new Error('A door cannot sit on a crate target or a cursor target.');
  }
  for(const p of targets)if(positions.has(p)||level.underlays?.[p]!==undefined)throw new Error('Initial targets must be uncovered.');
  const balance=layoutStats(level);
  if(balance.cursors.some(c=>c.crateCount<2))throw new Error('Every DIM6 cursor needs at least two physical crates.');
  if(balance.cursors.some(c=>c.invalidUnderlays))throw new Error('Every DIM6 crate needs an associated floor immediately underneath.');
  if(balance.floorSpread>2||balance.visibleFloorSpread>2)throw new Error('DIM6 floor surfaces must differ by at most two cells, both visible and under crates.');
}
function platesOf(level,color){return (level.plates??[]).filter(p=>p.color===color);}
function occupiedPlate(state,x,y){return state.actors.some(a=>a.x===x&&a.y===y)||state.tiles[y][x].under.length>0;}
function colorOpen(state,level,color){const plates=platesOf(level,color);return plates.length>0&&plates.every(p=>occupiedPlate(state,p.x,p.y));}
function doorAt(level,x,y){return (level.doors??[]).find(d=>d.x===x&&d.y===y)||null;}
function blockedDoor(state,level,x,y){const door=doorAt(level,x,y);return !!door&&!colorOpen(state,level,door.color);}
function initialState(level) {
  validateLevel(level);
  const tiles=level.grid.map((row,y)=>[...row].map((color,x)=>{
    const beneath=level.underlays?.[x+','+y];
    return {color,under:beneath===undefined?[]:Array.isArray(beneath)?[...beneath]:[beneath]};
  }));
  return {tiles,actors:level.cursors.map(({id,x,y})=>({id,x,y})),selectedId:level.cursors[0].id};
}
const cursorRule=(level,id)=>level.cursors.find(c=>c.id===id);
const actorsAt=(state,x,y,exceptId)=>state.actors.filter(a=>a.id!==exceptId&&a.x===x&&a.y===y);
function carrierLoad(state,id) {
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
function roleAt(state,level,actorId,x,y) {
  if(!cursorRule(level,actorId))throw new Error('Unknown DIM6 cursor.');
  return surfaceAt(state,level,actorId,x,y).role;
}
function goalStatus(state,level) {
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
function isSolved(state,level) {const g=goalStatus(state,level);return g.total>0&&g.filled===g.total;}
/** Remove exactly the visible cargo layer, preserving an existing carrier's base. */
function revealCargo(source,rule) {
  const under=[...source.under],candidate=under.shift();
  return {color:source.supportId?(candidate??rule.floor[0]):rule.floor.includes(candidate)?candidate:rule.floor[0],under};
}
function portalContents(state,point) {
  const [x,y]=point,tile=state.tiles[y][x],actors=state.actors.filter(a=>a.x===x&&a.y===y);
  return {at:[x,y],occupied:actors.length>0||tile.under.length>0,actors:actors.map(a=>a.id),crate:tile.under.length?tile.color:null,layers:copy(tile)};
}
/** Portal transport is an atomic exchange of both supported columns, never recursive. */
function applyPortals(state,level,actorId,cargo) {
  const portals=level.portals??[],actor=state.actors.find(a=>a.id===actorId),arrivals=[];
  for(let i=0;i<portals.length;i++) {
    if(same(portals[i],actor.x,actor.y))arrivals.push({kind:'cursor',id:actor.id,at:[actor.x,actor.y],portalIndex:i});
    if(cargo&&same(portals[i],...cargo.to))arrivals.push({kind:'crate',color:cargo.color,at:[...cargo.to],portalIndex:i});
  }
  if(!arrivals.length)return {state,portal:null,preTeleport:null};
  const before=portals.map(p=>portalContents(state,p)),first=arrivals[0].portalIndex,other=1-first;
  const [a,b]=portals,tiles=state.tiles.map(row=>row.slice());
  tiles[a[1]][a[0]]=copy(state.tiles[b[1]][b[0]]);tiles[b[1]][b[0]]=copy(state.tiles[a[1]][a[0]]);
  const next={...state,tiles,actors:state.actors.map(body=>same(a,body.x,body.y)?{...body,x:b[0],y:b[1]}:same(b,body.x,body.y)?{...body,x:a[0],y:a[1]}:body)};
  const portal={swapped:before[other].occupied,from:[...portals[first]],to:[...portals[other]],arrivals,contentsBefore:before,contentsAfter:portals.map(p=>portalContents(next,p))};
  return {state:next,portal,preTeleport:state};
}
function transition(state,level,actorId,dir) {
  const delta=DIRECTIONS[dir];if(!delta)throw new Error('Unknown DIM6 direction.');
  const actor=state.actors.find(a=>a.id===actorId),rule=cursorRule(level,actorId);
  if(!actor||!rule)throw new Error('Unknown DIM6 cursor.');
  const [dx,dy]=delta,x=actor.x+dx,y=actor.y+dy;
  const refuse=(reason,at=[x,y])=>({state,changed:false,blocked:true,event:{kind:'blocked',reason,actorId,at},pushed:null,pulled:null,cargo:null,portal:null,preTeleport:null});
  if(carrierLoad(state,actorId))return refuse('support-occupied',[actor.x,actor.y]);
  if(!inBounds(x,y))return refuse('boundary');
  const surface=surfaceAt(state,level,actorId,x,y);
  if(surface.role==='wall')return refuse(surface.reason??'wall');
  let pushed=null,pulled=null,supportTo=surface.supportId;
  if(surface.role==='crate') {
    if(rule.mode==='pull')return refuse('pull-cannot-push');
    const tx=x+dx,ty=y+dy;
    if(!inBounds(tx,ty))return refuse('boundary',[tx,ty]);
    const landing=surfaceAt(state,level,actorId,tx,ty);
    if(landing.role!=='floor')return refuse(landing.reason??'push-destination',[tx,ty]);
    const source=state.tiles[y][x],destination=state.tiles[ty][tx];
    supportTo=source.supportId;
    if(supportTo&&!rule.floor.includes(cursorRule(level,supportTo).color))return refuse('unsupported-origin',[x,y]);
    pushed={color:source.color,from:[x,y],to:[tx,ty],revealed:revealCargo(source,rule),covered:copy(destination),supportFrom:source.supportId??null,supportTo:landing.supportId??null};
  } else if(rule.mode==='pull') {
    const bx=actor.x-dx,by=actor.y-dy;
    if(inBounds(bx,by)&&rule.crate.includes(state.tiles[by][bx].color)) {
      const behind=surfaceAt(state,level,actorId,bx,by);
      if(behind.role!=='crate')return refuse('pull-loaded',[bx,by]);
      // Exclude the moving cursor itself: it cannot be its own cargo's floor.
      const vacated={...state,actors:state.actors.filter(a=>a.id!==actorId)};
      const landing=surfaceAt(vacated,level,actorId,actor.x,actor.y);
      if(landing.role!=='floor')return refuse('pull-unsupported',[actor.x,actor.y]);
      const source=state.tiles[by][bx],destination=state.tiles[actor.y][actor.x];
      pulled={color:source.color,from:[bx,by],to:[actor.x,actor.y],revealed:revealCargo(source,rule),covered:copy(destination),supportFrom:source.supportId??null,supportTo:landing.supportId??null};
    }
  }
  const next={...state,actors:state.actors.map(a=>{
    if(a.id!==actorId)return a;
    const moved={...a,x,y};delete moved.supportId;if(supportTo)moved.supportId=supportTo;return moved;
  })},cargo=pushed??pulled;
  if(cargo) {
    next.tiles=state.tiles.map(row=>row.slice());const [fx,fy]=cargo.from,[tx,ty]=cargo.to;
    next.tiles[fy][fx]=cargo.revealed;
    next.tiles[ty][tx]={color:cargo.color,under:[cargo.covered.color,...cargo.covered.under],...(cargo.supportTo?{supportId:cargo.supportTo}:{})};
  }
  if(blockedDoor(next,level,x,y))return refuse('door',[x,y]);
  if(cargo&&blockedDoor(next,level,cargo.to[0],cargo.to[1]))return refuse('door',cargo.to);
  const transported=applyPortals(next,level,actorId,cargo);
  const event={kind:pushed?'push':pulled?'pull':'move',actorId,from:[actor.x,actor.y],to:[x,y],
    supportFrom:actor.supportId??null,supportTo:supportTo??null,crateSupportFrom:cargo?.supportFrom??null,crateSupportTo:cargo?.supportTo??null,
    supportAssistedPush:!!pushed&&!!(actor.supportId||cargo.supportFrom||cargo.supportTo),
    supportAssistedPull:!!pulled&&!!(actor.supportId||cargo.supportFrom||cargo.supportTo),
    ...(transported.portal?{portal:transported.portal}:{})};
  return {...transported,changed:true,blocked:false,event,pushed,pulled,cargo};
}

/** Synchronous frame API, independent of any browser or timer. */
class DIM6Game {
  constructor(levels,options={}) {
    if(!Array.isArray(levels)||!levels.length||levels.length>9)throw new Error('DIM6 expects one to nine levels.');
    this.levels=levels;this.seed=options.seed??1;this.palette=makePalette();this.colorMap=makeColorMap(this.seed);
    this.mode=options.mode==='practice'?'practice':'campaign';this.index=0;this.completed=new Set();this.history=[];
    this.totalActions=0;this.levelActions=levels.map(()=>0);this.levelMoves=levels.map(()=>0);this.levelPushes=levels.map(()=>0);this.levelPulls=levels.map(()=>0);this.levelTeleports=levels.map(()=>0);this.levelExchanges=levels.map(()=>0);
    this.status='NOT_FINISHED';this.current=initialState(levels[0]);this.event={kind:'load',blocked:false};
    this.lastFrames=[this.render()];this.lastDurations=[0];
  }
  render(state=this.current,options={}) {
    return render(state,this.levels[this.index],{colorMap:this.colorMap,completed:[...this.completed],levelIndex:this.index,levelCount:this.levels.length,...options});
  }
  snapshot(){return{index:this.index,current:copy(this.current),completed:[...this.completed],status:this.status,mode:this.mode,levelMoves:[...this.levelMoves],levelPushes:[...this.levelPushes],levelPulls:[...this.levelPulls],levelTeleports:[...this.levelTeleports],levelExchanges:[...this.levelExchanges]};}
  restore(saved){this.index=saved.index;this.current=copy(saved.current);this.completed=new Set(saved.completed);this.status=saved.status;this.mode=saved.mode;this.levelMoves=[...saved.levelMoves];this.levelPushes=[...saved.levelPushes];this.levelPulls=[...saved.levelPulls];this.levelTeleports=[...saved.levelTeleports];this.levelExchanges=[...saved.levelExchanges];}
  observe(){return{
    game_code:'DIM6',state:this.status,level:this.index+1,levelCount:this.levels.length,levelsCompleted:this.completed.size,completed:[...this.completed],mode:this.mode,
    selectedId:this.current.selectedId,selectedMode:cursorRule(this.levels[this.index],this.current.selectedId).mode,canUndo:this.history.length>0,totalActions:this.totalActions,levelActions:[...this.levelActions],
    moves:this.levelMoves.reduce((a,b)=>a+b,0),pushes:this.levelPushes.reduce((a,b)=>a+b,0),levelMoves:[...this.levelMoves],levelPushes:[...this.levelPushes],
    pulls:this.levelPulls.reduce((a,b)=>a+b,0),teleports:this.levelTeleports.reduce((a,b)=>a+b,0),exchanges:this.levelExchanges.reduce((a,b)=>a+b,0),levelPulls:[...this.levelPulls],levelTeleports:[...this.levelTeleports],levelExchanges:[...this.levelExchanges],
    goals:goalStatus(this.current,this.levels[this.index]),event:copy(this.event),frame:this.lastFrames.at(-1),frames:this.lastFrames,frameDurationsMs:this.lastDurations,
    palette:[...this.palette],colorMap:{...this.colorMap},available_actions:this.status==='WIN'?[7]:[1,2,3,4,5,6,7],
    grid:{columns:GRID.width,rows:GRID.height,cellWidthPx:GRID.cell,cellHeightPx:GRID.cell,originXPx:GRID.x,originYPx:GRID.y}
  };}
  stable(event){this.event=event;this.lastFrames=[this.render()];this.lastDurations=[0];return this.observe();}
  setSeed(seed){this.seed=seed;this.colorMap=makeColorMap(seed);return this.stable({kind:'palette',blocked:false});}
  reset(options={}) {
    if(options.full){this.mode='campaign';this.index=0;this.completed=new Set();this.totalActions=0;this.levelActions=this.levels.map(()=>0);this.levelMoves=this.levels.map(()=>0);this.levelPushes=this.levels.map(()=>0);this.levelPulls=this.levels.map(()=>0);this.levelTeleports=this.levels.map(()=>0);this.levelExchanges=this.levels.map(()=>0);}
    else{this.completed.delete(this.index);this.levelMoves[this.index]=0;this.levelPushes[this.index]=0;this.levelPulls[this.index]=0;this.levelTeleports[this.index]=0;this.levelExchanges[this.index]=0;}
    this.current=initialState(this.levels[this.index]);this.status='NOT_FINISHED';this.history=[];
    return this.stable({kind:options.full?'restart':'reset',blocked:false});
  }
  practice(index) {
    if(!Number.isInteger(index)||index<0||index>=this.levels.length)throw new RangeError('Unknown DIM6 level.');
    this.mode='practice';this.index=index;this.completed=new Set();this.totalActions=0;this.levelActions=this.levels.map(()=>0);this.levelMoves=this.levels.map(()=>0);this.levelPushes=this.levels.map(()=>0);this.levelPulls=this.levels.map(()=>0);this.levelTeleports=this.levels.map(()=>0);this.levelExchanges=this.levels.map(()=>0);this.history=[];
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
    if(!Number.isInteger(action)||action<0||action>7)throw new RangeError('DIM6 accepts ACTION0–ACTION7.');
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
      const legendFlash=['actor','stack','support-occupied','door'].includes(result.event.reason)?undefined:feedback(roleAt(this.current,level,actorId,...result.event.at)==='crate'?'crate':'wall',result.event.at);
      this.lastFrames=[this.render(this.current,{flash:[[actor.x,actor.y],result.event.at],legendFlash}),this.render()];this.lastDurations=[75,0];return this.observe();
    }
    this.history.push(before);this.levelMoves[this.index]++;
    if(result.pushed)this.levelPushes[this.index]++;
    if(result.pulled)this.levelPulls[this.index]++;
    if(result.portal){this.levelTeleports[this.index]++;if(result.portal.swapped)this.levelExchanges[this.index]++;}
    const [dx,dy]=DIRECTIONS[dir],legendFlash=feedback(result.cargo?'crate':'floor',result.cargo?.from??result.event.to);
    this.lastFrames=[2,5].map(offset=>this.render(this.current,{motion:{actorId,dx,dy,offset,cargo:result.cargo,fromSupportId:result.event.supportFrom,toSupportId:result.event.supportTo},legendFlash}));
    this.lastDurations=[40,40];
    if(result.portal) {
      // Show physical arrival before the doorway effect; emergence never retriggers.
      this.lastFrames.push(this.render(result.preTeleport,{legendFlash}),this.render(result.preTeleport,{portalEffect:'contract'}),this.render(result.preTeleport,{portalEffect:'pulse'}),this.render(result.state,{portalEffect:'expand'}));
      this.lastDurations.push(35,40,40,45);
    }
    this.current=result.state;this.lastFrames.push(this.render());this.lastDurations.push(0);
    if(isSolved(this.current,level)) {
      this.completed.add(this.index);this.lastFrames[this.lastFrames.length-1]=this.render();this.event={...this.event,completedLevel:this.index+1};
      if(this.mode==='campaign'&&this.index+1<this.levels.length) {
        this.lastDurations[this.lastDurations.length-1]=240;this.index++;this.current=initialState(this.levels[this.index]);this.lastFrames.push(this.render());this.lastDurations.push(0);this.event.advanced=true;
      }else{this.status='WIN';this.event.won=true;}
    }
    return this.observe();
  }
}
export {DIM6Game,DIRECTIONS,layoutStats,validateLevel,transition,initialState,isSolved,goalStatus,colorOpen,roleAt,carrierLoad};
