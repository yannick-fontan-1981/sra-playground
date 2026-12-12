/** Observe sampled translations and shutter faces without reading a planned step. */
import type { NativePoint as Point, NativeRows } from '../../logos-engine/v6-native-types.ts';
import { action, count, noun, reference, sentences, site, type Clause } from '../reasoning-english.ts';

type Grid = { pitch: number; phase: Point };
type Prior = { grid: Grid; before: { actor: string; bodies: string[]; closed: boolean[] }; marks: string[]; goal: string };
type Board = { frame: NativeRows; frames: readonly NativeRows[]; level: number };
const key = (p:Point) => p.join(',');
const point = (k:string) => k.split(',').map(Number) as [number,number];
const axis = [1,3,5,7], corners = [0,2,6,8];
const same = (a:unknown,b:unknown) => JSON.stringify(a)===JSON.stringify(b);
function pixels(rows:NativeRows, [x,y]:Point) {
  return Array.from({length:9},(_,i)=>rows[y+Math.floor(i/3)]?.[x+i%3]);
}

function signature(rows:NativeRows, q:Prior) {
  // The motif is a three-by-three stamp. Learn all inks from the decision board.
  if(q.grid.pitch!==3 || !q.before.bodies.length || !Array.isArray(q.grid.phase) || q.grid.phase.length!==2 ||
    !q.grid.phase.every(n=>Number.isSafeInteger(n) && n>=0 && n<q.grid.pitch)) return;
  const pattern = pixels(rows,point(q.before.bodies[0]!));
  const body=pattern[4], surround=pattern[1], actor=pixels(rows,point(q.before.actor))[4];
  const target=pixels(rows,point(q.goal)), floor=target[4];
  if ([body,surround,actor,floor].some(c=>c===undefined) ||
      new Set([body,surround,actor,floor]).size!==4 || !axis.every(i=>pattern[i]===surround) ||
      ![...axis,...corners].every(i=>target[i]===target[0] && target[i]!==floor)) return;
  return {body,surround,actor,floor};
}
type Pattern = NonNullable<ReturnType<typeof signature>>;

function gate(p:ReturnType<typeof pixels>, ink:Pattern) {
  const rim=p[0];
  if(rim===undefined || rim===ink.floor || !corners.every(i=>p[i]===rim)) return;
  const back=axis.filter(i=>p[i]===rim || p[i]===ink.floor);
  if(back.length!==1) return;
  const accent=axis.filter(i=>i!==back[0]).map(i=>p[i]);
  if(new Set(accent).size!==1 || accent[0]===undefined) return;
  const closed=p[back[0]!]===rim;
  if(closed?p[4]!==ink.body:p[4]!==ink.floor) return;
  return {closed,rim,accent:accent[0],back:back[0]!};
}

function readGrid(rows:NativeRows,q:Prior,ink:Pattern) {
  const {phase,pitch}=q.grid, actors:string[]=[], bodies:string[]=[];
  const shutters=new Map<string,NonNullable<ReturnType<typeof gate>>>();
  for(let y=phase[1]; y+pitch<=rows.length; y+=pitch) for(let x=phase[0]; x+pitch<=rows[0]!.length; x+=pitch){
    const tile=key([x,y]), p=pixels(rows,[x,y]);
    if(p[4]===ink.actor && axis.filter(i=>p[i]===ink.actor).length===3) actors.push(tile);
    if(p[4]===ink.body && axis.every(i=>p[i]===ink.surround)) bodies.push(tile);
    const shutter=gate(p,ink);
    if(shutter) shutters.set(tile,shutter);
  }
  if(actors.length!==1 || bodies.length!==q.before.bodies.length) return;
  const occupied=[...bodies,actors[0]!];
  for(const mark of q.marks) if(!occupied.includes(mark)){
    const p=pixels(rows,point(mark));
    if(!corners.every(i=>p[i]===ink.floor) || p[1]===ink.floor || !axis.every(i=>p[i]===p[1])) return;
  }
  return {actor:actors[0]!,bodies,occupied,shutters};
}

// Follow each centre one raster pixel at a time. Replacing an indistinguishable
// piece by its neighbour on the same cell must not erase the intervening shift.
function trace(origins:string[],frames:readonly NativeRows[],ink:Pattern,pitch:number) {
  let previous:Point[]=origins.map(point), settled=previous;
  const shifts:{index:number; from:string[]; to:string[]; dx:number; dy:number}[]=[];
  for(const [index,frame] of frames.entries()){
    const next:Point[]=[];
    for(const [x,y] of previous) {
      const near:Point[]=[[x,y],[x-1,y],[x+1,y],[x,y-1],[x,y+1]];
      const candidates=near.filter(at=>{
        const p=pixels(frame,at);
        return p[4]===ink.body && axis.every(i=>p[i]===ink.surround);
      });
      if(candidates.length!==1) return;
      next.push(candidates[0]!);
    }
    if(new Set(next.map(key)).size!==next.length) return;
    previous=next;
    const changes=next.flatMap(([x,y],i)=>{
      const [a,b]=settled[i]!;
      return a===x && b===y ? [] : [{dx:x-a,dy:y-b,from:key([a,b]),to:key([x,y])}];
    });
    if(!changes.length || changes.some(c=>Math.abs(c.dx)+Math.abs(c.dy)<pitch)) continue;
    const {dx,dy}=changes[0]!;
    if((dx && dy) || Math.abs(dx)+Math.abs(dy)!==pitch || !changes.every(c=>c.dx===dx && c.dy===dy)) return;
    shifts.push({index,from:changes.map(c=>c.from),to:changes.map(c=>c.to),dx,dy});
    settled=next;
  }
  if(!same(previous,settled)) return;
  return {shifts,final:previous.map(key).sort()};
}

