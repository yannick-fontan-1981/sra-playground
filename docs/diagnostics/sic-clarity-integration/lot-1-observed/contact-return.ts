/** Archive-only probe reader. No forecast, itinerary or next choice enters the measurement. */
import { geometricComponents, type GeometricComponent } from '../../../../src/logos-engine/v6-native-observer.ts';
import type { NativeRows, NativePoint as Point, NativeBox as Box } from '../../../../src/logos-engine/v6-native-types.ts';
import { contactDirections, shiftTile, tileBox } from '../../../../src/sic/revealed-compartment-route.ts';
import { action, input, noun, pair, sentences, site, such, type Clause } from '../../../../src/sic/reasoning-english.ts';

type Board = { frame: NativeRows; frames: readonly NativeRows[]; level: number; levelsCompleted: number };
type Context = { origin: Point; darkProbe: boolean; contact: boolean; roomIntent: string; freeCapacity: number | null };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const pixel = ([x,y]: Point) => site(x+1,y+1,'pixel');
const corner = ([x,y]: Box): Point => [x,y];
const crop = (rows: NativeRows, [l,t,r,b]: Box) => rows.slice(t,b+1).map(row => row.slice(l,r+1));
const uniform = (values: readonly number[], ink=values[0]) => !!values.length && values.every(c=>c===ink);

// Match the whole patch against the actor at the observed origin, anywhere
// on the board. A second identical component makes tracking ambiguous.
function locate(rows: NativeRows, parts: GeometricComponent[], actor: GeometricComponent, patch: NativeRows) {
  const matches=parts.filter(p=>p.color===actor.color && p.area===actor.area && same(crop(rows,p.bbox),patch));
  return matches.length===1 ? corner(matches[0]!.bbox) : undefined;
}

// A light has a symmetric three-band marker on an unlit background. Read
// its displacement across all parallel strips, in either orientation.
function activated(before: number[][], after: number[][]) {
  const transpose = (m: number[][]) => m[0]!.map((_,x)=>m.map(row=>row[x]!));
  const matches:{wall:number;free:number;dark:number}[]=[];
  for(const [start,end] of [[before,after],[transpose(before),transpose(after)]] as const) {
    const moving = start.flatMap((line,i)=>same(line,end[i]) ? [] : [i]);
    if(moving.length<2 || moving.length===start.length ||
      moving.some((n,i)=>n!==moving[0]!+i) || (moving[0]!==0 && moving.at(-1)!==start.length-1)) continue;
    const a=start[moving[0]!]!, b=end[moving[0]!]!;
    if(!moving.every(i=>same(a,start[i]) && same(b,end[i])) ||
      !start.every((line,i)=>moving.includes(i) || uniform(line))) continue;
    for(const line of [a,[...a].reverse()]) {
      const shifted = line===a ? b : [...b].reverse();
      const dark=line.at(-1)!, split=line.indexOf(dark);
      const profile=line.slice(0,split).filter((ink,i)=>!i || ink!==line[i-1]);
      if (profile.length!==3 || profile[0]!==profile[2] || !uniform(line.slice(split),dark) ||
        !same(shifted,[...line.slice(split),...line.slice(0,split)])) continue;
      matches.push({wall:profile[0]!,free:profile[1]!,dark});
    }
  }
  return matches.length===1 ? matches[0] : undefined;
}

// Require a newly visible tile-aligned enclosure of the same ink as the
// marker, four visible corners and a unique dominant interior floor ink.
function revealed(before: NativeRows, after: NativeRows, parts: GeometricComponent[],
  from: Point, side: number, light: {wall:number; dark:number}) {
  const candidates=parts.flatMap(({color,bbox})=>{
    const [l,t,r,b]=bbox, w=r-l+1, h=b-t+1;
    if(color!==light.wall || Math.min(w,h)<3*side || w%side || h%side ||
      (l-from[0])%side || (t-from[1])%side ||
      ![l,r].every(x=>[t,b].every(y=>before[y]![x]===light.dark && after[y]![x]===light.wall))) return [];
    const floors=new Map<number,Point[]>();
    for(let y=t+side;y+side<=b;y+=side) for(let x=l+side;x+side<=r;x+=side) {
      const ink=after[y]![x]!, box=tileBox([x,y],side);
      if(ink===light.wall || ink===light.dark || !uniform(crop(before,box).flat(),light.dark) ||
        !uniform(crop(after,box).flat(),ink)) continue;
      const points=floors.get(ink) ?? [];
      points.push([x,y]); floors.set(ink,points);
    }
    const [first,second]=[...floors.values()].sort((a,b)=>b.length-a.length);
    return first && first.length>Math.max(1,second?.length ?? 0) ? [{box:bbox,floor:first[0]!}] : [];
  });
  return candidates.length===1 ? candidates[0] : undefined;
}

