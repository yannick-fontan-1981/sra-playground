/** HDDM logic: DIM floors, plates and doors, plus HDL handles, weight, drag and exchange. */
const GRID=Object.freeze({width:7,height:9,cell:7,x:14,y:1});
const TOKENS='123456789ABCDE';
const BLACK=5,WHITE=0;
const PALETTE=Object.freeze(['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6']);
const COLOR_INDICES=Object.freeze([1,2,3,4,6,7,8,9,10,11,12,13,14,15]);
const DIRECTIONS=Object.freeze({N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]});
const OPPOSITE=Object.freeze({N:'S',S:'N',E:'W',W:'E'});
const CW=Object.freeze({N:'E',E:'S',S:'W',W:'N'});
const SIDES=['N','E','S','W'];
const copy=value=>structuredClone(value);
const inBounds=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<GRID.width&&y>=0&&y<GRID.height;
const validToken=token=>typeof token==='string'&&token.length===1&&(TOKENS.includes(token)||token==='.');
const same=(point,x,y)=>Array.isArray(point)&&point[0]===x&&point[1]===y;
const keyOf=(x,y)=>x+','+y;
const perp=(side,dir)=>(side==='N'||side==='S')!==(dir==='N'||dir==='S');
const makePalette=()=>[...PALETTE];
function makeColorMap(seed=1){
  let s=2166136261;
  for(const c of String(seed))s=Math.imul(s^c.charCodeAt(0),16777619)>>>0;
  const random=()=>{s+=0x6D2B79F5;let n=s;n=Math.imul(n^(n>>>15),n|1);n^=n+Math.imul(n^(n>>>7),n|61);return((n^(n>>>14))>>>0)/4294967296;};
  const colors=[...COLOR_INDICES];
  for(let i=colors.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[colors[i],colors[j]]=[colors[j],colors[i]];}
  return Object.fromEntries([...TOKENS].map((token,i)=>[token,colors[i]]));
}
const DEFAULT_COLOR_MAP=Object.freeze(makeColorMap(1));
const tokenToIndex=(token,colorMap=DEFAULT_COLOR_MAP)=>token==='.'?BLACK:token==='W'?WHITE:colorMap[token];

