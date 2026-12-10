/** Read just the current command. The chosen destination and the next action are not inputs. */
import type { NativeRows } from '../../logos-engine/v6-native-types.ts';
import { action, input, noun, reference, sentences, site, such, termList, type Clause } from '../reasoning-english.ts';

type View = { frame: NativeRows; frames: readonly NativeRows[]; level: number; state: string; levelsCompleted: number };
type Prior = {
  before: { actor: string; pieces: string[]; threats?: string[] };
  exit: string; pressureTarget?: string | null;
  doors: Record<string, { open: string; controls: string[]; bridge?: boolean }>;
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const xy = (key: string) => key.split(',').map(Number) as [number,number];
const pixel = (key: string) => { const [x,y] = xy(key); return site(x+1,y+1,'pixel'); };
const tile = (rows: NativeRows, key: string) => {
  const [x,y] = xy(key);
  if (!Number.isInteger(x) || !Number.isInteger(y) || x<0 || y<0) return [];
  return rows.slice(y,y+3).flatMap(row => row.slice(x,x+3));
};
function coherent(before: View, after: View) {
  const width = before.frame[0]?.length;
  return !!width && before.level===after.level && before.state==='NOT_FINISHED'
    && !!after.frames.length && same(after.frames.at(-1),after.frame)
    && [before.frame,...after.frames].every(frame => frame.length===before.frame.length
      && frame.every(line=>line.length===width));
}

// A terminal exploration has no trusted role model yet. Locate the two changed
// squares and report the transient rotated motif only if the full patch agrees.
export function trialReturn(command: number, before: View, after: View) {
  if (!coherent(before,after) || after.state!=='GAME_OVER' ||
      after.levelsCompleted!==before.levelsCompleted || !Number.isInteger(command) || command<=0) return;
  const delta = new Set<string>();
  before.frame.forEach((line,y)=>line.forEach((color,x)=>{
    if (color!==after.frame[y]![x]) delta.add([x,y].join(','));
  }));
  const corners: string[] = [];
  while (delta.size) {
    const key = delta.values().next().value!;
    const [x,y]=xy(key);
    for (let i=0;i<9;i++) if (!delta.delete([x+i%3,y+Math.floor(i/3)].join(','))) return;
    corners.push(key);
  }
  if (corners.length!==2) return;
  const found: { from:string; at:string; frameIndex:number; rotation:number }[] = [];
  for (const [i,from] of corners.entries()) {
    const at = corners[1-i]!;
    const source = tile(before.frame,from);
    if (new Set(source).size<3 || !same(tile(before.frame,at),tile(after.frame,from))) continue;
    const turns = [source];
    for (let n=1;n<=3;n++) turns.push([6,3,0,7,4,1,8,5,2].map(j=>turns[n-1]![j]!));
    const matches = (view: NativeRows) => turns.some(t=>same(t,tile(view,at)));
    if (matches(before.frame) || matches(after.frame)) continue;
    after.frames.forEach((frame,frameIndex)=>{
      const rotation=turns.findIndex(t=>same(t,tile(frame,at)));
      if (rotation>=0 && same(tile(frame,from),tile(before.frame,at))) found.push({from,at,frameIndex,rotation});
    });
  }
  if (found.length!==1) return;
  const facts=found[0]!;
  return {facts,clause:sentences(
    action('show',{subject:reference('frame',facts.frameIndex+1),object:noun('pattern'),
      origin:pixel(facts.from),location:pixel(facts.at),tense:'past',
      ...(facts.rotation ? {instrument:noun('turn',{modifier:facts.rotation===2?'half':'quarter',article:'a'})} : {})}),
    action('show',{subject:noun('frame',{modifier:'final'}),object:noun('pattern',{modifier:'different',article:'a',location:pixel(facts.at)}),tense:'past'}),
    action('lose',{subject:such('SIC'),object:noun('trial',{article:'this'}),tense:'past',destination:{preposition:'after',term:input(command)}})
  )};
}

// Role recognized before the action: a one-pixel centre, three equal arms
// and one contrasting tip. The underlying ground can change at the corners.
function orientation(p: number[]) {
  if (p.length!==9) return;
  const body=p[4]!, arm=[p[1]!,p[3]!,p[5]!,p[7]!];
  const tip=arm.filter(c=>c!==body);
  if (tip.length!==1 || [p[0],p[2],p[6],p[8]].includes(body)) return;
  return {body,tip:tip[0]!};
}
function read(rows: NativeRows, marker: NonNullable<ReturnType<typeof orientation>>) {
  const positions:string[]=[];
  for (let y=0;y+2<rows.length;y++) for (let x=0;x+2<rows[y]!.length;x++) {
    if (rows[y+1]![x+1]!==marker.body) continue;
    const key=[x,y].join(',');
    if (same(orientation(tile(rows,key)),marker)) positions.push(key);
  }
  return positions.length===1 ? positions[0] : undefined;
}
function checker(p:number[]) {
  return p.length===9 && p[0]!==p[1] && p.every((c,i)=>c===p[i%2]);
}
export function exchangeReturn(prior: Prior,before: View,after: View) {
  if (!coherent(before,after) || !['NOT_FINISHED','WIN'].includes(after.state)) return;
  const from=prior.before.actor, marker=orientation(tile(before.frame,from));
  if (!marker || read(before.frame,marker)!==from) return;
  const at=read(after.frame,marker);
  if (!at || at===from) return;
  const [x,y]=xy(from), [u,v]=xy(at);
  if (Math.abs(u-x)+Math.abs(v-y)!==3) return; // A single step in this observed footprint.
  const samples=after.frames.map(frame=>read(frame,marker));
  const arrived=samples.indexOf(at);
  if (arrived<0 || !samples.every((p,i)=>p===(i<arrived?from:at))) return;
  const completed=after.levelsCompleted===before.levelsCompleted+1;
  if (completed!==(at===prior.exit) || after.levelsCompleted!==before.levelsCompleted+Number(completed)
      || (after.state==='WIN' && !completed)) return;
  const changes:{key:string;frameIndex:number}[]=[];
  for (let j=y%3;j+2<before.frame.length;j+=3) for (let i=x%3;i+2<before.frame[j]!.length;i+=3) {
    const key=[i,j].join(',');
    if (key===at || key===from || new Set(tile(before.frame,key)).size!==1) continue;
    const end=tile(after.frame,key);
    if (!checker(end)) continue;
    const frameIndex=after.frames.findIndex(frame=>same(tile(frame,key),end));
    if (frameIndex<=arrived || !after.frames.slice(frameIndex).every(f=>same(tile(f,key),end))) return;
    changes.push({key,frameIndex});
  }
  const door=prior.doors[at], held:string[]=[];
  if (door) {
    if (door.bridge || !door.controls.length || tile(before.frame,at).join(',')!==door.open) return;
    for (const key of door.controls) {
      const patch=tile(before.frame,key);
      if (patch.length!==9 || ![...prior.before.pieces,...prior.before.threats??[]].includes(key)
          || !after.frames.every(frame=>same(patch,tile(frame,key)))) return;
      held.push(key);
    }
  }
  const pressure=prior.pressureTarget===at;
  const target=completed ? noun('exit',{location:pixel(at)}) : pressure ? noun('control',{location:pixel(at)})
    : door ? noun('passage',{modifier:'open',location:pixel(at)}) : pixel(at);
  const actor=noun('piece',{modifier:'controlled'});
  const parts: Clause[]=[action('move',{subject:actor,tense:'past',origin:pixel(from),
    destination:{preposition:pressure?'onto':'to',term:target}})];
  const stationary=prior.before.pieces.length>0 && prior.before.pieces.every(key=>{
    const shape=tile(before.frame,key);
    return shape.length===9 && new Set(shape).size>1 && after.frames.every(frame=>same(tile(frame,key),shape));
  });
  if (stationary && !completed) {
    const single=prior.before.pieces.length===1 ? prior.before.pieces[0] : undefined;
    parts.push(single ? action('stay',{subject:noun('piece',{modifier:'movable'}),
      destination:{preposition:'at',term:pixel(single)},tense:'past'})
      : action('stay',{subject:noun('piece',{modifier:'movable',plural:true}),manner:'in place',tense:'past'}));
  }
  if (held.length) {
    const controls=held.map(k=>noun('control',{location:pixel(k)}));
    parts.push(action('remain',{subject:held.length>1 ? termList(...controls) : controls[0]!,tense:'past',state:'held'}));
  }
  for (const change of changes) parts.push(action('show',{subject:reference('frame',change.frameIndex+1),
    object:noun('pattern',{modifier:'new',article:'a',location:pixel(change.key)}),tense:'past'}));
  if (completed) parts.push(action('confirm',{subject:noun('game'),object:such('level completion'),tense:'past'}));
  return {facts:{from,at,arrived,completed,changes,held,pressure,stationary,
    ...(stationary && !completed && prior.before.pieces.length===1 ? {stationaryAt:prior.before.pieces[0]} : {})},clause:sentences(...parts)};
}