export function contactReturn(prior: Context, command: number, before: Board, after: Board) {
  const a=before.frame, b=after.frame, from=prior.origin;
  const direction=contactDirections.find(d=>d[0]==='ACTION'+command);
  if(!direction || before.level!==after.level || before.levelsCompleted!==after.levelsCompleted ||
    !after.frames.length || !after.frames.every(frame=>same(frame,b)) || !a[0]?.length || a.length!==b.length ||
    ![a,b].every(rows=>rows.every(row=>row.length===a[0]!.length))) return;
  const start=geometricComponents(a), end=geometricComponents(b);
  const actors=start.filter(p=>same(corner(p.bbox),from));
  if(actors.length!==1) return;
  const actor=actors[0]!, side=actor.bbox[2]-from[0]+1, patch=crop(a,actor.bbox);
  if(side<2 || patch.length!==side || !same(locate(a,start,actor,patch),from)) return;
  const at=locate(b,end,actor,patch);
  if(!at) return;
  const step=shiftTile(from,direction,side), box=tileBox(step,side);
  if(box[0]<0 || box[1]<0 || box[2]>=a[0]!.length || box[3]>=a.length) return;
  const stationary=same(from,at), piece=noun('piece',{modifier:'controlled'});
  const stay=action('stay',{subject:piece,tense:'past',location:pixel(at)});
  const facts={from,at,step,side,stationary,inkPixels:actor.area,frameIndex:0};
  if(prior.darkProbe && !prior.contact) {
    const tile=noun('tile',{modifier:'unlit',location:pixel(step)});
    const unlit=crop(a,box).flat();
    if(!uniform(unlit) || unlit[0]===actor.color) return;
    if(stationary && same(unlit,crop(b,box).flat())) {
      return {facts,clause:sentences(stay,action('move',{subject:input(command),object:such('it'),
        tense:'past',negative:true,destination:{preposition:'onto',term:tile}}))};
    }
    if(!same(step,at) || !uniform(crop(b,actor.bbox).flat(),unlit[0])) return;
    return {facts,clause:sentences(action('move',{subject:input(command),object:piece,origin:pixel(from),
      destination:{preposition:'onto',term:tile},tense:'past'}),
      action('use',{subject:such('SIC'),object:noun('tile',{article:'this'}),tense:'can',
        destination:{preposition:'in',term:noun('route',{article:'a'})}}))};
  }
  if(!stationary || prior.darkProbe || !prior.contact || prior.roomIntent!=='survey') return;
  const light=activated(crop(a,box),crop(b,box));
  if(!light) return;
  const room=revealed(a,b,end,from,side,light);
  if(!room) return;
  const clauses:Clause[]=[stay,action('become',{subject:noun('light',{location:pixel(step)}),tense:'past',state:'active'}),
    action('appear',{subject:noun('room',{article:'a'}),tense:'past',
      instrument:pair(noun('wall',{article:'a',location:pixel(corner(room.box))}),noun('floor',{article:'a',location:pixel(room.floor)}))})];
  // The native resource meter uses the middle marker ink for a free slot.
  // Do not infer occupancy just because a previously hidden room appeared.
  const freePips=(parts:GeometricComponent[])=>parts.filter(({rectangular,color,bbox:[l,t,r,b]})=>
    rectangular && color===light.free && t>=a.length-side && r-l+1===b-t);
  const pips=freePips(start);
  const used=pips.filter(p=>end.some(q=>q.rectangular && q.color!==p.color && same(p.bbox,q.bbox)));
  const exhausted=prior.freeCapacity===1 && pips.length===1 && used.length===1 && !freePips(end).length;
  if(exhausted) clauses.push(action('remain',{subject:noun('slot',{article:'no',modifier:'free'}),tense:'past'}));
  return {facts:{...facts,room,light,usedSlot:exhausted ? used[0]!.bbox : undefined},clause:sentences(...clauses)};
}