function layoutStats(level){
  const cargoCells=new Set(),usableCells=new Set();
  const cursors=level.cursors.map(rule=>{
    let floorVisible=0,coveredFloor=0,crateCount=0,invalidUnderlays=0;
    for(let y=0;y<GRID.height;y++)for(let x=0;x<GRID.width;x++){
      const color=level.grid[y][x],key=keyOf(x,y),value=level.underlays?.[key];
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

function validateLevel(level){
  if(!level||!Array.isArray(level.grid)||level.grid.length!==GRID.height||level.grid.some(row=>typeof row!=='string'||row.length!==GRID.width||[...row].some(c=>!validToken(c))))throw new Error('HDDM requires a 7 × 9 color grid.');
  if(!Array.isArray(level.cursors)||level.cursors.length<2||level.cursors.length>5)throw new Error('HDDM requires two to five cursors.');
  if(level.crateTargets!==undefined&&!Array.isArray(level.crateTargets))throw new Error('crateTargets must be an array.');
  const ids=new Set(),colors=new Set(),positions=new Set(),targets=new Set(),floorOwners=new Map();
  const addTarget=(x,y)=>{
    if(!inBounds(x,y)||targets.has(keyOf(x,y))||level.grid[y][x]==='.')throw new Error('Targets must occupy distinct, non-black grid cells.');
    targets.add(keyOf(x,y));
  };
  for(const c of level.cursors){
    if(typeof c.id!=='string'||!c.id||ids.has(c.id)||typeof c.color!=='string'||c.color.length!==1||!TOKENS.includes(c.color)||colors.has(c.color))throw new Error('Cursor IDs and colors must be distinct.');
    ids.add(c.id);colors.add(c.color);
    if(!['push','pull'].includes(c.mode))throw new Error('Each cursor needs a push or pull mode.');
    if([c.wall,c.floor,c.crate].some(a=>!Array.isArray(a)||![1,2,4].includes(a.length)))throw new Error('Each role needs one, two or four colors.');
    const roles=[...c.wall,...c.floor,...c.crate];
    if(roles.some(t=>typeof t!=='string'||t.length!==1||!TOKENS.includes(t))||new Set(roles).size!==roles.length||roles.includes(c.color))throw new Error('Each cursor needs disjoint wall, floor and crate colors, excluding its own color.');
    if(!inBounds(c.x,c.y)||positions.has(keyOf(c.x,c.y))||level.grid[c.y][c.x]==='.')throw new Error('Cursors must start on distinct, non-black grid cells.');
    positions.add(keyOf(c.x,c.y));
    if(!c.floor.includes(level.grid[c.y][c.x]))throw new Error('Every cursor must start on its own compatible floor.');
    for(const color of c.floor){if(floorOwners.has(color))throw new Error('HDDM forbids common floor colors between cursors.');floorOwners.set(color,c.id);}
    if(c.target!==undefined&&c.target!==null){
      if(!Array.isArray(c.target)||c.target.length!==2)throw new Error('A cursor target must be [x,y].');
      addTarget(...c.target);
    }
  }
  for(const t of level.crateTargets??[]){
    if(!t||typeof t.color!=='string'||t.color.length!==1||!TOKENS.includes(t.color)||!level.cursors.some(c=>c.crate.includes(t.color)))throw new Error('Each crate target must name a pushable color.');
    addTarget(t.x,t.y);
  }
  if(targets.size===0)throw new Error('HDDM needs at least one cursor or crate objective.');
  const handleCells=new Set();
  for(const[key,value]of Object.entries(level.underlays??{})){
    const p=key.split(',').map(Number),under=Array.isArray(value)?value:[value];
    if(p.length!==2||!inBounds(...p)||level.grid[p[1]][p[0]]==='.'||!under.length||under.some(t=>!validToken(t)||t==='.'))throw new Error('Underlays need a non-black tile and associated floor colors.');
    const handles=level.handles?.[key];
    if(!Array.isArray(handles)||handles.length<1||handles.length>4||new Set(handles).size!==handles.length||handles.some(s=>!SIDES.includes(s)))throw new Error('Each crate needs one to four distinct handles.');
    const weight=level.weights?.[key]??1;
    if(weight!==1&&weight!==2)throw new Error('A crate weighs one or two carriers.');
    if(handles.length<weight)throw new Error('A crate needs at least as many handles as carriers.');
    handleCells.add(key);
  }
  if([...handleCells].length!==Object.keys(level.underlays??{}).length)throw new Error('Handle map does not match the crates.');
  if(!Array.isArray(level.plates)||!level.plates.length||!Array.isArray(level.doors)||!level.doors.length)throw new Error('HDDM requires at least one pressure plate and one door.');
  if(!Array.isArray(level.exchanges)||level.exchanges.length!==2)throw new Error('HDDM requires exactly two exchange pads.');
  const usedCells=new Set(),plateColors=new Set(),doorColors=new Set();
  const checkDevice=(device,kind)=>{
    if(!device||!Number.isInteger(device.x)||!Number.isInteger(device.y)||!inBounds(device.x,device.y)||level.grid[device.y][device.x]==='.')throw new Error(`Each ${kind} needs a visible cell.`);
    const key=keyOf(device.x,device.y);
    if(usedCells.has(key))throw new Error('Plates, doors, pads and stations must occupy distinct cells.');
    usedCells.add(key);
    if(kind!=='plate'&&kind!=='door')return;
    if(typeof device.color!=='string'||device.color.length!==1||!TOKENS.includes(device.color))throw new Error(`Each ${kind} needs a palette color.`);
    if(level.cursors.some(c=>c.color===device.color||c.floor.includes(device.color)||c.crate.includes(device.color)))throw new Error('A plate or door color cannot also be a cursor, a floor or a crate.');
  };
  for(const plate of level.plates){checkDevice(plate,'plate');plateColors.add(plate.color);}
  for(const door of level.doors){checkDevice(door,'door');doorColors.add(door.color);}
  if([...plateColors].some(color=>!doorColors.has(color))||[...doorColors].some(color=>!plateColors.has(color)))throw new Error('Each plate color needs a door, and each door color needs a plate.');
  for(const pad of level.exchanges)checkDevice(pad,'exchange');
  for(const station of level.stations??[]){
    if(!station||(station.type!=='rotate'&&station.type!=='handle'))throw new Error('A station is rotate or handle.');
    if(station.type==='handle'&&!SIDES.includes(station.side))throw new Error('A handle station needs a side.');
    checkDevice(station,'station');
  }
  const crateTargetCells=new Set((level.crateTargets??[]).map(t=>keyOf(t.x,t.y)));
  const cursorTargetCells=new Set(level.cursors.filter(c=>Array.isArray(c.target)).map(c=>c.target[0]+','+c.target[1]));
  const reserved=(key,label)=>{
    if(crateTargetCells.has(key)||cursorTargetCells.has(key))throw new Error(`A ${label} cannot sit on a crate target or a cursor target.`);
  };
  for(const plate of level.plates)reserved(keyOf(plate.x,plate.y),'pressure plate');
  for(const door of level.doors)reserved(keyOf(door.x,door.y),'door');
  for(const pad of level.exchanges)reserved(keyOf(pad.x,pad.y),'exchange pad');
  for(const station of level.stations??[])reserved(keyOf(station.x,station.y),'station');
  for(const door of level.doors)if(level.underlays?.[keyOf(door.x,door.y)]!==undefined||positions.has(keyOf(door.x,door.y)))throw new Error('A door cannot start under a crate or a cursor.');
  for(const p of targets)if(positions.has(p)||level.underlays?.[p]!==undefined)throw new Error('Initial targets must be uncovered.');
  const balance=layoutStats(level);
  if(balance.cursors.some(c=>c.crateCount<2))throw new Error('Every cursor needs at least two physical crates.');
  if(balance.cursors.some(c=>c.invalidUnderlays))throw new Error('Every crate needs an associated floor immediately underneath.');
  if(balance.floorSpread>2||balance.visibleFloorSpread>2)throw new Error('Floor surfaces must differ by at most two cells, both visible and under crates.');
}

function platesOf(level,color){return (level.plates??[]).filter(p=>p.color===color);}
function occupiedPlate(state,x,y){return state.actors.some(a=>a.x===x&&a.y===y)||state.tiles[y][x].under.length>0;}
function colorOpen(state,level,color){const plates=platesOf(level,color);return plates.length>0&&plates.every(p=>occupiedPlate(state,p.x,p.y));}
function doorAt(level,x,y){return (level.doors??[]).find(d=>d.x===x&&d.y===y)||null;}
function blockedDoor(state,level,x,y){const door=doorAt(level,x,y);return !!door&&!colorOpen(state,level,door.color);}
function illegalDoor(state,level){
  for(const door of level.doors??[]){
    if(colorOpen(state,level,door.color))continue;
    if(state.actors.some(a=>a.x===door.x&&a.y===door.y))return [door.x,door.y];
    if(state.tiles[door.y][door.x].under.length)return [door.x,door.y];
  }
  return null;
}
function layer(color,handles,weight,under){return {color,handles:handles?[...handles]:null,weight:handles?weight:null,under:under??[]};}
function initialState(level){
  validateLevel(level);
  const tiles=level.grid.map((row,y)=>[...row].map((color,x)=>{
    const key=keyOf(x,y),beneath=level.underlays?.[key];
    if(beneath===undefined)return layer(color,null,null,[]);
    const under=Array.isArray(beneath)?beneath:[beneath];
    return layer(color,level.handles[key],level.weights?.[key]??1,under.map(item=>layer(item,null,null,[])));
  }));
  return {tiles,actors:level.cursors.map(({id,x,y})=>({id,x,y})),selectedId:level.cursors[0].id,gripOff:level.cursors.filter(c=>c.holding===false).map(c=>c.id)};
}
const cursorRule=(level,id)=>level.cursors.find(c=>c.id===id);
const actorsAt=(state,x,y,exceptId)=>state.actors.filter(a=>a.id!==exceptId&&a.x===x&&a.y===y);
function carrierLoad(state,id){
  const passenger=state.actors.find(a=>a.supportId===id);
  if(passenger)return {kind:'cursor',id:passenger.id};
  for(let y=0;y<GRID.height;y++)for(let x=0;x<GRID.width;x++)if(state.tiles[y][x].supportId===id)return {kind:'crate',x,y,color:state.tiles[y][x].color};
  return null;
}
function tileRole(rule,tile){
  if(!tile||tile.color==='.')return 'wall';
  if(rule.floor.includes(tile.color))return 'floor';
  return rule.crate.includes(tile.color)?'crate':'wall';
}
function surfaceAt(state,level,actorId,x,y){
  if(!inBounds(x,y))return {role:'wall',reason:'boundary'};
  const rule=cursorRule(level,actorId),tile=state.tiles[y][x],bodies=actorsAt(state,x,y,actorId);
  if(tile.supportId){
    const carrier=bodies.find(a=>a.id===tile.supportId);
    if(!carrier||bodies.length!==1)return {role:'wall',reason:'stack'};
    const role=tileRole(rule,tile);
    return role==='crate'?{role,crateSupportId:carrier.id}:{role:'wall',reason:role==='floor'?'stack':'wall'};
  }
  if(bodies.length){
    if(bodies.length!==1)return {role:'wall',reason:'stack'};
    const body=bodies[0],bodyRule=cursorRule(level,body.id);
    if(body.supportId||carrierLoad(state,body.id))return {role:'wall',reason:'stack'};
    if(!rule.floor.includes(bodyRule.color))return {role:'wall',reason:'actor'};
    return {role:'floor',supportId:body.id,color:bodyRule.color};
  }
  return {role:tileRole(rule,tile),color:tile.color};
}
function goalStatus(state,level){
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
function isSolved(state,level){const g=goalStatus(state,level);return g.total>0&&g.filled===g.total;}
function cloneTiles(tiles){return tiles.map(row=>row.map(tile=>({...tile,handles:tile.handles?[...tile.handles]:null,under:tile.under.map(item=>({...item,handles:item.handles?[...item.handles]:null}))})));}
function reveal(tile){
  const next=tile.under[0];
  if(!next)return layer('.',null,null,[]);
  return layer(next.color,next.handles,next.weight,tile.under.slice(1).map(item=>({...item})));
}
function cover(dest,cargo,supportId){
  const buried={color:dest.color,handles:dest.handles?[...dest.handles]:null,weight:dest.weight??null};
  const tile=layer(cargo.color,[...cargo.handles],cargo.weight,[buried,...dest.under.map(item=>({...item}))]);
  if(supportId)tile.supportId=supportId;
  return tile;
}
function gripOff(state,id){return (state.gripOff??[]).includes(id);}
function touchSide(actor,x,y){
  const dx=actor.x-x,dy=actor.y-y;
  if(dx===0&&dy===-1)return 'N';
  if(dx===0&&dy===1)return 'S';
  if(dx===-1&&dy===0)return 'W';
  if(dx===1&&dy===0)return 'E';
  return null;
}
function isCrate(tile){return !!tile&&tile.under.length>0&&Array.isArray(tile.handles);}
function geometricGrip(state,actor,x,y){
  if(!actor||gripOff(state,actor.id)||carrierLoad(state,actor.id))return null;
  const tile=state.tiles[y]?.[x];
  if(!isCrate(tile))return null;
  const side=touchSide(actor,x,y);
  if(!side||!tile.handles.includes(side))return null;
  return side;
}
function transmission(side,dir){
  if(side===OPPOSITE[dir])return 'push';
  if(side===dir)return 'pull';
  if(perp(side,dir))return 'drag';
  return null;
}
function modeAllows(mode,kind){return kind==='drag'||mode===kind;}
function engagedCarriers(state,level,x,y,dir){
  const [dx,dy]=DIRECTIONS[dir];
  const tile=state.tiles[y]?.[x];
  const heavy=!!tile&&tile.weight>=2;
  const found=[];
  for(const actor of state.actors){
    const side=geometricGrip(state,actor,x,y);
    if(!side)continue;
    const kind=transmission(side,dir);
    if(!kind)continue;
    const rule=cursorRule(level,actor.id);
    if(!heavy&&!modeAllows(rule.mode,kind))continue;
    found.push({id:actor.id,side,kind,from:[actor.x,actor.y],to:[actor.x+dx,actor.y+dy]});
  }
  return found;
}
function heavyGrip(state,actor,x,y){
  const tile=inBounds(x,y)?state.tiles[y][x]:null;
  return !!(tile&&isCrate(tile)&&tile.weight>=2&&geometricGrip(state,actor,x,y));
}
function refuse(state,reason,at){return {state,changed:false,blocked:true,event:{kind:'blocked',reason,at},pushed:null,pulled:null,dragged:null,cargo:null};}
function cargoSurface(state,level,ownerId,carriers,x,y){
  const own=surfaceAt(state,level,ownerId,x,y);
  if(own.role==='floor')return own;
  for(const carrier of carriers){
    if(carrier.id===ownerId)continue;
    const step=surfaceAt(state,level,carrier.id,x,y);
    if(step.role==='floor'&&!step.supportId)return step;
  }
  return own;
}
function commitMove(state,level,ownerId,crate,carriers,dir){
  const [dx,dy]=DIRECTIONS[dir];
  const from=[crate.x,crate.y],to=[crate.x+dx,crate.y+dy];
  if(!inBounds(to[0],to[1]))return refuse(state,'boundary',to);
  if(carriers.some(c=>!inBounds(c.to[0],c.to[1])))return refuse(state,'boundary',carriers.find(c=>!inBounds(c.to[0],c.to[1])).to);
  const spots=[keyOf(to[0],to[1]),...carriers.map(c=>keyOf(c.to[0],c.to[1]))];
  if(new Set(spots).size!==spots.length)return refuse(state,'stack',to);
  const removed=new Set(carriers.map(c=>c.id));
  const stripped={...state,tiles:cloneTiles(state.tiles),actors:state.actors.filter(a=>!removed.has(a.id)).map(a=>({...a}))};
  stripped.tiles[from[1]][from[0]]=reveal(stripped.tiles[from[1]][from[0]]);
  const landing=cargoSurface(stripped,level,ownerId,carriers,to[0],to[1]);
  if(landing.role!=='floor')return refuse(state,landing.reason==='boundary'?'boundary':(landing.reason??'push-destination'),to);
  for(const carrier of carriers){
    const rule=cursorRule(level,carrier.id);
    const step=surfaceAt(stripped,level,carrier.id,carrier.to[0],carrier.to[1]);
    if(step.role!=='floor')return refuse(state,step.reason??'wall',carrier.to);
    carrier.supportTo=step.supportId??null;
    carrier.supportFrom=state.actors.find(a=>a.id===carrier.id).supportId??null;
  }
  const source=state.tiles[from[1]][from[0]];
  const cargo={color:source.color,handles:[...source.handles],weight:source.weight,from,to,supportFrom:source.supportId??null,supportTo:landing.supportId??null,kind:carriers.find(c=>c.id===ownerId)?.kind??'drag'};
  const next={...state,tiles:stripped.tiles,actors:state.actors.map(a=>({...a})),gripOff:[...(state.gripOff??[])]};
  next.tiles[to[1]][to[0]]=cover(stripped.tiles[to[1]][to[0]],cargo,landing.supportId);
  for(const carrier of carriers){
    const actor=next.actors.find(a=>a.id===carrier.id);
    actor.x=carrier.to[0];actor.y=carrier.to[1];
    delete actor.supportId;
    if(carrier.supportTo)actor.supportId=carrier.supportTo;
  }
  const door=illegalDoor(next,level);
  if(door)return refuse(state,'door',door);
  const ownerMove=carriers.find(c=>c.id===ownerId);
  const event={kind:cargo.kind,actorId:ownerId,from:ownerMove.from,to:ownerMove.to,carriers:carriers.map(c=>c.id),
    supportFrom:ownerMove.supportFrom,supportTo:ownerMove.supportTo,
    crateSupportFrom:cargo.supportFrom,crateSupportTo:cargo.supportTo};
  const pack={color:cargo.color,from,to,handles:cargo.handles,weight:cargo.weight};
  return {state:next,changed:true,blocked:false,event,cargo:pack,
    pushed:cargo.kind==='push'?pack:null,pulled:cargo.kind==='pull'?pack:null,dragged:cargo.kind==='drag'?pack:null};
}
function walk(state,level,actorId,dir){
  const [dx,dy]=DIRECTIONS[dir],actor=state.actors.find(a=>a.id===actorId);
  const x=actor.x+dx,y=actor.y+dy;
  if(!inBounds(x,y))return refuse(state,'boundary',[x,y]);
  const surface=surfaceAt(state,level,actorId,x,y);
  if(surface.role!=='floor')return refuse(state,surface.reason??'wall',[x,y]);
  const next={...state,tiles:cloneTiles(state.tiles),actors:state.actors.map(a=>a.id===actorId?{...a,x,y,...(surface.supportId?{supportId:surface.supportId}:{supportId:undefined})}:{...a}),gripOff:[...(state.gripOff??[])]};
  next.actors.forEach(a=>{if(!a.supportId)delete a.supportId;});
  const door=illegalDoor(next,level);
  if(door)return refuse(state,'door',door);
  return {state:next,changed:true,blocked:false,event:{kind:'move',actorId,from:[actor.x,actor.y],to:[x,y],supportFrom:actor.supportId??null,supportTo:surface.supportId??null},pushed:null,pulled:null,dragged:null,cargo:null};
}
function transition(state,level,actorId,dir){
  const delta=DIRECTIONS[dir];
  if(!delta)throw new Error('Unknown HDDM direction.');
  const actor=state.actors.find(a=>a.id===actorId),rule=cursorRule(level,actorId);
  if(!actor||!rule)throw new Error('Unknown HDDM cursor.');
  const [dx,dy]=delta,x=actor.x+dx,y=actor.y+dy;
  if(carrierLoad(state,actorId))return refuse(state,'support-occupied',[actor.x,actor.y]);
  const owns=(cx,cy)=>inBounds(cx,cy)&&isCrate(state.tiles[cy][cx])&&rule.crate.includes(state.tiles[cy][cx].color);
  const heldHeavy=(cx,cy)=>heavyGrip(state,actor,cx,cy);
  if(owns(x,y)||heldHeavy(x,y)){
    const contact=OPPOSITE[dir];
    const tile=state.tiles[y][x];
    const carriers=engagedCarriers(state,level,x,y,dir);
    const mine=carriers.find(c=>c.id===actorId);
    const team=!!(tile&&tile.weight>=2&&mine&&carriers.length>=tile.weight);
    if(rule.mode!=='push'&&!team)return refuse(state,'pull-cannot-push',[x,y]);
    if(!heldHeavy(x,y)){
      if(!tile.handles.includes(contact))return refuse(state,'handle',[x,y]);
      if(gripOff(state,actorId))return refuse(state,'grip-off',[x,y]);
    }
    if(!mine||(!team&&!modeAllows(rule.mode,mine.kind)))return refuse(state,'handle',[x,y]);
    if(carriers.length<tile.weight)return refuse(state,'weight',[x,y]);
    return commitMove(state,level,actorId,{x,y},carriers,dir);
  }
  const drags=[];
  for(const side of SIDES){
    const [sx,sy]=DIRECTIONS[side];
    const cx=actor.x-sx,cy=actor.y-sy;
    if(!perp(side,dir))continue;
    if(!(owns(cx,cy)||heldHeavy(cx,cy)))continue;
    if(geometricGrip(state,actor,cx,cy)!==side)continue;
    drags.push({x:cx,y:cy});
  }
  let pull=null;
  if(rule.mode==='pull'){
    const bx=actor.x-dx,by=actor.y-dy;
    if((owns(bx,by)||heldHeavy(bx,by))&&geometricGrip(state,actor,bx,by)===dir)pull={x:bx,y:by};
  }
  if(drags.length+(pull?1:0)>1)return refuse(state,'ambiguous',[actor.x,actor.y]);
  const attempt=pull??drags[0];
  if(attempt){
    const tile=state.tiles[attempt.y][attempt.x];
    const carriers=engagedCarriers(state,level,attempt.x,attempt.y,dir);
    const mine=carriers.find(c=>c.id===actorId);
    const alone=()=>walk(state,level,actorId,dir);
    if(!mine||!modeAllows(rule.mode,mine.kind)||carriers.length<tile.weight){
      const left=alone();
      return left.changed?left:refuse(state,(!mine||!modeAllows(rule.mode,mine.kind))?'handle':'weight',[attempt.x,attempt.y]);
    }
    const moved=commitMove(state,level,actorId,attempt,carriers,dir);
    if(moved.changed)return moved;
    if(moved.event.reason==='door')return moved;
    const left=alone();
    return left.changed?left:moved;
  }
  return walk(state,level,actorId,dir);
}
function grippersOf(state,x,y){return state.actors.filter(actor=>geometricGrip(state,actor,x,y));}
function mechanisms(state,level){
  const flash=[...(level.exchanges??[]).map(p=>[p.x,p.y]),...(level.stations??[]).map(s=>[s.x,s.y])];
  const fail=(reason,at)=>({state,changed:false,blocked:true,event:{kind:'blocked',reason,at:at??flash[0]??[0,0]},flash});
  const edits=new Map();
  for(const station of level.stations??[]){
    const tile=state.tiles[station.y][station.x];
    if(!isCrate(tile))continue;
    if(grippersOf(state,station.x,station.y).length)return fail('engaged',[station.x,station.y]);
    const key=keyOf(station.x,station.y);
    let handles=[...(edits.get(key)??tile.handles)];
    if(station.type==='rotate')handles=handles.map(side=>CW[side]);
    if(station.type==='handle'&&!handles.includes(station.side))handles=[...handles,station.side];
    edits.set(key,handles);
  }
  const pads=level.exchanges;
  const groups=pads.map(pad=>{
    const tile=state.tiles[pad.y][pad.x];
    const onCell=state.actors.filter(a=>a.x===pad.x&&a.y===pad.y);
    if(isCrate(tile)){
      if(onCell.length)return {error:'exchange-stack',at:[pad.x,pad.y]};
      const riders=grippersOf(state,pad.x,pad.y);
      if(riders.some(a=>carrierLoad(state,a.id)))return {error:'support-occupied',at:[pad.x,pad.y]};
      return {pad,crate:{x:pad.x,y:pad.y,color:tile.color,handles:[...(edits.get(keyOf(pad.x,pad.y))??tile.handles)],weight:tile.weight},actors:riders};
    }
    if(onCell.length>1)return {error:'exchange-stack',at:[pad.x,pad.y]};
    return {pad,crate:null,actors:onCell};
  });
  const bad=groups.find(g=>g.error);
  if(bad)return fail(bad.error,bad.at);
  const seen=new Set();
  for(const group of groups)for(const actor of group.actors){
    if(seen.has(actor.id))return fail('exchange-conflict',[actor.x,actor.y]);
    seen.add(actor.id);
  }
  for(const group of groups)for(const actor of group.actors){
    for(const side of SIDES){
      const [sx,sy]=DIRECTIONS[side];
      const x=actor.x+sx,y=actor.y+sy;
      if(!geometricGrip(state,actor,x,y))continue;
      const inside=groups.some(item=>item.crate&&item.crate.x===x&&item.crate.y===y);
      if(!inside)return fail('exterior-grip',[x,y]);
    }
  }
  const dx=pads[1].x-pads[0].x,dy=pads[1].y-pads[0].y;
  const shift=(index,x,y)=>index===0?[x+dx,y+dy]:[x-dx,y-dy];
  const moves=[];
  groups.forEach((group,index)=>{
    if(group.crate){
      const to=shift(index,group.crate.x,group.crate.y);
      moves.push({kind:'crate',index,from:[group.crate.x,group.crate.y],to,cargo:group.crate});
    }
    for(const actor of group.actors)moves.push({kind:'actor',index,id:actor.id,from:[actor.x,actor.y],to:shift(index,actor.x,actor.y)});
  });
  if(moves.some(m=>!inBounds(m.to[0],m.to[1])))return fail('boundary',moves.find(m=>!inBounds(m.to[0],m.to[1])).to);
  const actorMoves=moves.filter(m=>m.kind==='actor');
  if(new Set(actorMoves.map(m=>keyOf(...m.to))).size!==actorMoves.length)return fail('exchange-block',actorMoves[0].to);
  for(const move of moves.filter(m=>m.kind==='crate')){
    if(actorMoves.some(a=>a.to[0]===move.to[0]&&a.to[1]===move.to[1]))return fail('exchange-block',move.to);
  }
  const movingActors=new Set(actorMoves.map(m=>m.id));
  const crateFrom=new Set(moves.filter(m=>m.kind==='crate').map(m=>keyOf(...m.from)));
  const next={...state,tiles:cloneTiles(state.tiles),actors:state.actors.map(a=>({...a})),gripOff:[...(state.gripOff??[])]};
  for(const key of crateFrom){
    const [x,y]=key.split(',').map(Number);
    next.tiles[y][x]=reveal(next.tiles[y][x]);
  }
  for(const id of movingActors){
    const actor=next.actors.find(a=>a.id===id);
    actor.x=-1;actor.y=-1;delete actor.supportId;
  }
  for(const move of moves.filter(m=>m.kind==='crate')){
    const owner=level.cursors.find(c=>c.crate.includes(move.cargo.color));
    const dest=next.tiles[move.to[1]][move.to[0]];
    const occupant=next.actors.find(a=>a.x===move.to[0]&&a.y===move.to[1]);
    if(occupant)return fail('exchange-block',move.to);
    if(tileRole(owner,dest)!=='floor')return fail('exchange-floor',move.to);
    next.tiles[move.to[1]][move.to[0]]=cover(dest,move.cargo,null);
  }
  for(const move of actorMoves){
    const actor=next.actors.find(a=>a.id===move.id);
    const dest=surfaceAt(next,level,move.id,move.to[0],move.to[1]);
    if(dest.role!=='floor')return fail(dest.reason??'exchange-floor',move.to);
    actor.x=move.to[0];actor.y=move.to[1];
    if(dest.supportId)actor.supportId=dest.supportId;
  }
  const door=illegalDoor(next,level);
  if(door)return fail('door',door);
  for(const[key,handles]of edits){
    if(crateFrom.has(key))continue;
    const [x,y]=key.split(',').map(Number);
    if(isCrate(next.tiles[y][x]))next.tiles[y][x].handles=[...handles];
  }
  const handleChanged=[...edits].some(([key,handles])=>{
    const [x,y]=key.split(',').map(Number);
    const before=state.tiles[y][x].handles??[];
    return before.join('')!==handles.join('');
  });
  const moved=moves.length>0;
  if(!handleChanged&&!moved)return {state,changed:false,blocked:false,event:{kind:'exchange-empty'},flash};
  return {state:next,changed:true,blocked:false,event:{kind:moved?(handleChanged?'mechanism':'exchange'):'station',exchanged:moved,rotated:handleChanged},flash};
}
function toggleGrip(state,actorId){
  const gripOff=new Set(state.gripOff??[]);
  if(gripOff.has(actorId))gripOff.delete(actorId);else gripOff.add(actorId);
  return {...state,gripOff:[...gripOff]};
}

const PLATE=['SSSSSSS','SPPPPPS','SPWWWPS','SPWWWPS','SPWWWPS','SPPPPPS','SSSSSSS'];
const DOOR_CLOSED=['PPPPPPP','PPPSSSP','PPPPSSP','PSPPPSP','PSSPPPP','PSSSPPP','PPPPPPP'];
const DOOR_OPEN=['PPPPPPP','PSSSSSP','PSSSSSP','PSSSSSP','PSSSSSP','PSSSSSP','PPPPPPP'];
const dot=(frame,x,y,c)=>{if(x>=0&&x<64&&y>=0&&y<64)frame[y][x]=c;};
function box(frame,x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(frame,x+i,y+j,c);}
function swatch(frame,x,y,w,h,colors,axis,colorMap){
  colors.forEach((c,i)=>axis==='horizontal'
    ?box(frame,x,y+i*h/colors.length,w,h/colors.length,tokenToIndex(c,colorMap))
    :box(frame,x+i*w/colors.length,y,w/colors.length,h,tokenToIndex(c,colorMap)));
}
const px=x=>GRID.x+x*GRID.cell,py=y=>GRID.y+y*GRID.cell;
function crateGlyph(frame,x,y,color){box(frame,x,y,7,7,color);for(const [i,j]of[[1,1],[4,1],[1,4],[4,4]])box(frame,x+i,y+j,2,2,BLACK);dot(frame,x+3,y+3,color);}
function cursorTarget(frame,x,y,color){box(frame,x,y,7,7,WHITE);for(let i=0;i<7;i++){dot(frame,x+i,y+i,color);dot(frame,x+i,y+6-i,color);}}
function crateTarget(frame,x,y,color){box(frame,x,y,7,7,color);box(frame,x+1,y+1,5,5,WHITE);for(let i=0;i<5;i++){dot(frame,x+1+i,y+1+i,color);dot(frame,x+1+i,y+5-i,color);}}
function actorGlyph(frame,x,y,color){box(frame,x+1,y,5,7,color);box(frame,x,y+1,7,5,color);}
function supportRim(frame,x,y,color){actorGlyph(frame,x,y,color);box(frame,x+1,y+1,5,5,BLACK);}
function passengerGlyph(frame,x,y,color){box(frame,x+2,y+1,3,5,color);box(frame,x+1,y+2,5,3,color);}
function stampGlyph(frame,gx,gy,rows,floorToken,paintToken,colorMap,onlyPaint){
  const x0=px(gx),y0=py(gy);
  for(let j=0;j<7;j++)for(let i=0;i<7;i++){
    const ch=rows[j][i];
    if(onlyPaint&&ch!=='P')continue;
    dot(frame,x0+i,y0+j,tokenToIndex(ch==='S'?floorToken:ch==='P'?paintToken:'W',colorMap));
  }
}
function handleBars(frame,gx,gy,handles,weight,gripped=[],alert=0){
  const x0=px(gx),y0=py(gy),base=weight>=2?10:11;
  const paint=(side,pixels)=>{
    const color=gripped.includes(side)?WHITE:(alert||base);
    pixels.forEach(([i,j])=>dot(frame,x0+i,y0+j,color));
  };
  if(handles.includes('N'))paint('N',[[2,0],[3,0],[4,0]]);
  if(handles.includes('S'))paint('S',[[2,6],[3,6],[4,6]]);
  if(handles.includes('W'))paint('W',[[0,2],[0,3],[0,4]]);
  if(handles.includes('E'))paint('E',[[6,2],[6,3],[6,4]]);
}
function grippedSides(state,x,y){
  return SIDES.filter(side=>state.actors.some(actor=>geometricGrip(state,actor,x,y)===side));
}
function handleAlert(colorIndex){return colorIndex===8?12:8;}
function exchangeGlyph(frame,gx,gy,covered){
  const x0=px(gx),y0=py(gy);
  if(!covered)box(frame,x0,y0,7,7,15);
  for(let j=2;j<=4;j++)for(let i=2;i<=4;i++){
    const edge=i===2||i===4||j===2||j===4;
    if(edge)dot(frame,x0+i,y0+j,WHITE);
    else if(!covered)dot(frame,x0+i,y0+j,15);
  }
}
function stationGlyph(frame,gx,gy,station){
  const x0=px(gx),y0=py(gy);
  if(station.type==='rotate')[[1,1],[5,1],[5,5],[1,5]].forEach(([i,j])=>dot(frame,x0+i,y0+j,12));
  else {
    const bars={N:[[2,1],[3,1],[4,1]],S:[[2,5],[3,5],[4,5]],W:[[1,2],[1,3],[1,4]],E:[[5,2],[5,3],[5,4]]}[station.side];
    bars.forEach(([i,j])=>dot(frame,x0+i,y0+j,12));
  }
}
function render(state,level,options={}){
  const frame=Array.from({length:64},()=>Array(64).fill(BLACK));
  const colorMap=options.colorMap??DEFAULT_COLOR_MAP,index=token=>tokenToIndex(token,colorMap);
  const selectedId=options.selectedId??state.selectedId;
  const selected=level.cursors.find(c=>c.id===selectedId);
  const motion=options.motion,push=motion?.cargo;
  const shownTile=(x,y)=>push&&same(push.from,x,y)?reveal(state.tiles[y][x]):state.tiles[y][x];
  for(let y=0;y<GRID.height;y++)for(let x=0;x<GRID.width;x++){
    const tile=shownTile(x,y);
    if(selected?.crate.includes(tile.color)&&isCrate(tile))crateGlyph(frame,px(x),py(y),index(tile.color));
    else box(frame,px(x),py(y),7,7,index(tile.color));
  }
  for(const plate of level.plates??[]){
    const cargo=isCrate(shownTile(plate.x,plate.y));
    stampGlyph(frame,plate.x,plate.y,PLATE,level.grid[plate.y][plate.x],plate.color,colorMap,cargo);
  }
  for(const door of level.doors??[]){
    const cargo=isCrate(shownTile(door.x,door.y));
    stampGlyph(frame,door.x,door.y,colorOpen(state,level,door.color)?DOOR_OPEN:DOOR_CLOSED,level.grid[door.y][door.x],door.color,colorMap,cargo);
  }
  for(const pad of level.exchanges??[])exchangeGlyph(frame,pad.x,pad.y,isCrate(shownTile(pad.x,pad.y)));
  for(const station of level.stations??[])stationGlyph(frame,station.x,station.y,station);
  for(let y=0;y<GRID.height;y++)for(let x=0;x<GRID.width;x++){
    const tile=shownTile(x,y);
    const blinking=!!options.blinkOn&&options.blinkAt&&options.blinkAt[0]===x&&options.blinkAt[1]===y;
    if(isCrate(tile))handleBars(frame,x,y,tile.handles,tile.weight,grippedSides(state,x,y),blinking?handleAlert(index(tile.color)):0);
  }
  for(const cursor of level.cursors){
    if(!cursor.target)continue;
    const [x,y]=cursor.target;
    if(!isCrate(shownTile(x,y)))cursorTarget(frame,px(x),py(y),index(cursor.color));
  }
  for(const target of level.crateTargets??[]){
    const {x,y,color}=target,tile=shownTile(x,y);
    if(!isCrate(tile))crateTarget(frame,px(x),py(y),index(color));
    else if(tile.color===color&&!state.actors.some(a=>a.x===x&&a.y===y&&a.id!==tile.supportId))box(frame,px(x)+2,py(y)+2,3,3,WHITE);
  }
  const movingId=motion?.actorId;
  const extraIds=new Set((motion?.extras??[]).map(extra=>extra.id));
  const drawArrival=(actor,x,y,moves=false)=>{
    const rule=level.cursors.find(c=>c.id===actor.id);
    const arrived=moves?motion.offset===7&&same(rule.target,actor.x+motion.dx,actor.y+motion.dy):same(rule.target,actor.x,actor.y);
    if(arrived)for(const [i,j]of[[0,0],[6,0],[0,6],[6,6]])dot(frame,x+i,y+j,WHITE);
  };
  const gripMark=(frame,x,y,id)=>{
    dot(frame,x+3,y+3,WHITE);
    if(!gripOff(state,id)){dot(frame,x+2,y+3,WHITE);dot(frame,x+4,y+3,WHITE);dot(frame,x+3,y+2,WHITE);dot(frame,x+3,y+4,WHITE);}
  };
  for(const actor of state.actors){
    if(actor.id===movingId||extraIds.has(actor.id)||actor.supportId||actor.x<0)continue;
    const rule=level.cursors.find(c=>c.id===actor.id),x=px(actor.x),y=py(actor.y);
    const passenger=state.actors.find(a=>a.supportId===actor.id&&a.id!==movingId),tile=shownTile(actor.x,actor.y);
    const cargo=tile.supportId===actor.id;
    if(passenger||cargo)supportRim(frame,x,y,index(rule.color));else actorGlyph(frame,x,y,index(rule.color));
    if(cargo){box(frame,x+1,y+1,5,5,index(tile.color));box(frame,x+2,y+2,3,3,BLACK);dot(frame,x+3,y+3,index(tile.color));}
    drawArrival(actor,x,y);
    gripMark(frame,x,y,actor.id);
  }
  for(const actor of state.actors){
    if(!actor.supportId||actor.id===movingId)continue;
    const rule=level.cursors.find(c=>c.id===actor.id),x=px(actor.x),y=py(actor.y);
    passengerGlyph(frame,x,y,index(rule.color));drawArrival(actor,x,y);
    gripMark(frame,x,y,actor.id);
  }
  if(push){
    crateGlyph(frame,px(push.from[0])+motion.dx*motion.offset,py(push.from[1])+motion.dy*motion.offset,index(push.color));
    handleBars(frame,push.from[0]+(motion.dx*motion.offset)/GRID.cell,push.from[1]+(motion.dy*motion.offset)/GRID.cell,push.handles??[],push.weight??1,grippedSides(state,push.from[0],push.from[1]),0);
  }
  if(motion){
    const actor=state.actors.find(a=>a.id===movingId),rule=level.cursors.find(c=>c.id===movingId);
    const x=px(actor.x)+motion.dx*motion.offset,y=py(actor.y)+motion.dy*motion.offset;
    const inset=(motion.fromSupportId&&motion.offset<=2)||(motion.toSupportId&&motion.offset>=5);
    if(inset)passengerGlyph(frame,x,y,index(rule.color));else actorGlyph(frame,x,y,index(rule.color));
    drawArrival(actor,x,y,true);
    gripMark(frame,x,y,actor.id);
    for(const extra of motion.extras??[]){
      const body=state.actors.find(a=>a.id===extra.id),bodyRule=level.cursors.find(c=>c.id===extra.id);
      const ex=px(body.x)+motion.dx*motion.offset,ey=py(body.y)+motion.dy*motion.offset;
      actorGlyph(frame,ex,ey,index(bodyRule.color));
      gripMark(frame,ex,ey,body.id);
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
  const completed=new Set(options.completed??[]),count=options.levelCount??4,y0=count>8?46:47;
  for(let i=0;i<count;i++){
    box(frame,2,y0+i*2,9,1,completed.has(i)?14:3);
    if(i===options.levelIndex&&!completed.has(i))dot(frame,1,y0+i*2,WHITE);
  }
  for(const [x,y]of options.flash??[])if(x>=0&&x<GRID.width&&y>=0&&y<GRID.height)box(frame,px(x),py(y),7,7,WHITE);
  return frame;
}

export class HDDMGame {
  constructor(levels,options={}) {
    if(!Array.isArray(levels)||!levels.length||levels.length>8)throw new Error('HDDM attend une à huit salles.');
    this.levels=levels;this.seed=options.seed??1;this.palette=makePalette();this.colorMap=makeColorMap(this.seed);
    this.mode=options.mode==='practice'?'practice':'campaign';this.index=0;this.completed=new Set();this.history=[];
    this.totalActions=0;this.levelActions=levels.map(()=>0);this.levelMoves=levels.map(()=>0);this.levelPushes=levels.map(()=>0);this.levelPulls=levels.map(()=>0);this.levelDrags=levels.map(()=>0);this.levelExchanges=levels.map(()=>0);
    this.status='NOT_FINISHED';this.current=initialState(levels[0]);this.event={kind:'load',blocked:false};
    this.lastFrames=[this.render()];this.lastDurations=[0];
  }
  render(state=this.current,options={}) {
    return render(state,this.levels[this.index],{colorMap:this.colorMap,completed:[...this.completed],levelIndex:this.index,levelCount:this.levels.length,...options});
  }
  snapshot(){return{index:this.index,current:copy(this.current),completed:[...this.completed],status:this.status,mode:this.mode,levelMoves:[...this.levelMoves],levelPushes:[...this.levelPushes],levelPulls:[...this.levelPulls],levelDrags:[...this.levelDrags],levelExchanges:[...this.levelExchanges]};}
  restore(saved){this.index=saved.index;this.current=copy(saved.current);this.completed=new Set(saved.completed);this.status=saved.status;this.mode=saved.mode;this.levelMoves=[...saved.levelMoves];this.levelPushes=[...saved.levelPushes];this.levelPulls=[...saved.levelPulls];this.levelDrags=[...saved.levelDrags];this.levelExchanges=[...saved.levelExchanges];}
  observe(){return{
    game_code:'HDDM',state:this.status,level:this.index+1,levelCount:this.levels.length,levelsCompleted:this.completed.size,completed:[...this.completed],mode:this.mode,
    selectedId:this.current.selectedId,selectedMode:cursorRule(this.levels[this.index],this.current.selectedId).mode,gripOff:[...(this.current.gripOff??[])],canUndo:this.history.length>0,totalActions:this.totalActions,levelActions:[...this.levelActions],
    moves:this.levelMoves.reduce((a,b)=>a+b,0),pushes:this.levelPushes.reduce((a,b)=>a+b,0),levelMoves:[...this.levelMoves],levelPushes:[...this.levelPushes],
    pulls:this.levelPulls.reduce((a,b)=>a+b,0),drags:this.levelDrags.reduce((a,b)=>a+b,0),exchanges:this.levelExchanges.reduce((a,b)=>a+b,0),levelPulls:[...this.levelPulls],levelDrags:[...this.levelDrags],levelExchanges:[...this.levelExchanges],
    goals:goalStatus(this.current,this.levels[this.index]),event:copy(this.event),frame:this.lastFrames.at(-1),frames:this.lastFrames,frameDurationsMs:this.lastDurations,
    palette:[...this.palette],colorMap:{...this.colorMap},available_actions:this.status==='WIN'?[7]:[1,2,3,4,5,6,7,8,9],
    grid:{columns:GRID.width,rows:GRID.height,cellWidthPx:GRID.cell,cellHeightPx:GRID.cell,originXPx:GRID.x,originYPx:GRID.y}
  };}
  stable(event){this.event=event;this.lastFrames=[this.render()];this.lastDurations=[0];return this.observe();}
  setSeed(seed){this.seed=seed;this.colorMap=makeColorMap(seed);return this.stable({kind:'palette',blocked:false});}
  reset(options={}) {
    if(options.full){this.mode='campaign';this.index=0;this.completed=new Set();this.totalActions=0;this.levelActions=this.levels.map(()=>0);this.levelMoves=this.levels.map(()=>0);this.levelPushes=this.levels.map(()=>0);this.levelPulls=this.levels.map(()=>0);this.levelDrags=this.levels.map(()=>0);this.levelExchanges=this.levels.map(()=>0);}
    else{this.completed.delete(this.index);this.levelMoves[this.index]=0;this.levelPushes[this.index]=0;this.levelPulls[this.index]=0;this.levelDrags[this.index]=0;this.levelExchanges[this.index]=0;}
    this.current=initialState(this.levels[this.index]);this.status='NOT_FINISHED';this.history=[];
    return this.stable({kind:options.full?'restart':'reset',blocked:false});
  }
  practice(index) {
    if(!Number.isInteger(index)||index<0||index>=this.levels.length)throw new RangeError('Salle HDDM inconnue.');
    this.mode='practice';this.index=index;this.completed=new Set();this.totalActions=0;this.levelActions=this.levels.map(()=>0);this.levelMoves=this.levels.map(()=>0);this.levelPushes=this.levels.map(()=>0);this.levelPulls=this.levels.map(()=>0);this.levelDrags=this.levels.map(()=>0);this.levelExchanges=this.levels.map(()=>0);this.history=[];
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
  finishIfSolved(level){
    if(!isSolved(this.current,level))return this.observe();
    this.completed.add(this.index);this.lastFrames[this.lastFrames.length-1]=this.render();this.event={...this.event,completedLevel:this.index+1};
    if(this.mode==='campaign'&&this.index+1<this.levels.length){
      this.lastDurations[this.lastDurations.length-1]=240;this.index++;this.current=initialState(this.levels[this.index]);this.lastFrames.push(this.render());this.lastDurations.push(0);this.event.advanced=true;
    }else{this.status='WIN';this.event.won=true;}
    return this.observe();
  }
  step(action,data={}) {
    if(action&&typeof action==='object'){data=action.data??action;action=action.action??action.id;}
    if(typeof action==='string')action=/^ACTION\d$/.test(action)?Number(action.slice(-1)):Number(action);
    if(!Number.isInteger(action)||action<0||action>9)throw new RangeError('HDDM accepte les actions 0 à 9.');
    if(action===0)return this.reset();
    if(action===7){if(!this.history.length)return this.stable({kind:'undo-empty',blocked:false});this.totalActions++;this.levelActions[this.index]++;this.restore(this.history.pop());return this.stable({kind:'undo',blocked:false});}
    if(this.status==='WIN')return this.stable({kind:'complete',blocked:false});
    const before=this.snapshot();this.totalActions++;this.levelActions[this.index]++;
    if(action===5){
      const actors=this.levels[this.index].cursors;
      const nextId=actors[(actors.findIndex(a=>a.id===this.current.selectedId)+1)%actors.length].id;
      this.history.push(before);this.current={...this.current,selectedId:nextId};return this.stable({kind:'select',blocked:false,actorId:nextId});
    }
    if(action===6){
      const x=data.x,y=data.y,nextId=this.cursorAtPixel(x,y);
      const onBoard=Number.isInteger(x)&&x>=GRID.x;
      if(onBoard&&Number.isInteger(y)&&y>=GRID.y){
        const gx=Math.floor((x-GRID.x)/GRID.cell),gy=Math.floor((y-GRID.y)/GRID.cell);
        const tile=inBounds(gx,gy)?this.current.tiles[gy][gx]:null;
        const holders=tile&&isCrate(tile)?this.current.actors.filter(a=>geometricGrip(this.current,a,gx,gy)):[];
        const occupied=this.current.actors.some(a=>a.x===gx&&a.y===gy);
        if(holders.length&&!occupied){
          let next=this.current;
          for(const holder of holders)next=toggleGrip(next,holder.id);
          this.history.push(before);this.current=next;
          return this.stable({kind:'grip',blocked:false,actorId:holders[0].id,released:true,at:[gx,gy]});
        }
      }
      if(!nextId||(nextId===this.current.selectedId&&!onBoard))return this.stable({kind:'select-unchanged',blocked:false});
      if(nextId===this.current.selectedId){
        const wasOff=(this.current.gripOff??[]).includes(nextId);
        this.history.push(before);this.current=toggleGrip(this.current,nextId);
        return this.stable({kind:'grip',blocked:false,actorId:nextId,released:!wasOff});
      }
      this.history.push(before);this.current={...this.current,selectedId:nextId};return this.stable({kind:'select',blocked:false,actorId:nextId});
    }
    if(action===9){
      const id=this.current.selectedId,wasOff=(this.current.gripOff??[]).includes(id);
      this.history.push(before);this.current=toggleGrip(this.current,id);
      return this.stable({kind:'grip',blocked:false,actorId:id,released:!wasOff});
    }
    const level=this.levels[this.index];
    if(action===8){
      const id=this.current.selectedId;
      const wasOff=(this.current.gripOff??[]).includes(id);
      const result=mechanisms(this.current,level);
      const flash=result.flash??(result.event.at?[[...result.event.at]] : []);
      const base=result.changed?result.state:this.current;
      this.history.push(before);
      if(result.changed&&result.event.exchanged)this.levelExchanges[this.index]++;
      this.current=toggleGrip(base,id);
      this.event={...result.event,blocked:false,grip:true,actorId:id,released:!wasOff,mechanismBlocked:!!result.blocked};
      this.lastFrames=[this.render(before.current,{flash}),this.render()];
      this.lastDurations=[result.changed?90:80,0];
      return this.finishIfSolved(level);
    }
    const dir=['','N','S','W','E'][action],actorId=this.current.selectedId,rule=level.cursors.find(c=>c.id===actorId);
    const result=transition(this.current,level,actorId,dir);
    const feedback=(role,position)=>{
      const surface=inBounds(...position)?surfaceAt(this.current,level,actorId,...position):null;
      const color=role==='floor'&&surface?.supportId?cursorRule(level,surface.supportId).color:inBounds(...position)?this.current.tiles[position[1]][position[0]].color:undefined;
      return {actorId,role,...(rule[role].includes(color)?{color}:{})};
    };
    this.event={...result.event,blocked:result.blocked};
    if(result.blocked){
      const actor=this.current.actors.find(a=>a.id===actorId);
      const at=result.event.at??[actor.x,actor.y];
      const surface=inBounds(...at)?surfaceAt(this.current,level,actorId,...at):null;
      const skip=['actor','stack','support-occupied','door','engaged','ambiguous','exterior-grip','exchange-floor','exchange-block','exchange-stack','exchange-conflict'].includes(result.event.reason);
      const legendFlash=skip?undefined:feedback(surface?.role==='crate'?'crate':'wall',at);
      if(result.event.reason==='weight'){
        const blink=on=>this.render(this.current,{blinkAt:at,blinkOn:on});
        this.lastFrames=[blink(true),blink(false),blink(true),blink(false)];
        this.lastDurations=[150,110,150,0];
        return this.observe();
      }
      this.lastFrames=[this.render(this.current,{flash:[[actor.x,actor.y],at],legendFlash}),this.render()];this.lastDurations=[75,0];return this.observe();
    }
    this.history.push(before);this.levelMoves[this.index]++;
    if(result.pushed)this.levelPushes[this.index]++;
    if(result.pulled)this.levelPulls[this.index]++;
    if(result.dragged)this.levelDrags[this.index]++;
    const [dx,dy]=DIRECTIONS[dir],legendFlash=feedback(result.cargo?'crate':'floor',result.cargo?.from??result.event.to);
    const extras=(result.event.carriers??[]).filter(id=>id!==actorId).map(id=>({id}));
    this.lastFrames=[2,5].map(offset=>this.render(this.current,{motion:{actorId,dx,dy,offset,cargo:result.cargo,extras,fromSupportId:result.event.supportFrom,toSupportId:result.event.supportTo},legendFlash}));
    this.lastDurations=[40,40];
    this.current=result.state;this.lastFrames.push(this.render());this.lastDurations.push(0);
    return this.finishIfSolved(level);
  }
}

export const LEVELS=[{"id":"hddm-01","title":"Le flanc fermé","cursors":[{"id":"A","color":"A","mode":"push","x":3,"y":3,"wall":["9"],"floor":["1"],"crate":["2"],"target":[1,6],"holding":false},{"id":"B","color":"B","mode":"pull","x":6,"y":2,"wall":["9"],"floor":["3"],"crate":["4"],"target":[4,2],"holding":true},{"id":"C","color":"C","mode":"push","x":0,"y":5,"wall":["9"],"floor":["5"],"crate":["6"],"target":[4,4],"holding":true}],"crateTargets":[{"color":"2","x":1,"y":1},{"color":"2","x":3,"y":2},{"color":"4","x":4,"y":3},{"color":"6","x":2,"y":5},{"color":"6","x":6,"y":4}],"plates":[{"x":5,"y":2,"color":"8"}],"doors":[{"x":2,"y":3,"color":"8"},{"x":3,"y":4,"color":"8"}],"exchanges":[{"x":0,"y":2},{"x":0,"y":6}],"stations":[],"challenge":"Traîner, puis franchir","description":"Trois dimensions séparées. Les caisses de A n’ont de poignée qu’au sud : on ne les pousse pas, on les traîne. B doit d’abord tirer son poids sur la plaque, sinon les deux portes restent fermées. A finit de l’autre côté du vide, par l’échange.","hint":"B traîne la caisse du bas vers la gauche, lâche la poignée, passe au-dessus et traîne l’autre caisse sur la plaque. C pousse sa caisse, lâche la poignée pour monter, la reprend devant la caisse de droite, pousse, puis revient d’une case. A entre sur la porte, reprend la poignée, traîne vers la droite, lâche, contourne, reprend, traîne l’autre, lâche encore, revient sur le plot et échange.","grid":[".......","21.3343","1121333","..11334","5555565","565....","11.....",".......","......."],"underlays":{"0,1":"1","2,2":"1","5,1":"3","6,3":"3","1,5":"5","5,4":"5"},"handles":{"0,1":["S"],"2,2":["S"],"5,1":["W"],"6,3":["N"],"1,5":["W"],"5,4":["W"]},"weights":{},"tutorial":{"title":"Poignée, Tab et Espace","text":"Une caisse ne bouge que par une poignée. Pousser demande la poignée à l’opposé du pas, tirer celle qui te fait face, traîner une poignée de côté. Le plus blanc veut dire que le curseur saisit, le pixel blanc qu’il a lâché : au départ, ils ne sont pas tous saisis. La poignée tenue devient blanche. Sur une caisse lourde, un déplacement sans assez de porteurs fait clignoter la poignée libre en rouge, ou en orange si la caisse est rouge. G, un second clic sur le curseur, ou un clic sur la caisse blanche, lâche la prise. Tab change de curseur. Espace déclenche les deux plots et les postes, ensemble, et bascule la prise du curseur sélectionné."}},{"id":"hddm-02","title":"Deux pour un pont","cursors":[{"id":"A","color":"A","mode":"push","x":0,"y":2,"wall":["9"],"floor":["1"],"crate":["2"],"target":[1,6],"holding":true},{"id":"B","color":"B","mode":"push","x":2,"y":4,"wall":["9"],"floor":["3"],"crate":["4"],"target":[4,2],"holding":false},{"id":"C","color":"C","mode":"push","x":6,"y":2,"wall":["9"],"floor":["5","2","B","7"],"crate":["6"],"target":[4,4],"holding":true}],"crateTargets":[{"color":"2","x":4,"y":1},{"color":"2","x":0,"y":4},{"color":"4","x":3,"y":3},{"color":"6","x":6,"y":0},{"color":"6","x":6,"y":4}],"plates":[{"x":2,"y":6,"color":"8"}],"doors":[{"x":2,"y":1,"color":"8"}],"exchanges":[{"x":0,"y":1},{"x":0,"y":6}],"stations":[],"challenge":"Le pont ne se pose qu’à deux","description":"La caisse lourde n’avance que tenue à l’ouest par A et au sud par B. L’un ou l’autre peut lancer le pas vers l’est. Elle devient le seul passage de C, qui finit en marchant sur B. La porte du couloir ne s’ouvre que tant que la plaque est chargée. A rejoint sa cible par l’échange.","hint":"C pousse ses deux caisses, lâche la poignée et attend à gauche. A pousse sa petite caisse vers le bas et remonte sur le plot. B reprend la poignée, glisse la caisse de droite vers le haut, lâche, redescend, reprend la poignée et charge la plaque. Il lâche pour dépasser cette caisse, puis reprend au bout du couloir. A pousse trois fois vers la droite. A revient sur le plot et échange. C entre sur la caisse lourde, descend sur B, puis finit.","grid":["......5","1211156","13333.5","2.335.6","1.345.5","..4....","113....",".......","......."],"underlays":{"1,1":"1","0,3":"1","3,4":"3","2,5":"3","6,1":"5","6,3":"5"},"handles":{"1,1":["W","S"],"0,3":["N"],"3,4":["W"],"2,5":["N"],"6,1":["S"],"6,3":["N"]},"weights":{"1,1":2}},{"id":"hddm-03","title":"La poignée à l’envers","cursors":[{"id":"A","color":"A","mode":"push","x":1,"y":4,"wall":["9"],"floor":["1"],"crate":["2"],"target":[2,7],"holding":true},{"id":"B","color":"B","mode":"push","x":6,"y":2,"wall":["9"],"floor":["3"],"crate":["4"],"target":[4,1],"holding":true},{"id":"C","color":"C","mode":"push","x":4,"y":7,"wall":["9"],"floor":["5","2"],"crate":["6"],"target":[2,5],"holding":false}],"crateTargets":[{"color":"2","x":3,"y":4},{"color":"2","x":2,"y":6},{"color":"4","x":4,"y":2},{"color":"6","x":6,"y":6},{"color":"6","x":6,"y":7}],"plates":[{"x":6,"y":4,"color":"8"}],"doors":[{"x":1,"y":7,"color":"8"}],"exchanges":[{"x":1,"y":2},{"x":1,"y":6}],"stations":[{"x":1,"y":3,"type":"rotate"}],"challenge":"Tourner trois fois, puis échanger","description":"La grande caisse n’a de poignée qu’à l’ouest. Trois quarts de tour la mettent au sud. Chaque Espace bascule aussi la prise : A la reprend, puis pousse la caisse sur le plot. Il est accroché au moment de l’échange, qui l’emmène de l’autre côté de la porte et lâche la prise. Sans la plaque de B, cet échange est refusé. La caisse posée est le seul passage de C.","hint":"B pousse la caisse du milieu vers la gauche, revient, charge la plaque et remonte à gauche. A pousse sa caisse de droite, revient, déclenche les mécanismes trois fois, reprend la poignée, pousse vers le haut, échange, reprend la poignée, puis glisse vers la droite. C reprend la poignée, pousse la caisse du bas vers la droite, revient, pousse celle du couloir, rejoint le passage, entre sur la caisse échangée et monte.","grid":[".......","....333",".1..343",".21.334",".121..3","..5....",".115565",".11.565","......."],"underlays":{"1,3":"1","2,4":"1","5,2":"3","6,3":"3","5,7":"5","5,6":"5"},"handles":{"1,3":["W"],"2,4":["W"],"5,2":["E"],"6,3":["N"],"5,7":["W"],"5,6":["W"]},"weights":{}},{"id":"hddm-04","title":"L’anneau des sens uniques","cursors":[{"id":"A","color":"A","mode":"push","x":2,"y":1,"wall":["9"],"floor":["1"],"crate":["2"],"target":[1,6],"holding":false},{"id":"B","color":"B","mode":"push","x":3,"y":2,"wall":["9"],"floor":["3"],"crate":["4"],"target":[3,3],"holding":true},{"id":"C","color":"C","mode":"push","x":6,"y":3,"wall":["9"],"floor":["5"],"crate":["6"],"target":[4,6],"holding":false},{"id":"D","color":"D","mode":"push","x":3,"y":4,"wall":["9"],"floor":["7","2","B","C"],"crate":["E"],"target":[0,4],"holding":true}],"crateTargets":[{"color":"2","x":2,"y":4},{"color":"2","x":1,"y":2},{"color":"4","x":5,"y":2},{"color":"4","x":6,"y":1},{"color":"6","x":6,"y":4},{"color":"6","x":6,"y":6},{"color":"E","x":2,"y":5}],"plates":[{"x":4,"y":7,"color":"8"}],"doors":[{"x":1,"y":3,"color":"8"},{"x":4,"y":4,"color":"8"}],"exchanges":[{"x":0,"y":3},{"x":0,"y":6}],"stations":[{"x":2,"y":2,"type":"handle","side":"N"}],"challenge":"Ouvrir, ajouter la poignée, puis franchir","description":"Quatre dimensions. D doit charger la plaque, sinon les deux portes restent fermées. La caisse centrale n’a pas de poignée au nord : A la fait ajouter, puis la pousse entre les deux rives de D. A finit de l’autre côté du vide, par l’échange. C traverse sa porte ensuite. D ne rejoint sa cible qu’en marchant sur la caisse de A.","hint":"B pousse la caisse du bas vers la droite, remonte, pousse l’autre vers la droite et descend à gauche. D descend le long de sa caisse, lâche, la contourne, pousse la caisse de droite sur la plaque, lâche et remonte. A déclenche les mécanismes : la prise se reprend en même temps. Il pousse deux fois vers le bas, lâche, passe la porte, reprend la poignée, glisse sa caisse vers la droite, lâche, revient sur le plot et échange. C reprend la poignée, traverse alors sa porte et range ses caisses. D entre sur la caisse centrale et finit à gauche.","grid":["....3..","..13343","2123433","1113565","7717555","..775..","11E7565","..7E7..","......."],"underlays":{"2,2":"1","0,2":"1","4,2":"3","5,1":"3","5,3":"5","5,6":"5","3,7":"7","2,6":"7"},"handles":{"2,2":["W"],"0,2":["S"],"4,2":["W"],"5,1":["W"],"5,3":["W"],"5,6":["W"],"3,7":["W"],"2,6":["E"]},"weights":{}},{"id":"hddm-05","title":"Le halage","cursors":[{"id":"A","color":"A","mode":"push","x":1,"y":2,"wall":["9"],"floor":["1"],"crate":["2"],"target":[1,4],"holding":true},{"id":"B","color":"B","mode":"pull","x":2,"y":3,"wall":["9"],"floor":["3"],"crate":["4"],"target":[2,5],"holding":false},{"id":"C","color":"C","mode":"push","x":6,"y":3,"wall":["9"],"floor":["5"],"crate":["6"],"target":[5,4],"holding":true}],"crateTargets":[{"color":"2","x":2,"y":4},{"color":"2","x":0,"y":3},{"color":"4","x":4,"y":5},{"color":"6","x":5,"y":6}],"plates":[{"x":6,"y":5,"color":"8"}],"doors":[{"x":1,"y":3,"color":"8"}],"exchanges":[{"x":0,"y":6},{"x":1,"y":6}],"stations":[],"challenge":"Haler sans être le propriétaire","description":"La caisse lourde n’appartient qu’à A, mais c’est B qui peut la tirer chez lui. Si on la déplace avant que B saisisse, la poignée sud clignote en rouge. A est emporté à travers la porte, que C doit déjà tenir ouverte.","hint":"A délaisse la caisse lourde, pousse la petite caisse vers le bas et revient sur la poignée. C pousse sa caisse du haut sur la plaque, décale l’autre et remonte. B glisse la caisse du bas vers la droite, lâche, revient au sud de la caisse lourde, reprend la poignée et tire deux fois.","grid":[".......","11.....","212....","1133455",".133356","..34365","11.3555","......5","......."],"underlays":{"2,2":"1","0,2":"1","3,5":"3","4,3":"3","6,4":"5","5,5":"5"},"handles":{"2,2":["W","S"],"0,2":["N"],"3,5":["N"],"4,3":["W"],"6,4":["N"],"5,5":["N"]},"weights":{"2,2":2}},{"id":"hddm-06","title":"L’escorte","cursors":[{"id":"A","color":"A","mode":"push","x":1,"y":1,"wall":["9"],"floor":["1"],"crate":["2"],"target":[0,5],"holding":true},{"id":"B","color":"B","mode":"pull","x":3,"y":6,"wall":["9"],"floor":["3"],"crate":["4"],"target":[5,3],"holding":false},{"id":"C","color":"C","mode":"push","x":2,"y":6,"wall":["9"],"floor":["5"],"crate":["6"],"target":[0,6],"holding":true}],"crateTargets":[{"color":"2","x":1,"y":3},{"color":"2","x":4,"y":3},{"color":"4","x":5,"y":5},{"color":"4","x":6,"y":4},{"color":"6","x":0,"y":8}],"plates":[{"x":2,"y":8,"color":"8"}],"doors":[{"x":3,"y":2,"color":"8"}],"exchanges":[{"x":4,"y":1},{"x":0,"y":4}],"stations":[{"x":1,"y":2,"type":"rotate"}],"challenge":"Deux quarts, puis l’escorte","description":"La lourde se tire vers l’est, et A, accroché au nord, traverse la porte avec elle. C doit avoir chargé la plaque avant, sinon la porte refuse le premier pas. B ne peut pas lancer tant qu’A n’a pas saisi : l’essai trop léger fait clignoter la poignée libre.","hint":"C pousse la caisse sur la plaque, lâche tout de suite, sinon le pas de côté l’emporte. Il contourne, reprend la poignée et range l’autre caisse. A tourne la poignée deux fois, pousse, puis se place au nord de la lourde. B glisse sa caisse, tire l’autre vers le haut, lâche, rejoint l’est de la lourde et saisit. Deux pas vers l’est emportent tout le monde. A monte sur le plot et échange.","grid":[".......","111.11.",".2111..",".123333","1553333","1553434","5553...","656....","555...."],"underlays":{"2,3":"1","1,2":"1","4,5":"3","6,5":"3","2,7":"5","0,7":"5"},"handles":{"2,3":["N","E"],"1,2":["S"],"4,5":["N"],"6,5":["N"],"2,7":["N"],"0,7":["N"]},"weights":{"2,3":2}},{"id":"hddm-07","title":"Le passage","cursors":[{"id":"A","color":"A","mode":"push","x":1,"y":2,"wall":["9"],"floor":["1"],"crate":["2"],"target":[1,4],"holding":true},{"id":"B","color":"B","mode":"pull","x":5,"y":4,"wall":["9"],"floor":["3"],"crate":["4"],"target":[2,5],"holding":false},{"id":"C","color":"C","mode":"push","x":5,"y":6,"wall":["9"],"floor":["5","2","A","B"],"crate":["6"],"target":[1,5],"holding":true},{"id":"D","color":"D","mode":"push","x":2,"y":6,"wall":["9"],"floor":["7"],"crate":["E"],"target":[0,6],"holding":true}],"crateTargets":[{"color":"2","x":1,"y":0},{"color":"2","x":2,"y":4},{"color":"4","x":6,"y":4},{"color":"4","x":4,"y":4},{"color":"6","x":5,"y":8},{"color":"6","x":4,"y":8},{"color":"E","x":0,"y":8}],"plates":[{"x":2,"y":8,"color":"8"}],"doors":[{"x":1,"y":3,"color":"8"}],"exchanges":[{"x":0,"y":0},{"x":0,"y":4}],"stations":[{"x":1,"y":1,"type":"rotate"}],"challenge":"Ouvrir, haler, puis passer sur A","description":"La lourde appartient à A, mais B la tire vers le sud. A est emporté à travers la porte. Si on la tire avant que B saisisse, la poignée sud clignote en rouge. C ne peut traverser qu’une fois la caisse posée : il marche dessus, puis sur A.","hint":"D charge la plaque, lâche, contourne et range sa caisse. A tourne trois fois, reprend la poignée, pousse vers le haut et redescend sur la poignée. C range ses deux caisses et attend à droite du futur passage. B saisit, tire la caisse du bord, lâche avant de partir, reprend devant l’autre, la tire, puis rejoint le sud de la lourde. Deux pas vers le sud emportent A. C entre sur la caisse, passe sur A et descend.","grid":["11.....","121....","112....","1133333","1135333","75354.4","7775557","E7E.667","7.7.557"],"underlays":{"2,2":"1","1,1":"1","6,5":"3","4,5":"3","5,7":"5","4,7":"5","2,7":"7","0,7":"7"},"handles":{"2,2":["W","S"],"1,1":["W"],"6,5":["N"],"4,5":["N"],"5,7":["N"],"4,7":["N"],"2,7":["N"],"0,7":["N"]},"weights":{"2,2":2}},{"id":"hddm-08","title":"Le coude","cursors":[{"id":"A","color":"A","mode":"push","x":1,"y":2,"wall":["9"],"floor":["1"],"crate":["2"],"target":[0,6],"holding":true},{"id":"B","color":"B","mode":"pull","x":4,"y":3,"wall":["9"],"floor":["3"],"crate":["4"],"target":[3,2],"holding":false},{"id":"C","color":"C","mode":"push","x":6,"y":6,"wall":["9"],"floor":["5"],"crate":["6"],"target":[4,6],"holding":true},{"id":"D","color":"D","mode":"push","x":6,"y":1,"wall":["9"],"floor":["7","2"],"crate":["E"],"target":[3,0],"holding":true}],"crateTargets":[{"color":"2","x":1,"y":4},{"color":"2","x":3,"y":1},{"color":"4","x":3,"y":5},{"color":"4","x":2,"y":5},{"color":"6","x":4,"y":8},{"color":"E","x":6,"y":3},{"color":"E","x":5,"y":3}],"plates":[{"x":6,"y":8,"color":"8"}],"doors":[{"x":2,"y":1,"color":"8"}],"exchanges":[{"x":2,"y":0},{"x":0,"y":5}],"stations":[{"x":1,"y":3,"type":"rotate"}],"challenge":"Un coude, deux lanceurs","description":"La lourde, tenue des deux côtés, part vers l’est puis vers le nord. Le curseur du bas peut lancer ces deux pas, pas seulement celui de gauche. B, qui ne sait que tirer, pousse quand même le pas vers le nord parce que les deux poignées sont prises. La porte ne compte que pour ce second pas. D ne rejoint sa cible qu’en marchant sur la caisse.","hint":"C charge la plaque, lâche, contourne et range l’autre caisse. D pousse sa caisse, lâche, reprend l’autre et attend à gauche. A tourne trois fois, reprend la poignée, pousse vers le bas et remonte sur la poignée. B tire ses deux caisses, lâche entre les deux, et saisit au sud de la lourde. Il glisse vers l’est. A glisse vers le nord, ou B lance ce même pas, puis A lâche, monte sur le plot et échange. D entre alors sur la caisse et finit.","grid":["1.17.77",".111777",".123.EE",".233377",".1333..","1.33555","1.44555","1..3656","....555"],"underlays":{"2,2":"1","1,3":"1","3,6":"3","2,6":"3","6,7":"5","4,7":"5","6,2":"7","5,2":"7"},"handles":{"2,2":["W","S"],"1,3":["E"],"3,6":["N"],"2,6":["N"],"6,7":["N"],"4,7":["N"],"6,2":["N"],"5,2":["N"]},"weights":{"2,2":2}}];