export function pullReturn(q:Prior,before:Board,after:Board) {
  const frames=after.frames;
  if(before.level!==after.level || !frames.length || !same(frames.at(-1),after.frame)) return;
  const ink=signature(before.frame,q);
  if(!ink) return;
  const a=readGrid(before.frame,q,ink), b=readGrid(after.frame,q,ink);
  if(!a || !b || a.actor!==q.before.actor || !same(a.bodies.sort(),[...q.before.bodies].sort())) return;
  const path=trace(a.bodies,frames,ink,q.grid.pitch);
  if(!path || !same(path.final,b.bodies.sort())) return;
  const gates=[...new Set([...a.shutters.keys(),...b.shutters.keys()])];
  if(gates.length!==q.before.closed.length) return;
  const changes:{at:string; closed:boolean; initialVisible:boolean; index:number}[]=[];
  for(const at of gates){
    const old=a.shutters.get(at), now=b.shutters.get(at);
    if(!now) { if(!b.occupied.includes(at)) return; continue; }
    if(!old && !a.occupied.includes(at)) return;
    if(old && (old.rim!==now.rim || old.back!==now.back || old.accent!==now.accent)) return;
    if(old?.closed===now.closed || (!old && !now.closed)) continue;
    let index=frames.length-1;
    while(index>0 && same(gate(pixels(frames[index-1]!,point(at)),ink),now)) index--;
    changes.push({at,closed:now.closed,initialVisible:!!old,index});
  }
  // This candidate covers changes in visible passage state, not ordinary walks.
  if(!changes.length) return;
  const released=q.marks.filter(k=>a.occupied.includes(k) && !b.occupied.includes(k));
  const pressed=q.marks.filter(k=>!a.occupied.includes(k) && b.occupied.includes(k));
  const held=q.marks.filter(k=>b.bodies.includes(k));
  // Report only the final contiguous run of the observed stamp.
  function firstSettled(k:string) {
    const anchor=point(k), shape=pixels(after.frame,anchor);
    let index=frames.length-1;
    while(index>0 && same(pixels(frames[index-1]!,anchor),shape)) index--;
    return index;
  }
  const facts={stationary:!path.shifts.length,actor:b.actor,actorFrame:firstSettled(b.actor),bodies:b.bodies,
    shifts:path.shifts,changes,released,pressed,held,
    controls:q.marks.map(mark=>({mark,index:firstSettled(mark)}))};
  const at=(k:string)=>{
    const [x,y]=point(k);
    return site((x-q.grid.phase[0])/q.grid.pitch+1,(y-q.grid.phase[1])/q.grid.pitch+1);
  };
  const control=(k:string)=>noun('control',{location:at(k)});
  const clauses:Clause[]=[action('reach',{subject:noun('piece',{modifier:'controlled'}),tense:'past',
    object:q.marks.includes(b.actor)?control(b.actor):at(b.actor)})];
  if (facts.stationary) clauses.push(action('stay',{subject:noun('piece',{plural:true,modifier:'movable'}),
    manner:'in place',tense:'past'}));
  const events:{index:number;clause:Clause}[]=[];
  for(const {index,from,to,dx,dy} of path.shifts){
    const movement=from.length===1
      ? action('move',{subject:noun('piece',{article:'a',modifier:'movable'}),tense:'past',
        origin:q.marks.includes(from[0]!)?control(from[0]!):at(from[0]!),destination:{preposition:'to',term:at(to[0]!)}})
      : action('show',{subject:reference('frame',index+1),tense:'past',object:noun('movement',{article:'a',
        modifier:dx<0?'leftward':dx>0?'rightward':dy<0?'upward':'downward',of:count('piece',from.length)})});
    events.push({index,clause:movement});
  }
  for(const k of released) events.push({index:firstSettled(k),clause:action('become',{
    subject:control(k),state:'empty',tense:'past',destination:{preposition:'in',term:reference('frame',firstSettled(k)+1)}})});
  for(const change of changes){
    const subject=noun('passage',{location:at(change.at)});
    const when=reference('frame',change.index+1);
    const clause=change.initialVisible
      ? action(change.closed?'close':'open',{subject,tense:'past',destination:{preposition:'in',term:when}})
      : action('be',{subject,tense:'past',state:'closed',destination:{preposition:'in',term:when}});
    events.push({index:change.index,clause});
  }
  clauses.push(...events.sort((a,b)=>a.index-b.index).map(e=>e.clause));
  for(const k of held) {
    if (pressed.includes(k)) clauses.push(action('hold',{subject:noun('piece',{article:'a',modifier:'movable'}),object:control(k)}));
    else if (a.bodies.includes(k) && frames.every(f=>same(pixels(f,point(k)),pixels(before.frame,point(k)))))
      clauses.push(action('remain',{subject:control(k),tense:'past',state:'held'}));
  }
  return {facts,clause:sentences(...clauses)};
}
