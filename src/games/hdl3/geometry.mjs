/** HDL3 rigid pixel geometry. Positions are cells; local masks are 5×5 pixels. */
export const CELL = 5;
export const DIRS = Object.freeze({N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]});
export const SIDES = Object.freeze(['N','E','S','W']);
export const PORT_SHAPES = Object.freeze(['fork','pin','L','J']);
export const GENDERS = Object.freeze(['male','female']);

// A shape name identifies a mating pair, not a handedness measured separately
// from each body's outward normal. Male templates face E; female templates face
// W. Rotate BOTH templates equally to obtain the other three mating orientations.
// L has its male E foot below the stem; J has its male E foot above the stem.
const MALE_E = Object.freeze({
  fork:[[5,1],[6,1],[5,3],[6,3]],
  pin:[[5,2],[6,2]],
  L:[[6,2],[5,3],[6,3]],
  J:[[6,2],[5,1],[6,1]],
});
const FEMALE_W = Object.freeze({
  fork:[[0,1],[1,1],[0,3],[1,3]],
  pin:[[0,2],[1,2]],
  L:[[1,2],[0,3],[1,3],[0,4],[1,4]],
  J:[[1,2],[0,1],[1,1],[0,0],[1,0]],
});
const mod4 = value => ((value % 4) + 4) % 4;
const key = ([x,y]) => `${x},${y}`;

export function rotatePoint(point, quarterTurns = 1) {
  let [x,y] = point;
  for (let i=0; i<mod4(quarterTurns); i++) [x,y]=[4-y,x];
  return [x,y];
}
export function rotatePoints(points, quarterTurns = 1) {
  return points.map(point=>rotatePoint(point,quarterTurns));
}
export function rotateSide(side, quarterTurns = 1) {
  if (!(side in DIRS)) throw new RangeError(`Unknown side: ${side}`);
  return SIDES[mod4(SIDES.indexOf(side)+quarterTurns)];
}
export function oppositeSide(side) { return rotateSide(side,2); }
export function rotatePort(port, quarterTurns = 1) {
  return {...port,side:rotateSide(port.side,quarterTurns)};
}
export function rotatePorts(ports, quarterTurns = 1) {
  return ports.map(port=>rotatePort(port,quarterTurns));
}

/** Positive pixels for a male plug, negative pixels for a female socket. */
export function shapeForPort(port) {
  const {shape,gender,side}=port;
  if (!PORT_SHAPES.includes(shape)) throw new RangeError(`Unknown port shape: ${shape}`);
  if (!GENDERS.includes(gender)) throw new RangeError(`Unknown port gender: ${gender}`);
  if (!(side in DIRS)) throw new RangeError(`Unknown port side: ${side}`);
  const source = gender==='male' ? MALE_E[shape] : FEMALE_W[shape];
  const canonicalSide = gender==='male' ? 'E' : 'W';
  const pixels=rotatePoints(source,SIDES.indexOf(side)-SIDES.indexOf(canonicalSide));
  return {add:gender==='male'?pixels:[],remove:gender==='female'?pixels:[],pixels};
}

/** Prefer explicit kind/type. A colored or weighted entity defaults to crate. */
export function bodyKind(entity) {
  const explicit=entity.kind ?? entity.type;
  if (explicit==='actor' || explicit==='crate') return explicit;
  return entity.color != null || entity.weight != null ? 'crate' : 'actor';
}

export function maskFor(entity) {
  const pixels=new Map();
  for(let y=0;y<CELL;y++) for(let x=0;x<CELL;x++) {
    if(bodyKind(entity)==='actor' && (x===0||x===4) && (y===0||y===4)) continue;
    pixels.set(`${x},${y}`,[x,y]);
  }
  const profiles=(entity.ports ?? []).map(shapeForPort);
  for(const profile of profiles) for(const pixel of profile.remove) pixels.delete(key(pixel));
  for(const profile of profiles) for(const pixel of profile.add) pixels.set(key(pixel),pixel);
  return [...pixels.values()].sort((a,b)=>a[1]-b[1] || a[0]-b[0]);
}

export function worldPixels(entity, offsetPx=[0,0]) {
  return maskFor(entity).map(([x,y])=>[entity.x*CELL+x+offsetPx[0],entity.y*CELL+y+offsetPx[1]]);
}
export function pixelsOverlap(a,b) {
  const occupied=new Set(a.map(key));
  return b.some(pixel=>occupied.has(key(pixel)));
}
export function entitiesOverlap(a,b,offsetA=[0,0],offsetB=[0,0]) {
  return pixelsOverlap(worldPixels(a,offsetA),worldPixels(b,offsetB));
}
export function portsMatch(actorPort,cratePort) {
  return actorPort.gender!==cratePort.gender
    && actorPort.shape===cratePort.shape
    && oppositeSide(actorPort.side)===cratePort.side;
}

/** Stable geometric contacts only; no force, selection, or floor rules here. */
export function findConnections(state) {
  const pairs=[];
  for(const actor of state.actors ?? []) for(const crate of state.crates ?? []) {
    if(entitiesOverlap({...actor,kind:'actor'},{...crate,kind:'crate'})) continue;
    for(const [actorPortIndex,actorPort] of (actor.ports ?? []).entries()) {
      const [dx,dy]=DIRS[actorPort.side];
      if(actor.x+dx!==crate.x || actor.y+dy!==crate.y) continue;
      for(const [cratePortIndex,cratePort] of (crate.ports ?? []).entries()) {
        if(portsMatch(actorPort,cratePort)) pairs.push({actorId:actor.id,crateId:crate.id,actorPortIndex,cratePortIndex});
      }
    }
  }
  return pairs;
}
export const matchingPairs=findConnections;

/** Directions mechanically retained at a stable connection's first pixel. */
export function retainedDirections(actor,crate,pair) {
  if(pair && !portsMatch(actor.ports[pair.actorPortIndex],crate.ports[pair.cratePortIndex])) return [];
  return SIDES.filter(side=>entitiesOverlap({...actor,kind:'actor'},{...crate,kind:'crate'},DIRS[side]));
}

/** Check every pixel even though animation displays only offsets 2, 3, and 5. */
export function sweptCollisionOffsets(mover,obstacle,direction,distance=CELL) {
  const delta=typeof direction==='string'?DIRS[direction]:direction;
  const hits=[];
  for(let i=1;i<=distance;i++) if(entitiesOverlap(mover,obstacle,[delta[0]*i,delta[1]*i])) hits.push(i);
  return hits;
}
